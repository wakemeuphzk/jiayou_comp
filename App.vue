<script>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'

export default {
  onLaunch: function() {
    console.log('App Launch')
    
    // 获取系统信息
    const appStore = useAppStore()
    const systemInfo = uni.getSystemInfoSync()
    appStore.setSystemInfo(systemInfo)
    
    // 检查网络状态
    uni.getNetworkType({
      success: (res) => {
        appStore.setNetworkType(res.networkType)
      }
    })
    
    // 监听网络状态变化
    uni.onNetworkStatusChange((res) => {
      appStore.setNetworkType(res.networkType)
      if (!res.isConnected) {
        uni.showToast({
          title: '网络连接已断开',
          icon: 'none'
        })
      }
    })
  },
  
  onShow: function() {
    console.log('App Show')
    
    // 检查登录状态
    const userStore = useUserStore()
    const token = uni.getStorageSync('token')
    
    if (token && !userStore.token) {
      // 恢复登录状态
      const userInfo = uni.getStorageSync('userInfo')
      const permissions = uni.getStorageSync('permissions')
      const menus = uni.getStorageSync('menus')
      
      userStore.token = token
      userStore.userInfo = userInfo
      userStore.permissions = permissions || []
      userStore.menus = menus || []
    }
  },
  
  onHide: function() {
    console.log('App Hide')
  }
}
</script>

<style lang="scss">
@import '@/uni.scss';

/* 全局样式 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  background: #f5f5f5;
}

/* 重置按钮样式 */
button {
  padding: 0;
  margin: 0;
  line-height: normal;
  
  &::after {
    border: none;
  }
}

/* 统一输入框样式 */
input, textarea {
  box-sizing: border-box;
}
</style>
