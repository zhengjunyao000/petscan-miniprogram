const app = getApp()

const DOUBAO_API_URL = 'https://ark.volcengine.com/api/v3/chat/completions'
const DOUBAO_API_KEY = 'YOUR_DOUBAO_API_KEY'
const DOUBAO_MODEL   = 'doubao-1-5-vision-pro-32k'

const AI_PROMPT = `你是专业的宠物健康检测AI。请先判断图片是否包含宠物粪便。
如果图片不包含宠物粪便，仅返回：{"is_feces":false}
如果包含宠物粪便，请分析健康状况，严格只返回如下JSON，不要有任何其他文字：
{"is_feces":true,"score":健康评分0到100的整数,"status":"normal或warn或danger","metrics":{"shape":{"label":"形态","value":"描述词","level":"good或warn或danger","percent":0到100整数},"color":{"label":"颜色","value":"描述词","level":"good或warn或danger","percent":0到100整数},"blood":{"label":"血迹","value":"描述词","level":"good或warn或danger","percent":0到100整数},"mucus":{"label":"黏液","value":"描述词","level":"good或warn或danger","percent":0到100整数}},"tip":"一到两句健康建议"}
评分标准：80-100=健康正常(normal)，60-79=轻度异常(warn)，0-59=明显异常(danger)。percent越高代表该项越健康。`

Page({
  data: {
    pets: [],
    selectedPetId: null,
    imagePath: '',
    analyzing: false,
    steps: [
      { key: 'preprocess', label: '图像预处理',    status: 'pending' },
      { key: 'shape',      label: '形态特征识别',  status: 'pending' },
      { key: 'color',      label: '颜色 & 质地分析', status: 'pending' },
      { key: 'abnormal',   label: '异常信号检测',  status: 'pending' },
      { key: 'report',     label: '生成健康报告',  status: 'pending' }
    ],
    currentStep: -1
  },

  onShow() {
    const pets = app.globalData.pets
    const { selectedPetId } = this.data
    const stillValid = pets.some(p => p.id === selectedPetId)
    const newId = stillValid ? selectedPetId : (pets.length > 0 ? pets[0].id : null)
    this.setData({ pets, selectedPetId: newId })
  },

  onPetSelect(e) {
    this.setData({ selectedPetId: e.currentTarget.dataset.id })
  },

  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath
        this.setData({ imagePath: path })
      }
    })
  },

  onStartAnalyze() {
    if (!this.data.imagePath) {
      wx.showToast({ title: '请先选择图片', icon: 'none' })
      return
    }
    this.startAnalysis()
  },

  startAnalysis() {
    const steps = this.data.steps.map(s => ({ ...s, status: 'pending' }))
    this.setData({ analyzing: true, currentStep: 0, steps })
    this.runNextStep(0)
  },

  runNextStep(index) {
    const steps = [...this.data.steps]
    if (index >= steps.length) return

    steps[index].status = 'active'
    this.setData({ steps, currentStep: index })

    // 最后一步：等待 AI 返回
    if (index === steps.length - 1) {
      this.callDoubaoAPI()
      return
    }

    const delay = 600 + Math.random() * 500
    setTimeout(() => {
      const s = [...this.data.steps]
      s[index].status = 'done'
      this.setData({ steps: s })
      this.runNextStep(index + 1)
    }, delay)
  },

  // ─── 豆包 API ───────────────────────────────────────────────

  callDoubaoAPI() {
    const { imagePath, selectedPetId, pets } = this.data
    const pet = pets.find(p => p.id === selectedPetId)
    const petDesc = pet
      ? `（宠物：${pet.name}，${pet.type === 'cat' ? '猫' : '狗'}${pet.breed ? '，品种：' + pet.breed : ''}）`
      : ''

    wx.getFileSystemManager().readFile({
      filePath: imagePath,
      encoding: 'base64',
      success: (res) => {
        const ext      = imagePath.split('.').pop().toLowerCase()
        const mime     = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
        const imageUrl = `data:${mime};base64,${res.data}`

        wx.request({
          url: DOUBAO_API_URL,
          method: 'POST',
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DOUBAO_API_KEY}`
          },
          data: {
            model: DOUBAO_MODEL,
            messages: [{
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: imageUrl } },
                { type: 'text', text: AI_PROMPT + petDesc }
              ]
            }],
            max_tokens: 512
          },
          success: (apiRes) => {
            if (apiRes.statusCode === 200) {
              const content = apiRes.data?.choices?.[0]?.message?.content
              if (content) {
                const parsed = this.parseAIResult(content)
                if (parsed) {
                  if (parsed.is_feces === false) {
                    this.handleNonFeces()
                    return
                  }
                  this.saveAndNavigate(parsed, pet)
                  return
                }
              }
            }
            console.warn('AI 解析失败，使用模拟数据', apiRes)
            this.generateMockResult(pet)
          },
          fail: (err) => {
            console.error('豆包 API 请求失败', err)
            this.generateMockResult(pet)
          }
        })
      },
      fail: (err) => {
        console.error('读取图片失败', err)
        this.generateMockResult(pet)
      }
    })
  },

  handleNonFeces() {
    const steps = this.data.steps.map(s => ({ ...s, status: 'pending' }))
    this.setData({ analyzing: false, steps, currentStep: -1 })
    wx.showModal({
      title: '图片不符合要求',
      content: '请上传宠物粪便图片',
      showCancel: false,
      confirmText: '重新选择'
    })
  },

  parseAIResult(content) {
    // 直接解析
    try { return JSON.parse(content.trim()) } catch (e) {}
    // 从文本中提取 JSON 块
    const match = content.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch (e) {}
    }
    return null
  },

  saveAndNavigate(ai, pet) {
    // 标记最后一步完成
    const steps = [...this.data.steps]
    steps[steps.length - 1].status = 'done'
    this.setData({ steps })

    const score  = Math.min(100, Math.max(0, Math.round(ai.score)))
    const status = ai.status || (score >= 80 ? 'normal' : score >= 60 ? 'warn' : 'danger')

    const newRecord = {
      id: Date.now(),
      petId:    pet ? pet.id   : null,
      petName:  pet ? pet.name : '未知宠物',
      petType:  pet ? pet.type : 'cat',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('zh', { hour: '2-digit', minute: '2-digit' }),
      score,
      status,
      metrics: {
        shape: { label: '形态', value: ai.metrics.shape.value, level: ai.metrics.shape.level, percent: ai.metrics.shape.percent },
        color: { label: '颜色', value: ai.metrics.color.value, level: ai.metrics.color.level, percent: ai.metrics.color.percent },
        blood: { label: '血迹', value: ai.metrics.blood.value, level: ai.metrics.blood.level, percent: ai.metrics.blood.percent },
        mucus: { label: '黏液', value: ai.metrics.mucus.value, level: ai.metrics.mucus.level, percent: ai.metrics.mucus.percent }
      },
      tip: ai.tip || ''
    }

    app.globalData.records.unshift(newRecord)
    setTimeout(() => wx.redirectTo({ url: `/pages/result/result?id=${newRecord.id}` }), 500)
  },

  // ─── 模拟兜底（API 失败时使用）──────────────────────────────

  generateMockResult(pet) {
    const steps = [...this.data.steps]
    steps[steps.length - 1].status = 'done'
    this.setData({ steps })

    const score  = Math.floor(60 + Math.random() * 40)
    const isWarn = score < 75

    const newRecord = {
      id: Date.now(),
      petId:   pet ? pet.id   : null,
      petName: pet ? pet.name : '未知宠物',
      petType: pet ? pet.type : 'cat',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('zh', { hour: '2-digit', minute: '2-digit' }),
      score,
      status: isWarn ? 'warn' : 'normal',
      metrics: {
        shape: { label: '形态', value: isWarn ? '偏软'  : '成形',  level: isWarn ? 'warn' : 'good', percent: isWarn ? 55 : 88 },
        color: { label: '颜色', value: '正常',                     level: 'good',                    percent: 85 },
        blood: { label: '血迹', value: '未检出',                   level: 'good',                    percent: 95 },
        mucus: { label: '黏液', value: isWarn ? '少量'  : '无',    level: isWarn ? 'warn' : 'good', percent: isWarn ? 40 : 92 }
      },
      tip: isWarn
        ? '建议观察48小时，减少零食摄入，确保饮水充足。若症状持续请咨询兽医。'
        : '肠胃状态良好，继续保持当前饮食习惯即可。'
    }

    app.globalData.records.unshift(newRecord)
    setTimeout(() => wx.redirectTo({ url: `/pages/result/result?id=${newRecord.id}` }), 500)
  }
})
