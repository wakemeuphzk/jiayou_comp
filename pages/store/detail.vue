<template>
  <view class="store-detail-container">
    <view class="detail-section">
      <view class="section-title">基本信息</view>
      <view class="info-row">
        <text class="label">门店名称</text>
        <text class="value">{{ storeInfo.storeName }}</text>
      </view>
      <view class="info-row">
        <text class="label">门店编码</text>
        <text class="value">{{ storeInfo.storeCode }}</text>
      </view>
      <view class="info-row">
        <text class="label">负责人</text>
        <text class="value">{{ storeInfo.managerName }}</text>
      </view>
      <view class="info-row">
        <text class="label">联系电话</text>
        <text class="value">
          {{ storeInfo.managerPhone }}
          <uni-icons 
            type="phone" 
            size="18" 
            color="#409eff"
            @click="handleCall"
          ></uni-icons>
        </text>
      </view>
      <view class="info-row">
        <text class="label">营业时间</text>
        <text class="value">{{ storeInfo.businessHours }}</text>
      </view>
      <view class="info-row">
        <text class="label">状态</text>
        <text class="value" :class="{ 'status-active': storeInfo.status === 1, 'status-inactive': storeInfo.status === 0 }">
          {{ storeInfo.status === 1 ? '营业中' : '已停用' }}
        </text>
      </view>
    </view>

    <view class="detail-section">
      <view class="section-title">地址信息</view>
      <view class="info-row">
        <text class="label">所在地区</text>
        <text class="value">{{ storeInfo.provinceName }} {{ storeInfo.cityName }} {{ storeInfo.districtName }}</text>
      </view>
      <view class="info-row column">
        <text class="label">详细地址</text>
        <view class="address-box">
          <text class="value">{{ storeInfo.address }}</text>
          <uni-icons 
            type="location" 
            size="18" 
            color="#409eff"
            @click="handleOpenLocation"
          ></uni-icons>
        </view>
      </view>
    </view>

    <view class="detail-section" v-if="storeInfo.description">
      <view class="section-title">门店简介</view>
      <view class="description">{{ storeInfo.description }}</view>
    </view>

    <!-- 底部操作按钮 -->
    <view class="footer-actions" v-if="hasPermission('store:update')">
      <button class="action-btn" @click="handleEdit">编辑门店</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getStoreDetail } from '@/api/store'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const storeInfo = ref({})

// 加载详情
const loadDetail = async (id) => {
  try {
    const data = await getStoreDetail(id)
    storeInfo.value = data
  } catch (error) {
    console.error('加载门店详情失败', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
}

// 拨打电话
const handleCall = () => {
  uni.makePhoneCall({
    phoneNumber: storeInfo.value.managerPhone
  })
}

// 打开地图
const handleOpenLocation = () => {
  if (!storeInfo.value.latitude || !storeInfo.value.longitude) {
    uni.showToast({
      title: '暂无位置信息',
      icon: 'none'
    })
    return
  }

  uni.openLocation({
    latitude: storeInfo.value.latitude,
    longitude: storeInfo.value.longitude,
    name: storeInfo.value.storeName,
    address: storeInfo.value.address
  })
}

// 编辑
const handleEdit = () => {
  uni.navigateTo({
    url: `/pages/store/edit?id=${storeInfo.value.id}`
  })
}

onLoad((options) => {
  if (options.id) {
    loadDetail(options.id)
  }
})
</script>

<style scoped lang="scss">
.store-detail-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;

  .detail-section {
    background: #fff;
    margin-bottom: 20rpx;
    padding: 30rpx;

    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 30rpx;
      padding-bottom: 20rpx;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 25rpx 0;
      border-bottom: 1px solid #f5f5f5;

      &.column {
        flex-direction: column;
        align-items: flex-start;
      }

      .label {
        font-size: 28rpx;
        color: #666;
      }

      .value {
        font-size: 28rpx;
        color: #333;
        display: flex;
        align-items: center;
        gap: 15rpx;

        &.status-active {
          color: #67c23a;
        }

        &.status-inactive {
          color: #f56c6c;
        }
      }

      .address-box {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 15rpx;
        padding: 20rpx;
        background: #f5f5f5;
        border-radius: 10rpx;
      }
    }

    .description {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
    }
  }

  .footer-actions {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 20rpx;
    background: #fff;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);

    .action-btn {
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
</style>

