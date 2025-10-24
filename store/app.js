import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    // 系统信息
    systemInfo: {},
    // 网络状态
    networkType: '',
    // 是否显示loading
    loading: false,
    // 选项卡索引
    tabIndex: 0
  }),

  getters: {
    // 是否是iOS
    isIOS: (state) => state.systemInfo.platform === 'ios',
    
    // 是否是Android
    isAndroid: (state) => state.systemInfo.platform === 'android'
  },

  actions: {
    // 设置系统信息
    setSystemInfo(info) {
      this.systemInfo = info
    },
    
    // 设置网络状态
    setNetworkType(type) {
      this.networkType = type
    },
    
    // 设置loading状态
    setLoading(status) {
      this.loading = status
    },
    
    // 设置选项卡索引
    setTabIndex(index) {
      this.tabIndex = index
    }
  }
})

