<template>
  <view class="card-list-container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <uni-icons type="search" size="18" color="#999"></uni-icons>
        <input 
          v-model="keyword" 
          placeholder="搜索次卡名称"
          placeholder-style="color: #999"
          @confirm="handleSearch"
        />
        <uni-icons 
          v-if="keyword" 
          type="clear" 
          size="18" 
          color="#999"
          @click="handleClear"
        ></uni-icons>
      </view>
    </view>

    <!-- 次卡列表 -->
    <scroll-view 
      class="card-list" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
      @scrolltolower="handleLoadMore"
    >
      <view 
        class="card-item" 
        v-for="card in cardList" 
        :key="card.id"
        @click="handleViewDetail(card)"
      >
        <image class="card-cover" :src="card.coverImage || '/static/images/card-bg.png'" mode="aspectFill"></image>
        
        <view class="card-content">
          <view class="card-header">
            <text class="card-name">{{ card.cardName }}</text>
            <view class="status-tag" :class="{ 'disabled': card.isEnabled === 0 }">
              {{ card.isEnabled === 1 ? '上架中' : '已下架' }}
            </view>
          </view>
          
          <view class="card-info">
            <text class="service-name">{{ card.serviceItemName }}</text>
            <text class="times">{{ card.totalTimes }}次</text>
          </view>
          
          <view class="card-price">
            <view class="price-box">
              <text class="price">¥{{ card.price }}</text>
              <text class="original-price" v-if="card.originalPrice">¥{{ card.originalPrice }}</text>
            </view>
            <text class="valid-days">{{ card.validDays }}天有效</text>
          </view>
          
          <view class="card-actions" @click.stop>
            <button 
              class="action-btn primary"
              v-if="hasPermission('service_card:update')"
              @click="handleEdit(card)"
            >
              编辑
            </button>
            <button 
              class="action-btn"
              :class="card.isEnabled === 1 ? 'warning' : 'success'"
              v-if="hasPermission('service_card:update')"
              @click="handleToggleStatus(card)"
            >
              {{ card.isEnabled === 1 ? '下架' : '上架' }}
            </button>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && cardList.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无次卡数据</text>
      </view>

      <!-- 加载更多 -->
      <view class="load-more" v-if="cardList.length > 0">
        <text v-if="loadingMore">加载中...</text>
        <text v-else-if="noMore">没有更多了</text>
      </view>
    </scroll-view>

    <!-- 新增按钮 -->
    <view 
      class="fab-button" 
      v-if="hasPermission('service_card:create')"
      @click="handleCreate"
    >
      <uni-icons type="plus" size="24" color="#fff"></uni-icons>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getServiceCardPage, updateServiceCardStatus } from '@/api/service'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const keyword = ref('')
const cardList = ref([])
const loading = ref(false)
const refreshing = ref(false)
const loadingMore = ref(false)
const noMore = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 加载数据
const loadData = async (isRefresh = false) => {
  if (isRefresh) {
    pagination.page = 1
    noMore.value = false
    refreshing.value = true
  } else if (pagination.page === 1) {
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const params = {
      page: pagination.page,
      size: pagination.size
    }

    if (keyword.value) {
      params.cardName = keyword.value
    }

    const data = await getServiceCardPage(params)

    if (isRefresh || pagination.page === 1) {
      cardList.value = data.records || []
    } else {
      cardList.value = [...cardList.value, ...(data.records || [])]
    }

    pagination.total = data.total || 0

    // 判断是否还有更多数据
    if (cardList.value.length >= pagination.total) {
      noMore.value = true
    }
  } catch (error) {
    console.error('加载次卡列表失败', error)
  } finally {
    loading.value = false
    refreshing.value = false
    loadingMore.value = false
  }
}

// 搜索
const handleSearch = () => {
  loadData(true)
}

// 清除搜索
const handleClear = () => {
  keyword.value = ''
  loadData(true)
}

// 下拉刷新
const handleRefresh = () => {
  loadData(true)
}

// 加载更多
const handleLoadMore = () => {
  if (loadingMore.value || noMore.value) return
  pagination.page++
  loadData()
}

// 查看详情
const handleViewDetail = (card) => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 编辑
const handleEdit = (card) => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 新增
const handleCreate = () => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  })
}

// 切换状态
const handleToggleStatus = async (card) => {
  const newStatus = card.isEnabled === 1 ? 0 : 1
  const action = newStatus === 1 ? '上架' : '下架'

  const res = await uni.showModal({
    title: '确认操作',
    content: `确定要${action}该次卡吗？`
  })

  if (!res.confirm) return

  try {
    await updateServiceCardStatus(card.id, newStatus)

    uni.showToast({
      title: `${action}成功`,
      icon: 'success'
    })

    // 刷新列表
    loadData(true)
  } catch (error) {
    console.error('修改状态失败', error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.card-list-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;

  .search-bar {
    padding: 20rpx;
    background: #fff;

    .search-input {
      display: flex;
      align-items: center;
      gap: 15rpx;
      padding: 20rpx 30rpx;
      background: #f5f5f5;
      border-radius: 50rpx;

      input {
        flex: 1;
        font-size: 28rpx;
      }
    }
  }

  .card-list {
    flex: 1;
    padding: 20rpx;

    .card-item {
      background: #fff;
      border-radius: 20rpx;
      margin-bottom: 20rpx;
      overflow: hidden;

      .card-cover {
        width: 100%;
        height: 300rpx;
      }

      .card-content {
        padding: 30rpx;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20rpx;

          .card-name {
            font-size: 32rpx;
            font-weight: bold;
            color: #333;
          }

          .status-tag {
            padding: 8rpx 20rpx;
            background: #67c23a;
            color: #fff;
            font-size: 24rpx;
            border-radius: 20rpx;

            &.disabled {
              background: #909399;
            }
          }
        }

        .card-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20rpx;

          .service-name {
            font-size: 28rpx;
            color: #666;
          }

          .times {
            font-size: 28rpx;
            color: #409eff;
            font-weight: bold;
          }
        }

        .card-price {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20rpx;

          .price-box {
            display: flex;
            align-items: baseline;
            gap: 15rpx;

            .price {
              font-size: 36rpx;
              color: #f56c6c;
              font-weight: bold;
            }

            .original-price {
              font-size: 24rpx;
              color: #999;
              text-decoration: line-through;
            }
          }

          .valid-days {
            font-size: 24rpx;
            color: #999;
          }
        }

        .card-actions {
          display: flex;
          gap: 20rpx;
          justify-content: flex-end;

          .action-btn {
            padding: 10rpx 30rpx;
            font-size: 26rpx;
            border-radius: 10rpx;
            border: none;
            background: #fff;

            &.primary {
              color: #409eff;
              border: 1px solid #409eff;
            }

            &.warning {
              color: #e6a23c;
              border: 1px solid #e6a23c;
            }

            &.success {
              color: #67c23a;
              border: 1px solid #67c23a;
            }
          }
        }
      }
    }

    .empty-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 100rpx 0;

      .empty-image {
        width: 300rpx;
        height: 300rpx;
        margin-bottom: 30rpx;
      }

      .empty-text {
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
  }
}
</style>

