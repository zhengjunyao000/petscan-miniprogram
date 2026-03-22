const app = getApp()

const AVATAR_COLORS = ['#1D9E75', '#EF9F27', '#4A90D9', '#9B59B6', '#E96868', '#00BCD4']

Page({
  data: {
    isEdit: false,
    editId: null,
    name: '',
    type: 'cat',
    breed: '',
    age: '',
    gender: 'unknown',
    colors: AVATAR_COLORS,
    selectedColor: AVATAR_COLORS[0],
    avatarPath: ''
  },

  onLoad(options) {
    if (options.id) {
      const id = Number(options.id)
      const pet = app.globalData.pets.find(p => p.id === id)
      if (pet) {
        this.setData({
          isEdit: true,
          editId: id,
          name: pet.name,
          type: pet.type,
          breed: pet.breed || '',
          age: pet.age || '',
          gender: pet.gender || 'unknown',
          selectedColor: pet.color || AVATAR_COLORS[0],
          avatarPath: pet.avatarPath || ''
        })
        wx.setNavigationBarTitle({ title: '编辑宠物' })
      }
    } else {
      const nextColor = AVATAR_COLORS[app.globalData.pets.length % AVATAR_COLORS.length]
      this.setData({ selectedColor: nextColor })
    }
  },

  onChooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ avatarPath: res.tempFiles[0].tempFilePath })
      }
    })
  },

  onRemovePhoto() {
    this.setData({ avatarPath: '' })
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value })
  },

  onTypeChange(e) {
    this.setData({ type: e.currentTarget.dataset.type })
  },

  onBreedInput(e) {
    this.setData({ breed: e.detail.value })
  },

  onAgeInput(e) {
    this.setData({ age: e.detail.value })
  },

  onGenderChange(e) {
    this.setData({ gender: e.currentTarget.dataset.gender })
  },

  onColorSelect(e) {
    this.setData({ selectedColor: e.currentTarget.dataset.color })
  },

  onSubmit() {
    const { name, type, breed, age, gender, selectedColor, avatarPath, isEdit, editId } = this.data
    if (!name.trim()) {
      wx.showToast({ title: '请输入宠物名字', icon: 'none' })
      return
    }

    const petData = {
      name: name.trim(),
      type,
      breed: breed.trim(),
      age: age.trim(),
      gender,
      color: selectedColor,
      avatarPath
    }

    if (isEdit) {
      app.updatePet(editId, petData)
      wx.showToast({ title: '已更新', icon: 'success' })
    } else {
      app.addPet(petData)
      wx.showToast({ title: '添加成功', icon: 'success' })
    }

    setTimeout(() => wx.navigateBack(), 1000)
  }
})
