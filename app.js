const AVATAR_COLORS = ['#1D9E75', '#EF9F27', '#4A90D9', '#9B59B6', '#E96868', '#00BCD4']

App({
  globalData: {
    userInfo: null,
    pets: [
      { id: 1, name: '奶茶', type: 'cat', breed: '英短', age: '2岁', gender: 'female', color: '#1D9E75' },
      { id: 2, name: '豆豆', type: 'dog', breed: '金毛', age: '3岁', gender: 'male',   color: '#EF9F27' }
    ],
    records: [
      {
        id: 1,
        petId: 1,
        petName: '奶茶',
        petType: 'cat',
        date: '2026-03-22',
        time: '09:12',
        score: 92,
        status: 'normal',
        metrics: {
          shape: { label: '形态', value: '成形', level: 'good', percent: 90 },
          color: { label: '颜色', value: '正常', level: 'good', percent: 85 },
          blood: { label: '血迹', value: '未检出', level: 'good', percent: 95 },
          mucus: { label: '黏液', value: '无', level: 'good', percent: 95 }
        },
        tip: '肠胃状态良好，继续保持当前饮食习惯即可。'
      },
      {
        id: 2,
        petId: 2,
        petName: '豆豆',
        petType: 'dog',
        date: '2026-03-21',
        time: '18:30',
        score: 61,
        status: 'warn',
        metrics: {
          shape: { label: '形态', value: '偏软', level: 'warn', percent: 55 },
          color: { label: '颜色', value: '正常', level: 'good', percent: 85 },
          blood: { label: '血迹', value: '未检出', level: 'good', percent: 95 },
          mucus: { label: '黏液', value: '少量', level: 'warn', percent: 40 }
        },
        tip: '建议观察48小时，减少零食摄入，确保饮水充足。若症状持续请咨询兽医。'
      },
      {
        id: 3,
        petId: 1,
        petName: '奶茶',
        petType: 'cat',
        date: '2026-03-19',
        time: '10:05',
        score: 87,
        status: 'normal',
        metrics: {
          shape: { label: '形态', value: '成形', level: 'good', percent: 85 },
          color: { label: '颜色', value: '正常', level: 'good', percent: 88 },
          blood: { label: '血迹', value: '未检出', level: 'good', percent: 95 },
          mucus: { label: '黏液', value: '无', level: 'good', percent: 92 }
        },
        tip: '肠胃状态良好，继续保持当前饮食习惯即可。'
      }
    ]
  },

  onLaunch() {
    console.log('PetScan 启动')
  },

  addPet(petData) {
    const color = AVATAR_COLORS[this.globalData.pets.length % AVATAR_COLORS.length]
    const pet = { id: Date.now(), color, ...petData }
    this.globalData.pets.push(pet)
    return pet
  },

  updatePet(id, petData) {
    const idx = this.globalData.pets.findIndex(p => p.id === id)
    if (idx >= 0) {
      this.globalData.pets[idx] = { ...this.globalData.pets[idx], ...petData }
    }
  },

  deletePet(id) {
    this.globalData.pets = this.globalData.pets.filter(p => p.id !== id)
  }
})
