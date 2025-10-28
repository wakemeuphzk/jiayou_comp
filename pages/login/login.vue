<template>
  <view class="login-container">
    <view class="logo-wrapper">
      <image class="logo" src="/static/logo.png" mode="aspectFit"></image>
      <text class="app-name">家护通家政管理平台</text>
      <text class="app-desc">企业管理端</text>
    </view>

    <view class="form-wrapper">
      <view class="form-item">
        <view class="form-label">
          <uni-icons type="person" size="20" color="#999"></uni-icons>
        </view>
        <input 
          v-model="formData.username" 
          class="form-input"
          placeholder="请输入用户名"
          placeholder-style="color: #999"
        />
      </view>

      <view class="form-item">
        <view class="form-label">
          <uni-icons type="locked" size="20" color="#999"></uni-icons>
        </view>
        <input 
          v-model="formData.password" 
          class="form-input"
          type="password"
          placeholder="请输入密码"
          placeholder-style="color: #999"
        />
      </view>

      <button 
        class="login-btn" 
        :class="{ 'disabled': loading }"
        :disabled="loading"
        @click="handleLogin"
      >
        {{ loading ? '登录中...' : '登录' }}
      </button>

      <view class="tips">
        <text>仅支持公司管理员和门店管理员登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const loading = ref(false)

const formData = reactive({
  username: '',
  password: ''
})

const handleLogin = async () => {
  // 表单验证
  if (!formData.username) {
    uni.showToast({
      title: '请输入用户名',
      icon: 'none'
    })
    return
  }

  if (!formData.password) {
    uni.showToast({
      title: '请输入密码',
      icon: 'none'
    })
    return
  }

  if (formData.password.length < 6) {
    uni.showToast({
      title: '密码长度不能少于6位',
      icon: 'none'
    })
    return
  }

  loading.value = true
  try {
    await userStore.login(formData)
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })

    // 跳转到首页
    setTimeout(() => {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }, 1000)
  } catch (error) {
    console.error('登录失败', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 100rpx 60rpx;

  .logo-wrapper {
    text-align: center;
    margin-bottom: 100rpx;

    .logo {
      width: 180rpx;
      height: 180rpx;
      margin-bottom: 30rpx;
      border-radius: 20rpx;
    }

    .app-name {
      display: block;
      font-size: 40rpx;
      color: #fff;
      font-weight: bold;
      margin-bottom: 10rpx;
    }

    .app-desc {
      display: block;
      font-size: 28rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .form-wrapper {
    background: #fff;
    border-radius: 20rpx;
    padding: 60rpx 40rpx;

    .form-item {
      display: flex;
      align-items: center;
      padding: 30rpx 0;
      border-bottom: 1px solid #f0f0f0;
      margin-bottom: 30rpx;

      .form-label {
        width: 60rpx;
        display: flex;
        align-items: center;
      }

      .form-input {
        flex: 1;
        font-size: 30rpx;
        color: #333;
      }
    }

    .login-btn {
      width: 100%;
      height: 88rpx;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
      font-size: 32rpx;
      font-weight: bold;
      border-radius: 44rpx;
      border: none;
      margin-top: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      &.disabled {
        opacity: 0.6;
      }
    }

    .tips {
      text-align: center;
      margin-top: 40rpx;
      font-size: 24rpx;
      color: #999;
    }
  }
}
</style>

