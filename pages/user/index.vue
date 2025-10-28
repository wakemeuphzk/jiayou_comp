<template>
  <view class="user-container">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-info">
        <image class="avatar" src="/static/images/avatar_def.png" mode="aspectFill"></image>
        <view class="info">
          <text class="name">{{ userInfo?.realName || '管理员' }}</text>
          <text class="role">{{ userInfo?.userTypeName }}</text>
        </view>
      </view>
      
      <view class="company-info">
        <text class="company-name">{{ userInfo?.companyName }}</text>
        <text class="store-name" v-if="userInfo?.storeName">{{ userInfo?.storeName }}</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-item" @click="handleNavigate('/pages/store/list')" v-if="hasPermission('store:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_list.png" mode="aspectFit"></image>
          <text class="menu-text">门店管理</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/staff/list')" v-if="hasPermission('staff:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_staff.png" mode="aspectFit"></image>
          <text class="menu-text">阿姨管理</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/service/card-list')" v-if="hasPermission('service_card:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_card.png" mode="aspectFit"></image>
          <text class="menu-text">次卡管理</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/service/package-list')" v-if="hasPermission('service_package:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_bao.png" mode="aspectFit"></image>
          <text class="menu-text">套餐管理</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/finance/overview')" v-if="hasPermission('company:finance:view')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_money.png" mode="aspectFit"></image>
          <text class="menu-text">企业财务</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/service-category/tree')" v-if="hasPermission('service:category:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_list.png" mode="aspectFit"></image>
          <text class="menu-text">服务类目</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleNavigate('/pages/city/opened-list')" v-if="hasPermission('city:list')">
        <view class="menu-left">
          <image class="menu-icon" src="/static/images/ic_city.png" mode="aspectFit"></image>
          <text class="menu-text">城市管理</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>
    </view>

    <!-- 系统功能 -->
    <view class="menu-section">
      <view class="menu-item" @click="handleAbout">
        <view class="menu-left">
          <uni-icons type="info" size="20" color="#999"></uni-icons>
          <text class="menu-text">关于我们</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>

      <view class="menu-item" @click="handleSettings">
        <view class="menu-left">
          <uni-icons type="settings" size="20" color="#999"></uni-icons>
          <text class="menu-text">设置</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission
const userInfo = ref(userStore.userInfo)

// 导航
const handleNavigate = (url) => {
  uni.navigateTo({
    url
  })
}

// 关于我们
const handleAbout = () => {
  uni.showModal({
    title: '关于我们',
    content: '家政管理平台 v1.0.0\n\n企业管理端',
    showCancel: false
  })
}

// 设置
const handleSettings = () => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 退出登录
const handleLogout = async () => {
  const res = await uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？'
  })

  if (!res.confirm) return

  try {
    await userStore.logout()
    
    uni.showToast({
      title: '已退出登录',
      icon: 'success'
    })

    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/login/login'
      })
    }, 1000)
  } catch (error) {
    console.error('退出登录失败', error)
  }
}
</script>

<style scoped lang="scss">
.user-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 20rpx;

  .user-card {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 60rpx 40rpx 40rpx;
    color: #fff;

    .user-info {
      display: flex;
      align-items: center;
      margin-bottom: 30rpx;

      .avatar {
        width: 120rpx;
        height: 120rpx;
        border-radius: 50%;
        margin-right: 30rpx;
      }

      .info {
        display: flex;
        flex-direction: column;

        .name {
          font-size: 40rpx;
          font-weight: bold;
          margin-bottom: 10rpx;
        }

        .role {
          font-size: 28rpx;
          opacity: 0.8;
        }
      }
    }

    .company-info {
      display: flex;
      flex-direction: column;
      gap: 10rpx;

      .company-name {
        font-size: 28rpx;
        opacity: 0.9;
      }

      .store-name {
        font-size: 24rpx;
        opacity: 0.8;
      }
    }
  }

  .menu-section {
    background: #fff;
    margin: 20rpx;
    border-radius: 20rpx;
    overflow: hidden;

    .menu-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30rpx;
      border-bottom: 1px solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .menu-left {
        display: flex;
        align-items: center;
        gap: 20rpx;

        .menu-icon {
          width: 40rpx;
          height: 40rpx;
        }

        .menu-text {
          font-size: 30rpx;
          color: #333;
        }
      }
    }
  }

  .logout-section {
    margin: 40rpx 20rpx;

    .logout-btn {
      width: 100%;
      height: 88rpx;
      background: #fff;
      color: #f56c6c;
      font-size: 32rpx;
      border-radius: 44rpx;
      border: none;
    }
  }
}
</style>

