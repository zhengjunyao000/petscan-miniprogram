const app = getApp()

Page({
  data: {
    pets: []
  },

  onShow() {
    this.setData({ pets: app.globalData.pets })
  },

  onAddPet() {
    wx.navigateTo({ url: '/pages/pets/add/add' })
  },

  onEditPet(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/pets/add/add?id=${id}` })
  },

  onDeletePet(e) {
    const id = e.currentTarget.dataset.id
    const pet = app.globalData.pets.find(p => p.id === id)
    if (!pet) return
    wx.showModal({
      title: '删除宠物',
      content: `确认删除「${pet.name}」？`,
      confirmText: '删除',
      confirmColor: '#E24B4A',
      success: (res) => {
        if (res.confirm) {
          app.deletePet(id)
          this.setData({ pets: app.globalData.pets })
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  }
})
