const app = getApp()

Page({
  data: {
    records: [],
    filteredRecords: [],
    pets: [],
    selectedPetId: null,
    period: 'day',   // day | week | month
    chartData: [],
    chartEmpty: false,
    swipedId: null
  },

  _touchStartX: 0,
  _touchStartY: 0,

  onShow() {
    const raw = app.globalData.records
    const pets = app.globalData.pets

    // Keep previous selection if still valid; otherwise default to most recent record's pet
    const { selectedPetId: prevId } = this.data
    const isValidPrev = pets.some(p => p.id === prevId)
    const selectedPetId = isValidPrev
      ? prevId
      : (raw.length > 0 ? raw[0].petId : (pets.length > 0 ? pets[0].id : null))

    const records = raw.map(r => ({
      ...r,
      metricsArr: Object.values(r.metrics)
    }))

    this.setData({ records, pets, selectedPetId }, () => {
      this.updateChart(this.data.period)
    })
  },

  onPetSelect(e) {
    const selectedPetId = e.currentTarget.dataset.id
    this.setData({ selectedPetId }, () => {
      this.updateChart(this.data.period)
    })
  },

  onPeriodChange(e) {
    const period = e.currentTarget.dataset.period
    this.updateChart(period)
  },

  updateChart(period) {
    const { selectedPetId, records } = this.data
    const filtered = selectedPetId !== null
      ? records.filter(r => r.petId === selectedPetId)
      : records

    let chartData
    if (period === 'day')        chartData = this.getDailyData(filtered)
    else if (period === 'week')  chartData = this.getWeeklyData(filtered)
    else                         chartData = this.getMonthlyData(filtered)

    const chartEmpty = chartData.every(d => d.count === 0)

    this.setData({ chartData, period, chartEmpty, filteredRecords: filtered }, () => {
      wx.nextTick(() => this.drawChart())
    })
  },

  // ─── 数据聚合 ───────────────────────────────────────────────

  getDailyData(records) {
    const result = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().slice(0, 10)
      const recs = records.filter(r => r.date === dateStr)
      const score = recs.length
        ? Math.round(recs.reduce((s, r) => s + r.score, 0) / recs.length)
        : 0
      result.push({
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        score,
        count: recs.length
      })
    }
    return result
  },

  getWeeklyData(records) {
    const result = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const dow = today.getDay() || 7  // 1=Mon … 7=Sun

    for (let w = 3; w >= 0; w--) {
      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - (dow - 1) - w * 7)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)

      const recs = records.filter(r => {
        const d = new Date(r.date)
        return d >= weekStart && d <= weekEnd
      })
      const score = recs.length
        ? Math.round(recs.reduce((s, r) => s + r.score, 0) / recs.length)
        : 0

      result.push({
        label: `${weekStart.getMonth() + 1}/${weekStart.getDate()}`,
        score,
        count: recs.length
      })
    }
    return result
  },

  getMonthlyData(records) {
    const result = []
    const now = new Date()
    for (let m = 5; m >= 0; m--) {
      const yr = now.getFullYear()
      const mo = now.getMonth() - m
      const monthStart = new Date(yr, mo, 1)
      const monthEnd   = new Date(yr, mo + 1, 0, 23, 59, 59)

      const recs = records.filter(r => {
        const d = new Date(r.date)
        return d >= monthStart && d <= monthEnd
      })
      const score = recs.length
        ? Math.round(recs.reduce((s, r) => s + r.score, 0) / recs.length)
        : 0

      const moIdx = ((mo % 12) + 12) % 12
      result.push({ label: `${moIdx + 1}月`, score, count: recs.length })
    }
    return result
  },

  // ─── Canvas 绘图 ─────────────────────────────────────────────

  drawChart() {
    if (this.data.chartEmpty) return
    const query = wx.createSelectorQuery().in(this)
    query.select('#chartCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return
        const canvas = res[0].node
        const ctx    = canvas.getContext('2d')
        const { width, height } = res[0]
        const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
        const dpr  = info.pixelRatio || 2
        canvas.width  = Math.round(width  * dpr)
        canvas.height = Math.round(height * dpr)
        ctx.scale(dpr, dpr)
        this.renderChart(ctx, width, height)
      })
  },

  renderChart(ctx, W, H) {
    const data = this.data.chartData
    if (!data || !data.length) return

    const pad = { top: 28, right: 16, bottom: 44, left: 40 }
    const cW  = W - pad.left - pad.right
    const cH  = H - pad.top  - pad.bottom

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    for (let i = 0; i <= 4; i++) {
      const score = 100 - i * 25
      const y     = pad.top + (cH * i / 4)

      ctx.strokeStyle = 'rgba(0,0,0,0.06)'
      ctx.lineWidth   = 1
      ctx.beginPath()
      ctx.moveTo(pad.left, y)
      ctx.lineTo(W - pad.right, y)
      ctx.stroke()

      ctx.fillStyle    = '#bbb'
      ctx.font         = '11px PingFang SC'
      ctx.textAlign    = 'right'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(score), pad.left - 6, y)
    }

    const n     = data.length
    const slotW = cW / n
    const barW  = Math.min(slotW * 0.55, 32)

    data.forEach((item, i) => {
      const cx = pad.left + slotW * i + slotW / 2
      const bx = cx - barW / 2

      if (item.count === 0) {
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(bx, pad.top + cH - 5, barW, 5)
      } else {
        const barH = Math.max((item.score / 100) * cH, 8)
        const by   = pad.top + cH - barH

        if (item.score >= 80)      ctx.fillStyle = '#1D9E75'
        else if (item.score >= 60) ctx.fillStyle = '#EF9F27'
        else                       ctx.fillStyle = '#E24B4A'

        this._roundTopRect(ctx, bx, by, barW, barH, 4)
        ctx.fill()

        ctx.fillStyle    = '#555'
        ctx.font         = '11px PingFang SC'
        ctx.textAlign    = 'center'
        ctx.textBaseline = 'bottom'
        ctx.fillText(String(item.score), cx, by - 3)
      }

      ctx.fillStyle    = '#aaa'
      ctx.font         = '11px PingFang SC'
      ctx.textAlign    = 'center'
      ctx.textBaseline = 'top'
      ctx.fillText(item.label, cx, H - pad.bottom + 8)
    })

    ctx.strokeStyle = 'rgba(29,158,117,0.35)'
    ctx.lineWidth   = 2
    ctx.setLineDash([4, 4])
    let started = false
    data.forEach((item, i) => {
      if (item.count === 0) return
      const cx = pad.left + (cW / n) * i + (cW / n) / 2
      const cy = pad.top + cH - (item.score / 100) * cH
      if (!started) {
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        started = true
      } else {
        ctx.lineTo(cx, cy)
      }
    })
    if (started) ctx.stroke()
    ctx.setLineDash([])
  },

  _roundTopRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2)
    ctx.beginPath()
    ctx.moveTo(x + rr, y)
    ctx.lineTo(x + w - rr, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
    ctx.lineTo(x + w, y + h)
    ctx.lineTo(x, y + h)
    ctx.lineTo(x, y + rr)
    ctx.quadraticCurveTo(x, y, x + rr, y)
    ctx.closePath()
  },

  // ─── 记录操作 ────────────────────────────────────────────────

  onSwipeStart(e) {
    this._touchStartX = e.touches[0].clientX
    this._touchStartY = e.touches[0].clientY
  },

  onSwipeEnd(e) {
    const dx = e.changedTouches[0].clientX - this._touchStartX
    const dy = e.changedTouches[0].clientY - this._touchStartY
    if (Math.abs(dy) > Math.abs(dx)) return  // vertical scroll, ignore
    const id = e.currentTarget.dataset.id
    if (dx < -50) {
      this.setData({ swipedId: id })
    } else if (dx > 20 || this.data.swipedId === id) {
      this.setData({ swipedId: null })
    }
  },

  onRecordTap(e) {
    if (this.data.swipedId !== null) {
      this.setData({ swipedId: null })
      return
    }
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/result/result?id=${id}` })
  },

  onDeleteRecord(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条检测记录吗？',
      confirmText: '删除',
      confirmColor: '#E24B4A',
      success: (res) => {
        if (res.confirm) {
          app.globalData.records = app.globalData.records.filter(r => r.id !== id)
          this.setData({ swipedId: null })
          this.onShow()
        }
      }
    })
  },

})
