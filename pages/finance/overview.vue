<template>
  <view class="finance-container">
    <!-- 财务概览卡片 -->
    <view class="overview-cards">
      <view class="card">
        <view class="label">今日收入</view>
        <view class="value">¥{{ formatMoney(overview.todayIncome) }}</view>
        <view class="orders">订单 {{ overview.todayOrders || 0 }} 单</view>
      </view>
      
      <view class="card">
        <view class="label">本月收入</view>
        <view class="value">¥{{ formatMoney(overview.monthIncome) }}</view>
        <view class="orders">订单 {{ overview.monthOrders || 0 }} 单</view>
      </view>
      
      <view class="card full-width">
        <view class="row">
          <view class="item">
            <view class="label">累计收入</view>
            <view class="value">¥{{ formatMoney(overview.totalIncome) }}</view>
          </view>
          <view class="divider"></view>
          <view class="item">
            <view class="label">待结算</view>
            <view class="value pending">¥{{ formatMoney(overview.pendingSettlement) }}</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 日期筛选 -->
    <view class="filter-bar">
      <view class="date-picker">
        <text class="date-label">开始日期：</text>
        <picker mode="date" :value="dateRange.start" @change="onStartDateChange">
          <view class="picker-value">{{ dateRange.start }}</view>
        </picker>
      </view>
      <view class="date-picker">
        <text class="date-label">结束日期：</text>
        <picker mode="date" :value="dateRange.end" @change="onEndDateChange">
          <view class="picker-value">{{ dateRange.end }}</view>
        </picker>
      </view>
      <button 
        class="export-btn" 
        size="mini" 
        type="primary"
        v-if="hasPermission('company:finance:export')"
        @click="handleExport"
      >
        导出
      </button>
    </view>

    <!-- 收入明细列表 -->
    <scroll-view 
      class="detail-list" 
      scroll-y
      @scrolltolower="handleLoadMore"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
    >
      <view 
        class="detail-item" 
        v-for="item in detailList" 
        :key="item.id"
      >
        <view class="item-header">
          <text class="order-no">{{ item.orderNo }}</text>
          <text class="amount">¥{{ formatMoney(item.amount) }}</text>
        </view>
        <view class="item-content">
          <text class="service">{{ item.serviceName }}</text>
          <text class="time">{{ formatTime(item.payTime) }}</text>
        </view>
        <view class="item-footer">
          <text class="store">{{ item.storeName }}</text>
          <view class="status-tag" :class="item.settlementStatus === 1 ? 'success' : 'warning'">
            {{ item.settlementStatusName }}
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && detailList.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无收入明细</text>
      </view>

      <!-- 加载更多 -->
      <view class="load-more" v-if="detailList.length > 0">
        <text v-if="loadingMore">加载中...</text>
        <text v-else-if="noMore">没有更多了</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getFinanceOverview, getIncomeDetails, exportFinance } from '@/api/finance'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const overview = ref({})
const detailList = ref([])
const loading = ref(false)
const refreshing = ref(false)
const loadingMore = ref(false)
const noMore = ref(false)

// 获取当前日期和本月第一天
const getCurrentDate = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getMonthFirstDay = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}-01`
}

const dateRange = reactive({
  start: getMonthFirstDay(),
  end: getCurrentDate()
})

const pagination = reactive({
  page: 1,
  size: 10
})

// 加载财务概览
const loadOverview = async () => {
  try {
    const data = await getFinanceOverview()
    overview.value = data
  } catch (error) {
    console.error('加载财务概览失败', error)
  }
}

// 加载收入明细
const loadDetails = async (isRefresh = false) => {
  if (isRefresh) {
    pagination.page = 1
    noMore.value = false
  }

  if (isRefresh) {
    refreshing.value = true
  } else if (pagination.page === 1) {
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      startDate: dateRange.start,
      endDate: dateRange.end
    }

    const data = await getIncomeDetails(params)

    if (isRefresh || pagination.page === 1) {
      detailList.value = data.records || []
    } else {
      detailList.value = [...detailList.value, ...(data.records || [])]
    }

    if (!data.records || data.records.length < pagination.size) {
      noMore.value = true
    }
  } catch (error) {
    console.error('加载收入明细失败', error)
  } finally {
    loading.value = false
    refreshing.value = false
    loadingMore.value = false
  }
}

// 日期变更
const onStartDateChange = (e) => {
  dateRange.start = e.detail.value
  loadDetails(true)
}

const onEndDateChange = (e) => {
  dateRange.end = e.detail.value
  loadDetails(true)
}

// 下拉刷新
const handleRefresh = () => {
  loadOverview()
  loadDetails(true)
}

// 加载更多
const handleLoadMore = () => {
  if (loadingMore.value || noMore.value) return
  pagination.page++
  loadDetails()
}

// 导出
const handleExport = async () => {
  try {
    const res = await uni.showModal({
      title: '导出财务报表',
      content: '报表将发送到您的注册邮箱，请注意查收',
      confirmText: '确定导出'
    })

    if (!res.confirm) return

    await exportFinance({
      startDate: dateRange.start,
      endDate: dateRange.end
    })

    uni.showToast({
      title: '导出成功，请查收邮箱',
      icon: 'success'
    })
  } catch (error) {
    console.error('导出失败', error)
  }
}

// 格式化金额
const formatMoney = (amount) => {
  if (!amount && amount !== 0) return '0.00'
  return Number(amount).toFixed(2)
}

// 格式化时间
const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hour}:${minute}`
}

onMounted(() => {
  loadOverview()
  loadDetails()
})
</script>

<style scoped lang="scss">
.finance-container {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;

  .overview-cards {
    padding: 20rpx;
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;

    .card {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      flex: 1;
      min-width: calc(50% - 10rpx);

      &.full-width {
        width: 100%;
      }

      .label {
        font-size: 26rpx;
        color: #999;
        margin-bottom: 10rpx;
      }

      .value {
        font-size: 40rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 5rpx;

        &.pending {
          color: #ff9800;
        }
      }

      .orders {
        font-size: 24rpx;
        color: #666;
      }

      .row {
        display: flex;
        align-items: center;

        .item {
          flex: 1;
          text-align: center;
        }

        .divider {
          width: 1px;
          height: 80rpx;
          background: #eee;
        }
      }
    }
  }

  .filter-bar {
    padding: 20rpx;
    background: #fff;
    display: flex;
    align-items: center;
    gap: 20rpx;
    flex-wrap: wrap;

    .date-picker {
      display: flex;
      align-items: center;
      font-size: 26rpx;

      .date-label {
        color: #666;
        margin-right: 10rpx;
      }

      .picker-value {
        color: #333;
        padding: 10rpx 20rpx;
        background: #f5f5f5;
        border-radius: 8rpx;
      }
    }

    .export-btn {
      margin-left: auto;
    }
  }

  .detail-list {
    flex: 1;
    padding: 20rpx;

    .detail-item {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      margin-bottom: 20rpx;

      .item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15rpx;

        .order-no {
          font-size: 28rpx;
          color: #333;
        }

        .amount {
          font-size: 32rpx;
          font-weight: bold;
          color: #4caf50;
        }
      }

      .item-content {
        display: flex;
        justify-content: space-between;
        margin-bottom: 15rpx;

        .service {
          font-size: 26rpx;
          color: #666;
        }

        .time {
          font-size: 24rpx;
          color: #999;
        }
      }

      .item-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .store {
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

          &.warning {
            color: #ff9800;
            background: #fff3e0;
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

    .load-more {
      padding: 20rpx;
      text-align: center;
      font-size: 28rpx;
      color: #999;
    }
  }
}
</style>

