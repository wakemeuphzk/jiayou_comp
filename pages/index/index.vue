<template>
  <view class="index-container">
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

    <!-- 统计数据 -->
    <view class="statistics-wrapper">
      <view class="stat-title">今日数据</view>
      <view class="stat-row">
        <view class="stat-item">
          <text class="stat-value">{{ todayData.orderCount || 0 }}</text>
          <text class="stat-label">订单数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayData.completedOrderCount || 0 }}</text>
          <text class="stat-label">完成数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayData.revenue || 0 }}</text>
          <text class="stat-label">营业额(元)</text>
        </view>
      </view>

      <view class="stat-title" style="margin-top: 40rpx;">本月数据</view>
      <view class="stat-row">
        <view class="stat-item">
          <text class="stat-value">{{ monthData.orderCount || 0 }}</text>
          <text class="stat-label">订单数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ monthData.activeStaffCount || 0 }}</text>
          <text class="stat-label">活跃阿姨</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ monthData.revenue || 0 }}</text>
          <text class="stat-label">营业额(元)</text>
        </view>
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-entries">
      <view class="section-title">快捷入口</view>
      <view class="entries-grid">
        <view 
          class="entry-item" 
          v-for="item in quickEntries" 
          :key="item.route"
          @click="handleNavigate(item)"
        >
          <image class="entry-icon" :src="item.icon" mode="aspectFit"></image>
          <text class="entry-title">{{ item.title }}</text>
        </view>
      </view>
    </view>

    <!-- 待办事项 -->
    <view class="todo-section" v-if="todoItems.pendingOrderCount > 0">
      <view class="section-title">待办事项</view>
      <view class="todo-item" @click="handleNavigate({ route: '/pages/order/list' })">
        <view class="todo-info">
          <uni-icons type="info-filled" size="20" color="#f56c6c"></uni-icons>
          <text class="todo-text">{{ todoItems.pendingOrderCount }} 个待处理订单</text>
        </view>
        <uni-icons type="right" size="16" color="#999"></uni-icons>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getDashboardData } from '@/api/auth'

const userStore = useUserStore()
const userInfo = ref(userStore.userInfo)

const todayData = reactive({
  orderCount: 0,
  revenue: 0,
  completedOrderCount: 0
})

const monthData = reactive({
  orderCount: 0,
  revenue: 0,
  activeStaffCount: 0
})

const todoItems = reactive({
  pendingOrderCount: 0,
  expiringSoon: 0
})

const quickEntries = ref([
  {
    icon: '/static/images/ic_list.png',
    title: '门店管理',
    route: '/pages/store/list',
    permission: 'store:list'
  },
  {
    icon: '/static/images/ic_staff.png',
    title: '阿姨管理',
    route: '/pages/staff/list',
    permission: 'staff:list'
  },
  {
    icon: '/static/images/ic_card.png',
    title: '次卡管理',
    route: '/pages/service/card-list',
    permission: 'service_card:list'
  },
  {
    icon: '/static/images/ic_bao.png',
    title: '套餐管理',
    route: '/pages/service/package-list',
    permission: 'service_package:list'
  }
])

// 加载首页数据
const loadData = async () => {
  try {
    const data = await getDashboardData()
    
    // 更新统计数据
    if (data.statistics) {
      Object.assign(todayData, data.statistics.today || {})
      Object.assign(monthData, data.statistics.thisMonth || {})
    }

    // 更新待办事项
    if (data.todoItems) {
      Object.assign(todoItems, data.todoItems)
    }
  } catch (error) {
    console.error('加载首页数据失败', error)
  }
}

// 处理导航
const handleNavigate = (item) => {
  // 检查权限
  if (item.permission && !userStore.hasPermission(item.permission)) {
    uni.showToast({
      title: '暂无权限',
      icon: 'none'
    })
    return
  }

  if (item.route.startsWith('/pages/order')) {
    uni.showToast({
      title: '订单功能开发中',
      icon: 'none'
    })
    return
  }

  uni.navigateTo({
    url: item.route
  })
}

// 下拉刷新
const onPullDownRefresh = () => {
  loadData().then(() => {
    uni.stopPullDownRefresh()
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.index-container {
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
        width: 100rpx;
        height: 100rpx;
        border-radius: 50%;
        margin-right: 30rpx;
      }

      .info {
        display: flex;
        flex-direction: column;

        .name {
          font-size: 36rpx;
          font-weight: bold;
          margin-bottom: 10rpx;
        }

        .role {
          font-size: 26rpx;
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

  .statistics-wrapper {
    background: #fff;
    margin: 20rpx;
    padding: 30rpx;
    border-radius: 20rpx;

    .stat-title {
      font-size: 28rpx;
      color: #333;
      font-weight: bold;
      margin-bottom: 20rpx;
    }

    .stat-row {
      display: flex;
      justify-content: space-around;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .stat-value {
          font-size: 36rpx;
          color: #667eea;
          font-weight: bold;
          margin-bottom: 10rpx;
        }

        .stat-label {
          font-size: 24rpx;
          color: #999;
        }
      }
    }
  }

  .quick-entries {
    background: #fff;
    margin: 20rpx;
    padding: 30rpx;
    border-radius: 20rpx;

    .section-title {
      font-size: 28rpx;
      color: #333;
      font-weight: bold;
      margin-bottom: 30rpx;
    }

    .entries-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30rpx;

      .entry-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .entry-icon {
          width: 60rpx;
          height: 60rpx;
          margin-bottom: 15rpx;
        }

        .entry-title {
          font-size: 24rpx;
          color: #666;
          text-align: center;
        }
      }
    }
  }

  .todo-section {
    background: #fff;
    margin: 20rpx;
    padding: 30rpx;
    border-radius: 20rpx;

    .section-title {
      font-size: 28rpx;
      color: #333;
      font-weight: bold;
      margin-bottom: 20rpx;
    }

    .todo-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20rpx;
      background: #fff5f5;
      border-radius: 10rpx;

      .todo-info {
        display: flex;
        align-items: center;
        gap: 15rpx;

        .todo-text {
          font-size: 28rpx;
          color: #f56c6c;
        }
      }
    }
  }
}
</style>

