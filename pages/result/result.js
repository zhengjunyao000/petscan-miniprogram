const app = getApp()

Page({
  data: {
    record: null,
    metricsArray: [],
    scoreColor: '#1D9E75'
  },

  onLoad(options) {
    const id = Number(options.id)
    const record = app.globalData.records.find(r => r.id === id)
    if (!record) {
      wx.showToast({ title: '记录不存在', icon: 'none' })
      wx.navigateBack()
      return
    }

    const metricsArray = Object.values(record.metrics)
    const scoreColor = record.score >= 80 ? '#1D9E75' : record.score >= 60 ? '#EF9F27' : '#E24B4A'

    this.setData({ record, metricsArray, scoreColor })
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#1D9E75'
    })
  },

  onBack() {
    wx.navigateBack()
  },

  onCallVet() {
    wx.showModal({
      title: '联系兽医',
      content: '即将拨打兽医咨询热线，是否继续？',
      confirmText: '拨打',
      success(res) {
        if (res.confirm) {
          wx.makePhoneCall({ phoneNumber: '400-000-0000' })
        }
      }
    })
  },

  onShare() {
    // 分享检测结果
  },

  onShareAppMessage() {
    return {
      title: `${this.data.record.petName} 的健康检测报告 - ${this.data.record.score}分`,
      path: `/pages/result/result?id=${this.data.record.id}`
    }
  }
})
