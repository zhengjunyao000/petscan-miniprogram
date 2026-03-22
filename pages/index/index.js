const app = getApp()

Page({
  data: {
    currentTab: 'all', // all | cat | dog
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'cat', label: '猫咪' },
      { key: 'dog', label: '狗狗' }
    ],
    records: [],
    filteredRecords: [],
    petCount: 0,
    statusBarHeight: 0,
    navBarHeight: 0
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const statusBarHeight = info.statusBarHeight || 0
    // WeChat capsule button rect to get the total nav area height
    const capsule = wx.getMenuButtonBoundingClientRect()
    const navBarHeight = (capsule.top - statusBarHeight) * 2 + capsule.height
    this.setData({ statusBarHeight, navBarHeight })
  },

  onShow() {
    this.loadRecords()
    this.setData({ petCount: app.globalData.pets.length })
  },

  loadRecords() {
    const records = app.globalData.records
    this.setData({ records })
    this.filterRecords()
  },

  filterRecords() {
    const { currentTab, records } = this.data
    let filtered = records
    if (currentTab === 'cat') {
      filtered = records.filter(r => r.petType === 'cat')
    } else if (currentTab === 'dog') {
      filtered = records.filter(r => r.petType === 'dog')
    }
    this.setData({ filteredRecords: filtered })
  },

  onTabChange(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ currentTab: key }, () => {
      this.filterRecords()
    })
  },

  onScanTap() {
    wx.navigateTo({ url: '/pages/scan/scan' })
  },

  onRecordTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/result/result?id=${id}` })
  },

  getScoreClass(score) {
    if (score >= 80) return 'good'
    if (score >= 60) return 'warn'
    return 'danger'
  },

  formatDate(date, time) {
    const today = new Date()
    const d = new Date(date)
    const diff = Math.floor((today - d) / 86400000)
    if (diff === 0) return `今天 ${time}`
    if (diff === 1) return `昨天 ${time}`
    return `${diff}天前`
  }
})
