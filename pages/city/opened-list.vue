<template>
  <view class="city-list-container">
    <!-- Tab切换 -->
    <view class="tabs">
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 0 }"
        @click="handleTabChange(0)"
      >
        已开通城市
      </view>
      <view 
        class="tab-item" 
        :class="{ active: currentTab === 1 }"
        @click="handleTabChange(1)"
      >
        城市定价
      </view>
    </view>

    <!-- 已开通城市列表 -->
    <scroll-view 
      v-if="currentTab === 0"
      class="city-list" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
    >
      <view 
        class="city-item" 
        v-for="city in openedCities" 
        :key="city.id"
        @click="handleViewPricing(city)"
      >
        <view class="city-info">
          <text class="city-name">{{ city.cityName }}</text>
          <text class="category">{{ city.serviceCategoryName }}</text>
        </view>
        <view class="city-meta">
          <text class="time">{{ formatTime(city.openedTime) }}</text>
          <view class="status-tag" :class="city.isEnabled ? 'success' : 'error'">
            {{ city.isEnabled ? '已启用' : '已禁用' }}
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && openedCities.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无已开通城市</text>
      </view>
    </scroll-view>

    <!-- 城市定价列表 -->
    <scroll-view 
      v-if="currentTab === 1"
      class="pricing-list" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefreshPricing"
    >
      <view 
        class="pricing-item" 
        v-for="pricing in pricingList" 
        :key="pricing.id"
      >
        <view class="pricing-header">
          <text class="city">{{ pricing.cityName }}</text>
          <text class="category">{{ pricing.serviceCategoryName }}</text>
        </view>
        <view class="pricing-body">
          <view class="price-row">
            <text class="label">基础价格：</text>
            <text class="value">¥{{ formatMoney(pricing.basePrice) }}</text>
          </view>
          <view class="price-row">
            <text class="label">平台佣金比例：</text>
            <text class="value">{{ pricing.platformCommissionRate }}%</text>
          </view>
        </view>
        <view class="pricing-footer">
          <view class="status-tag" :class="pricing.isEnabled ? 'success' : 'error'">
            {{ pricing.isEnabled ? '已启用' : '已禁用' }}
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && pricingList.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无定价信息</text>
      </view>
    </scroll-view>

    <!-- 新增按钮（仅公司管理员可见） -->
    <view 
      class="fab-button" 
      v-if="hasPermission('city:open') && currentTab === 0"
      @click="handleOpenCity"
    >
      <text class="plus-icon">+</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getOpenedCities, getCityPricingList } from '@/api/city'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const currentTab = ref(0)
const openedCities = ref([])
const pricingList = ref([])
const loading = ref(false)
const refreshing = ref(false)

// 加载已开通城市
const loadOpenedCities = async (isRefresh = false) => {
  if (isRefresh) {
    refreshing.value = true
  } else {
    loading.value = true
  }

  try {
    const data = await getOpenedCities()
    openedCities.value = data || []
  } catch (error) {
    console.error('加载已开通城市失败', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

// 加载城市定价
const loadPricingList = async (isRefresh = false) => {
  if (isRefresh) {
    refreshing.value = true
  } else {
    loading.value = true
  }

  try {
    const data = await getCityPricingList({ isEnabled: 1 })
    pricingList.value = data || []
  } catch (error) {
    console.error('加载城市定价失败', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

// Tab切换
const handleTabChange = (index) => {
  currentTab.value = index
  if (index === 0) {
    loadOpenedCities()
  } else {
    loadPricingList()
  }
}

// 下拉刷新
const handleRefresh = () => {
  loadOpenedCities(true)
}

const handleRefreshPricing = () => {
  loadPricingList(true)
}

// 查看定价
const handleViewPricing = (city) => {
  uni.showModal({
    title: city.cityName,
    content: `服务类目: ${city.serviceCategoryName}\n开通时间: ${formatTime(city.openedTime)}\n状态: ${city.isEnabled ? '已启用' : '已禁用'}`,
    showCancel: false
  })
}

// 开通城市
const handleOpenCity = () => {
  uni.showToast({
    title: '请在PC端管理后台进行城市开通',
    icon: 'none',
    duration: 2000
  })
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 格式化金额
const formatMoney = (amount) => {
  if (!amount && amount !== 0) return '0.00'
  return Number(amount).toFixed(2)
}

onMounted(() => {
  loadOpenedCities()
})
</script>

<style scoped lang="scss">
.city-list-container {
  min-height: 100vh;
  background: #f5f5f5;

  .tabs {
    background: #fff;
    display: flex;
    border-bottom: 1px solid #eee;

    .tab-item {
      flex: 1;
      padding: 30rpx;
      text-align: center;
      font-size: 28rpx;
      color: #666;
      position: relative;

      &.active {
        color: #667eea;
        font-weight: bold;

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60rpx;
          height: 4rpx;
          background: #667eea;
          border-radius: 2rpx;
        }
      }
    }
  }

  .city-list,
  .pricing-list {
    padding: 20rpx;
    min-height: calc(100vh - 88rpx);

    .city-item {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      margin-bottom: 20rpx;

      .city-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15rpx;

        .city-name {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }

        .category {
          font-size: 26rpx;
          color: #666;
        }
      }

      .city-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .time {
          font-size: 24rpx;
          color: #999;
        }

        .status-tag {
          font-size: 22rpx;
          padding: 4rpx 12rpx;
          border-radius: 4rpx;

          &.success {
            color: #4caf50;
            background: #e8f5e9;
          }

          &.error {
            color: #f56c6c;
            background: #fef0f0;
          }
        }
      }
    }

    .pricing-item {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      margin-bottom: 20rpx;

      .pricing-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20rpx;
        padding-bottom: 20rpx;
        border-bottom: 1px solid #f5f5f5;

        .city {
          font-size: 30rpx;
          font-weight: bold;
          color: #333;
        }

        .category {
          font-size: 26rpx;
          color: #666;
        }
      }

      .pricing-body {
        margin-bottom: 15rpx;

        .price-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10rpx;

          .label {
            font-size: 26rpx;
            color: #666;
          }

          .value {
            font-size: 28rpx;
            font-weight: bold;
            color: #4caf50;
          }
        }
      }

      .pricing-footer {
        display: flex;
        justify-content: flex-end;

        .status-tag {
          font-size: 22rpx;
          padding: 4rpx 12rpx;
          border-radius: 4rpx;

          &.success {
            color: #4caf50;
            background: #e8f5e9;
          }

          &.error {
            color: #f56c6c;
            background: #fef0f0;
          }
        }
      }
    }

    .empty-wrapper {
      padding: 100rpx 0;
      text-align: center;

      .empty-image {
        width: 300rpx;
        height: 300rpx;
        margin-bottom: 20rpx;
      }

      .empty-text {
        display: block;
        font-size: 28rpx;
        color: #999;
      }
    }
  }

  .fab-button {
    position: fixed;
    right: 40rpx;
    bottom: 100rpx;
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10rpx 20rpx rgba(102, 126, 234, 0.4);

    .plus-icon {
      font-size: 60rpx;
      color: #fff;
      line-height: 1;
    }
  }
}
</style>

