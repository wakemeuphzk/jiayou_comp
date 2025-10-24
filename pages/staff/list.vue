<template>
  <view class="staff-list-container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <uni-icons type="search" size="18" color="#999"></uni-icons>
        <input 
          v-model="keyword" 
          placeholder="搜索姓名/手机号"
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
      <view class="filter-btn" @click="showFilter = true">
        <uni-icons type="settings" size="20" color="#666"></uni-icons>
      </view>
    </view>

    <!-- 阿姨列表 -->
    <scroll-view 
      class="staff-list" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
      @scrolltolower="handleLoadMore"
    >
      <view 
        class="staff-item" 
        v-for="staff in staffList" 
        :key="staff.id"
        @click="handleViewDetail(staff)"
      >
        <view class="staff-header">
          <image class="avatar" :src="staff.avatar || '/static/images/avatar_def.png'" mode="aspectFill"></image>
          <view class="info">
            <view class="name-row">
              <text class="name">{{ staff.realName }}</text>
              <view class="gender-tag" :class="{ 'female': staff.gender === 2 }">
                {{ staff.gender === 2 ? '女' : '男' }}
              </view>
            </view>
            <text class="age">{{ staff.age }}岁</text>
          </view>
          <view class="status-tag" :class="{ 'disabled': staff.status === 0 }">
            {{ staff.status === 1 ? '在职' : '离职' }}
          </view>
        </view>

        <view class="staff-info">
          <view class="info-item">
            <uni-icons type="phone" size="16" color="#999"></uni-icons>
            <text>{{ staff.phone }}</text>
          </view>
          <view class="info-item">
            <uni-icons type="star" size="16" color="#f7ba2a"></uni-icons>
            <text>{{ staff.rating || 5.0 }}分</text>
          </view>
          <view class="info-item">
            <uni-icons type="list" size="16" color="#999"></uni-icons>
            <text>{{ staff.totalOrders || 0 }}单</text>
          </view>
        </view>

        <view class="staff-skills" v-if="staff.skillList && staff.skillList.length">
          <view class="skill-tag" v-for="(skill, index) in staff.skillList.slice(0, 3)" :key="index">
            {{ skill }}
          </view>
          <text v-if="staff.skillList.length > 3" class="more">+{{ staff.skillList.length - 3 }}</text>
        </view>

        <view class="staff-types" v-if="staff.staffTypes && staff.staffTypes.length">
          <view class="type-tag" v-for="type in staff.staffTypes" :key="type.type">
            {{ type.typeName }}
            <text v-if="type.storeName">-{{ type.storeName }}</text>
          </view>
        </view>

        <view class="staff-actions" @click.stop>
          <button 
            class="action-btn primary"
            v-if="hasPermission('staff:update')"
            @click="handleEdit(staff)"
          >
            编辑
          </button>
          <button 
            class="action-btn success"
            v-if="hasPermission('staff:approve') && !staff.isCertified"
            @click="handleApprove(staff)"
          >
            审核
          </button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && staffList.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无阿姨数据</text>
      </view>

      <!-- 加载更多 -->
      <view class="load-more" v-if="staffList.length > 0">
        <text v-if="loadingMore">加载中...</text>
        <text v-else-if="noMore">没有更多了</text>
      </view>
    </scroll-view>

    <!-- 新增按钮 -->
    <view 
      class="fab-button" 
      v-if="hasPermission('staff:create')"
      @click="handleCreate"
    >
      <uni-icons type="plus" size="24" color="#fff"></uni-icons>
    </view>

    <!-- 筛选弹窗 -->
    <uni-popup ref="filterPopup" type="bottom">
      <view class="filter-popup">
        <view class="filter-header">
          <text class="title">筛选条件</text>
          <text class="reset" @click="handleResetFilter">重置</text>
        </view>
        
        <view class="filter-item">
          <text class="label">阿姨类型</text>
          <view class="options">
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.staffType === 0 }"
              @click="filterData.staffType = 0"
            >
              全部
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.staffType === 1 }"
              @click="filterData.staffType = 1"
            >
              企业全职
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.staffType === 2 }"
              @click="filterData.staffType = 2"
            >
              企业兼职
            </view>
          </view>
        </view>

        <view class="filter-item">
          <text class="label">认证状态</text>
          <view class="options">
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.isCertified === null }"
              @click="filterData.isCertified = null"
            >
              全部
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.isCertified === 1 }"
              @click="filterData.isCertified = 1"
            >
              已认证
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.isCertified === 0 }"
              @click="filterData.isCertified = 0"
            >
              未认证
            </view>
          </view>
        </view>

        <view class="filter-item">
          <text class="label">在职状态</text>
          <view class="options">
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.status === null }"
              @click="filterData.status = null"
            >
              全部
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.status === 1 }"
              @click="filterData.status = 1"
            >
              在职
            </view>
            <view 
              class="option-tag" 
              :class="{ 'active': filterData.status === 0 }"
              @click="filterData.status = 0"
            >
              离职
            </view>
          </view>
        </view>

        <view class="filter-footer">
          <button class="confirm-btn" @click="handleConfirmFilter">确定</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getStaffPage, approveStaff } from '@/api/staff'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const keyword = ref('')
const staffList = ref([])
const loading = ref(false)
const refreshing = ref(false)
const loadingMore = ref(false)
const noMore = ref(false)

const showFilter = ref(false)
const filterPopup = ref(null)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const filterData = reactive({
  staffType: 0,
  isCertified: null,
  status: null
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
      params.keyword = keyword.value
    }

    if (filterData.staffType && filterData.staffType !== 0) {
      params.staffType = filterData.staffType
    }

    if (filterData.isCertified !== null) {
      params.isCertified = filterData.isCertified
    }

    if (filterData.status !== null) {
      params.status = filterData.status
    }

    const data = await getStaffPage(params)

    if (isRefresh || pagination.page === 1) {
      staffList.value = data.records || []
    } else {
      staffList.value = [...staffList.value, ...(data.records || [])]
    }

    pagination.total = data.total || 0

    // 判断是否还有更多数据
    if (staffList.value.length >= pagination.total) {
      noMore.value = true
    }
  } catch (error) {
    console.error('加载阿姨列表失败', error)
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

// 重置筛选
const handleResetFilter = () => {
  filterData.staffType = 0
  filterData.isCertified = null
  filterData.status = null
}

// 确认筛选
const handleConfirmFilter = () => {
  filterPopup.value?.close()
  loadData(true)
}

// 查看详情
const handleViewDetail = (staff) => {
  uni.navigateTo({
    url: `/pages/staff/detail?id=${staff.id}`
  })
}

// 编辑
const handleEdit = (staff) => {
  uni.navigateTo({
    url: `/pages/staff/edit?id=${staff.id}`
  })
}

// 新增
const handleCreate = () => {
  uni.navigateTo({
    url: '/pages/staff/add'
  })
}

// 审核
const handleApprove = (staff) => {
  uni.navigateTo({
    url: `/pages/staff/approve?id=${staff.id}`
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.staff-list-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;

  .search-bar {
    padding: 20rpx;
    background: #fff;
    display: flex;
    gap: 20rpx;

    .search-input {
      flex: 1;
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

    .filter-btn {
      width: 80rpx;
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f5f5;
      border-radius: 50%;
    }
  }

  .staff-list {
    flex: 1;
    padding: 20rpx;

    .staff-item {
      background: #fff;
      border-radius: 20rpx;
      padding: 30rpx;
      margin-bottom: 20rpx;

      .staff-header {
        display: flex;
        align-items: center;
        margin-bottom: 20rpx;

        .avatar {
          width: 100rpx;
          height: 100rpx;
          border-radius: 50%;
          margin-right: 20rpx;
        }

        .info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10rpx;

          .name-row {
            display: flex;
            align-items: center;
            gap: 15rpx;

            .name {
              font-size: 32rpx;
              font-weight: bold;
              color: #333;
            }

            .gender-tag {
              padding: 4rpx 12rpx;
              background: #409eff;
              color: #fff;
              font-size: 20rpx;
              border-radius: 10rpx;

              &.female {
                background: #f56c6c;
              }
            }
          }

          .age {
            font-size: 26rpx;
            color: #999;
          }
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

      .staff-info {
        display: flex;
        gap: 30rpx;
        margin-bottom: 20rpx;

        .info-item {
          display: flex;
          align-items: center;
          gap: 8rpx;
          font-size: 26rpx;
          color: #666;
        }
      }

      .staff-skills {
        display: flex;
        flex-wrap: wrap;
        gap: 15rpx;
        margin-bottom: 20rpx;

        .skill-tag {
          padding: 8rpx 20rpx;
          background: #ecf5ff;
          color: #409eff;
          font-size: 24rpx;
          border-radius: 20rpx;
        }

        .more {
          font-size: 24rpx;
          color: #999;
        }
      }

      .staff-types {
        display: flex;
        flex-wrap: wrap;
        gap: 15rpx;
        margin-bottom: 20rpx;

        .type-tag {
          padding: 8rpx 20rpx;
          background: #f0f9ff;
          color: #67c23a;
          font-size: 24rpx;
          border-radius: 20rpx;
        }
      }

      .staff-actions {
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

  .filter-popup {
    background: #fff;
    border-radius: 20rpx 20rpx 0 0;
    padding: 30rpx;
    max-height: 80vh;

    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30rpx;
      padding-bottom: 20rpx;
      border-bottom: 1px solid #f0f0f0;

      .title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }

      .reset {
        font-size: 28rpx;
        color: #409eff;
      }
    }

    .filter-item {
      margin-bottom: 30rpx;

      .label {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 20rpx;
      }

      .options {
        display: flex;
        flex-wrap: wrap;
        gap: 20rpx;

        .option-tag {
          padding: 15rpx 30rpx;
          background: #f5f5f5;
          color: #666;
          font-size: 26rpx;
          border-radius: 10rpx;

          &.active {
            background: #ecf5ff;
            color: #409eff;
          }
        }
      }
    }

    .filter-footer {
      .confirm-btn {
        width: 100%;
        height: 88rpx;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        font-size: 32rpx;
        font-weight: bold;
        border-radius: 44rpx;
        border: none;
      }
    }
  }
}
</style>

