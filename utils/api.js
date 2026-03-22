/**
 * API 工具封装
 * 目前使用 mock 数据，接入真实 AI 服务时替换 analyzeImage 实现即可
 */

const BASE_URL = 'https://your-api-server.com' // 替换为你的服务器地址

/**
 * 上传图片并调用 AI 分析
 * @param {string} imagePath - 本地图片临时路径
 * @returns {Promise} 分析结果
 */
function analyzeImage(imagePath) {
  return new Promise((resolve, reject) => {
    // Step 1: 上传图片
    wx.uploadFile({
      url: `${BASE_URL}/api/upload`,
      filePath: imagePath,
      name: 'image',
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token') || ''}`
      },
      success(uploadRes) {
        const data = JSON.parse(uploadRes.data)
        if (!data.imageId) {
          reject(new Error('上传失败'))
          return
        }

        // Step 2: 调用分析接口
        wx.request({
          url: `${BASE_URL}/api/analyze`,
          method: 'POST',
          data: { imageId: data.imageId },
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${wx.getStorageSync('token') || ''}`
          },
          success(res) {
            if (res.statusCode === 200) {
              resolve(res.data)
            } else {
              reject(new Error(res.data?.message || '分析失败'))
            }
          },
          fail(err) {
            reject(err)
          }
        })
      },
      fail(err) {
        reject(err)
      }
    })
  })
}

/**
 * Mock 分析结果（开发阶段使用）
 * @returns {Promise} 模拟的分析结果
 */
function analyzeImageMock() {
  return new Promise((resolve) => {
    setTimeout(() => {
      const score = Math.floor(60 + Math.random() * 40)
      const isWarn = score < 75
      resolve({
        score,
        status: isWarn ? 'warn' : 'normal',
        metrics: {
          shape: { label: '形态', value: isWarn ? '偏软' : '成形', level: isWarn ? 'warn' : 'good', percent: isWarn ? 55 : 88 },
          color: { label: '颜色', value: '正常', level: 'good', percent: 85 },
          blood: { label: '血迹', value: '未检出', level: 'good', percent: 95 },
          mucus: { label: '黏液', value: isWarn ? '少量' : '无', level: isWarn ? 'warn' : 'good', percent: isWarn ? 40 : 92 }
        },
        tip: isWarn
          ? '建议观察48小时，减少零食摄入，确保饮水充足。若症状持续请咨询兽医。'
          : '肠胃状态良好，继续保持当前饮食习惯即可。'
      })
    }, 4000) // 模拟 4 秒分析时间
  })
}

module.exports = {
  analyzeImage,
  analyzeImageMock
}
