import { defineStore } from 'pinia'
import { login, logout, getUserInfo } from '@/api/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    userInfo: uni.getStorageSync('userInfo') || null,
    permissions: uni.getStorageSync('permissions') || [],
    menus: uni.getStorageSync('menus') || []
  }),

  getters: {
    // 是否已登录
    isLogin: (state) => !!state.token,
    
    // 用户类型
    userType: (state) => state.userInfo?.userType,
    
    // 用户类型名称
    userTypeName: (state) => state.userInfo?.userTypeName,
    
    // 公司ID
    companyId: (state) => state.userInfo?.companyId,
    
    // 门店ID
    storeId: (state) => state.userInfo?.storeId,
    
    // 是否是公司管理员
    isCompanyAdmin: (state) => state.userInfo?.userType === 2,
    
    // 是否是门店管理员
    isStoreManager: (state) => state.userInfo?.userType === 4
  },

  actions: {
    // 登录
    async login(loginForm) {
      try {
        const data = await login(loginForm)
        
        // 保存token
        this.token = data.token
        uni.setStorageSync('token', data.token)
        
        // 保存用户信息
        this.userInfo = {
          userId: data.userId,
          username: data.username,
          realName: data.realName,
          userType: data.userType,
          userTypeName: data.userTypeName,
          companyId: data.companyId,
          companyName: data.companyName,
          storeId: data.storeId,
          storeName: data.storeName
        }
        uni.setStorageSync('userInfo', this.userInfo)
        
        // 保存权限和菜单
        this.permissions = data.permissions || []
        this.menus = data.menus || []
        uni.setStorageSync('permissions', this.permissions)
        uni.setStorageSync('menus', this.menus)
        
        return data
      } catch (error) {
        throw error
      }
    },

    // 登出
    async logout() {
      try {
        await logout()
      } catch (error) {
        console.error('登出失败', error)
      } finally {
        this.clearUserData()
      }
    },

    // 清除用户数据
    clearUserData() {
      this.token = ''
      this.userInfo = null
      this.permissions = []
      this.menus = []
      uni.removeStorageSync('token')
      uni.removeStorageSync('userInfo')
      uni.removeStorageSync('permissions')
      uni.removeStorageSync('menus')
    },

    // 检查权限
    hasPermission(permission) {
      if (!permission) return true
      return this.permissions.includes(permission)
    },

    // 检查多个权限（满足其一即可）
    hasAnyPermission(permissions) {
      if (!permissions || permissions.length === 0) return true
      return permissions.some(p => this.permissions.includes(p))
    },

    // 检查多个权限（需全部满足）
    hasAllPermissions(permissions) {
      if (!permissions || permissions.length === 0) return true
      return permissions.every(p => this.permissions.includes(p))
    }
  }
})

