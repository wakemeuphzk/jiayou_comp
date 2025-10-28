<template>
  <view class="category-container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <input 
        class="search-input" 
        v-model="keyword" 
        placeholder="搜索服务类目"
        @confirm="handleSearch"
      />
      <button class="search-btn" size="mini" @click="handleSearch">搜索</button>
    </view>

    <!-- 类目树 -->
    <scroll-view 
      class="category-tree" 
      scroll-y
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="handleRefresh"
    >
      <view 
        class="level-1" 
        v-for="category in filteredCategoryTree" 
        :key="category.id"
      >
        <!-- 一级类目 -->
        <view class="category-item" @click="toggleExpand(category)">
          <view class="left">
            <image 
              v-if="category.icon" 
              :src="category.icon" 
              class="icon"
              mode="aspectFill"
            ></image>
            <text class="name">{{ category.categoryName }}</text>
            <view v-if="!category.isEnabled" class="tag error">已禁用</view>
          </view>
          <text class="arrow">{{ category.expanded ? '▼' : '▶' }}</text>
        </view>

        <!-- 二级类目 -->
        <view class="level-2" v-show="category.expanded">
          <view 
            class="category-item sub" 
            v-for="sub in category.children" 
            :key="sub.id"
            @click="handleViewDetail(sub)"
          >
            <view class="left">
              <text class="name">{{ sub.categoryName }}</text>
              <view v-if="!sub.isEnabled" class="tag error">已禁用</view>
            </view>
            <text class="arrow">▶</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && filteredCategoryTree.length === 0" class="empty-wrapper">
        <image class="empty-image" src="/static/images/empty.png" mode="aspectFit"></image>
        <text class="empty-text">暂无服务类目</text>
      </view>

      <!-- 加载中 -->
      <view v-if="loading" class="loading-wrapper">
        <text>加载中...</text>
      </view>
    </scroll-view>

    <!-- 新增按钮（仅公司管理员可见） -->
    <view 
      class="fab-button" 
      v-if="hasPermission('service:category:create')"
      @click="handleCreate"
    >
      <text class="plus-icon">+</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getServiceCategoryTree } from '@/api/service-category'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const keyword = ref('')
const categoryTree = ref([])
const loading = ref(false)
const refreshing = ref(false)

// 过滤后的类目树（用于搜索）
const filteredCategoryTree = computed(() => {
  if (!keyword.value) {
    return categoryTree.value
  }
  
  const kw = keyword.value.toLowerCase()
  return categoryTree.value.map(cat => {
    const matchedChildren = cat.children?.filter(sub => 
      sub.categoryName.toLowerCase().includes(kw)
    ) || []
    
    if (cat.categoryName.toLowerCase().includes(kw) || matchedChildren.length > 0) {
      return {
        ...cat,
        children: matchedChildren,
        expanded: matchedChildren.length > 0 // 有匹配的子类目时自动展开
      }
    }
    return null
  }).filter(cat => cat !== null)
})

// 加载数据
const loadData = async (isRefresh = false) => {
  if (isRefresh) {
    refreshing.value = true
  } else {
    loading.value = true
  }

  try {
    const data = await getServiceCategoryTree()
    // 初始化展开状态
    categoryTree.value = data.map(item => ({
      ...item,
      expanded: false
    }))
  } catch (error) {
    console.error('加载服务类目失败', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

// 搜索
const handleSearch = () => {
  // 搜索逻辑在 computed 中处理
}

// 切换展开/收起
const toggleExpand = (category) => {
  category.expanded = !category.expanded
}

// 下拉刷新
const handleRefresh = () => {
  loadData(true)
}

// 查看详情
const handleViewDetail = (category) => {
  uni.showModal({
    title: category.categoryName,
    content: `类目代码: ${category.categoryCode}\n排序: ${category.sortOrder}\n状态: ${category.isEnabled ? '启用' : '禁用'}`,
    showCancel: false
  })
}

// 新增（简化版，跳转到编辑页面）
const handleCreate = () => {
  uni.showToast({
    title: '请在PC端管理后台进行类目管理',
    icon: 'none',
    duration: 2000
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.category-container {
  min-height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;

  .search-bar {
    padding: 20rpx;
    background: #fff;
    display: flex;
    align-items: center;
    gap: 20rpx;

    .search-input {
      flex: 1;
      height: 64rpx;
      padding: 0 20rpx;
      background: #f5f5f5;
      border-radius: 32rpx;
      font-size: 28rpx;
    }

    .search-btn {
      flex-shrink: 0;
    }
  }

  .category-tree {
    flex: 1;
    padding: 20rpx;

    .level-1 {
      background: #fff;
      border-radius: 20rpx;
      margin-bottom: 20rpx;
      overflow: hidden;
    }

    .category-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 30rpx;
      border-bottom: 1px solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      &.sub {
        padding-left: 60rpx;
        background: #fafafa;
      }

      .left {
        display: flex;
        align-items: center;
        gap: 20rpx;
        flex: 1;

        .icon {
          width: 60rpx;
          height: 60rpx;
          border-radius: 10rpx;
          flex-shrink: 0;
        }

        .name {
          font-size: 28rpx;
          color: #333;
        }

        .tag {
          font-size: 22rpx;
          padding: 4rpx 12rpx;
          border-radius: 4rpx;

          &.error {
            color: #f56c6c;
            background: #fef0f0;
          }
        }
      }

      .arrow {
        font-size: 24rpx;
        color: #999;
        margin-left: 20rpx;
      }
    }

    .level-2 {
      background: #fafafa;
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

    .loading-wrapper {
      padding: 40rpx;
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

    .plus-icon {
      font-size: 60rpx;
      color: #fff;
      line-height: 1;
    }
  }
}
</style>

