<template>
  <view class="store-list-container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <uni-icons type="search" size="18" color="#999"></uni-icons>
        <input 
          v-model="keyword" 
          placeholder="搜索门店名称"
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

    <!-- 门店列表 -->
    <scroll-view 
      class="store-list" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
    >
      <view 
        class="store-item" 
        v-for="store in storeList" 
        :key="store.id"
        @click="handleViewDetail(store)"
      >
        <view class="store-header">
          <text class="store-name">{{ store.storeName }}</text>
          <view class="status-tag" :class="{ 'disabled': store.status === 0 }">
            {{ store.status === 1 ? '营业中' : '已停用' }}
          </view>
        </view>
        
        <view class="store-info">
          <view class="info-item">
            <uni-icons type="person" size="16" color="#999"></uni-icons>
            <text>{{ store.managerName }}</text>
          </view>
          <view class="info-item">
            <uni-icons type="phone" size="16" color="#999"></uni-icons>
            <text>{{ store.managerPhone }}</text>
          </view>
        </view>
        
        <view class="store-address">
          <uni-icons type="location" size="16" color="#999"></uni-icons>
          <text>{{ store.address }}</text>
        </view>
        
        <view class="store-actions" @click.stop>
          <button 
            class="action-btn primary"
            v-if="hasPermission('store:update')"
            @click="handleEdit(store)"
          >
            编辑
          </button>
          <button 
            class="action-btn"
            :class="store.status === 1 ? 'warning' : 'success'"
            v-if="hasPermission('store:update')"
            @click="handleToggleStatus(store)"
          >
            {{ store.status === 1 ? '停用' : '启用' }}
          </button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && storeList.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无门店数据</text>
      </view>

      <!-- 加载更多 -->
      <view class="load-more" v-if="storeList.length > 0">
        <text v-if="loading">加载中...</text>
        <text v-else>没有更多了</text>
      </view>
    </scroll-view>

    <!-- 新增按钮 -->
    <view 
      class="fab-button" 
      v-if="hasPermission('store:create') && isCompanyAdmin"
      @click="handleCreate"
    >
      <uni-icons type="plus" size="24" color="#fff"></uni-icons>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getStoreList, updateStoreStatus } from '@/api/store'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission
const isCompanyAdmin = computed(() => userStore.isCompanyAdmin)

const keyword = ref('')
const storeList = ref([])
const loading = ref(false)
const refreshing = ref(false)

// 加载数据
const loadData = async (isRefresh = false) => {
  if (isRefresh) {
    refreshing.value = true
  } else {
    loading.value = true
  }

  try {
    const params = {}
    if (keyword.value) {
      params.storeName = keyword.value
    }

    const data = await getStoreList(params)
    storeList.value = data || []
  } catch (error) {
    console.error('加载门店列表失败', error)
  } finally {
    loading.value = false
    refreshing.value = false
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

// 查看详情
const handleViewDetail = (store) => {
  uni.navigateTo({
    url: `/pages/store/detail?id=${store.id}`
  })
}

// 编辑
const handleEdit = (store) => {
  uni.navigateTo({
    url: `/pages/store/edit?id=${store.id}`
  })
}

// 新增
const handleCreate = () => {
  uni.navigateTo({
    url: '/pages/store/edit'
  })
}

// 切换状态
const handleToggleStatus = async (store) => {
  const newStatus = store.status === 1 ? 0 : 1
  const action = newStatus === 1 ? '启用' : '停用'

  const res = await uni.showModal({
    title: '确认操作',
    content: `确定要${action}该门店吗？`
  })

  if (!res.confirm) return

  try {
    await updateStoreStatus(store.id, newStatus)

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
.store-list-container {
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

  .store-list {
    flex: 1;
    padding: 20rpx;

    .store-item {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      margin-bottom: 20rpx;

      .store-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20rpx;

        .store-name {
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
            background: #f56c6c;
          }
        }
      }

      .store-info {
        display: flex;
        gap: 40rpx;
        margin-bottom: 20rpx;

        .info-item {
          display: flex;
          align-items: center;
          gap: 10rpx;
          font-size: 28rpx;
          color: #666;
        }
      }

      .store-address {
        display: flex;
        align-items: center;
        gap: 10rpx;
        font-size: 26rpx;
        color: #999;
        margin-bottom: 20rpx;
      }

      .store-actions {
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

