<template>
  <view class="staff-detail-container">
    <!-- 基本信息 -->
    <view class="detail-section">
      <view class="header-info">
        <image class="avatar" :src="staffInfo.avatar || '/static/images/avatar_def.png'" mode="aspectFill"></image>
        <view class="info">
          <view class="name-row">
            <text class="name">{{ staffInfo.realName }}</text>
            <view class="gender-tag" :class="{ 'female': staffInfo.gender === 2 }">
              {{ staffInfo.gender === 2 ? '女' : '男' }}
            </view>
            <view class="status-tag" :class="{ 'disabled': staffInfo.status === 0 }">
              {{ staffInfo.status === 1 ? '在职' : '离职' }}
            </view>
          </view>
          <text class="age">{{ staffInfo.age }}岁</text>
          <view class="rating">
            <uni-icons type="star-filled" size="16" color="#f7ba2a"></uni-icons>
            <text>{{ staffInfo.rating || 5.0 }}分 · {{ staffInfo.totalOrders || 0 }}单</text>
          </view>
        </view>
      </view>

      <view class="info-row">
        <text class="label">手机号</text>
        <view class="value">
          <text>{{ staffInfo.phone }}</text>
          <uni-icons type="phone" size="18" color="#409eff" @click="handleCall"></uni-icons>
        </view>
      </view>

      <view class="info-row">
        <text class="label">身份证号</text>
        <text class="value">{{ staffInfo.idCard || '未填写' }}</text>
      </view>

      <view class="info-row">
        <text class="label">认证状态</text>
        <text class="value" :class="{ 'certified': staffInfo.isCertified }">
          {{ staffInfo.isCertified ? '已认证' : '未认证' }}
        </text>
      </view>
    </view>

    <!-- 技能标签 -->
    <view class="detail-section" v-if="staffInfo.skillList && staffInfo.skillList.length">
      <view class="section-title">技能标签</view>
      <view class="skills-wrapper">
        <view class="skill-tag" v-for="(skill, index) in staffInfo.skillList" :key="index">
          {{ skill }}
        </view>
      </view>
    </view>

    <!-- 工作类型 -->
    <view class="detail-section" v-if="staffInfo.staffTypes && staffInfo.staffTypes.length">
      <view class="section-title">工作类型</view>
      <view class="type-item" v-for="type in staffInfo.staffTypes" :key="type.type">
        <text class="type-name">{{ type.typeName }}</text>
        <text class="store-name" v-if="type.storeName">{{ type.storeName }}</text>
      </view>
    </view>

    <!-- 地址信息 -->
    <view class="detail-section">
      <view class="section-title">地址信息</view>
      <view class="info-row">
        <text class="label">所在地区</text>
        <text class="value">{{ staffInfo.provinceName }} {{ staffInfo.cityName }} {{ staffInfo.districtName }}</text>
      </view>
      <view class="info-row column">
        <text class="label">详细地址</text>
        <text class="value">{{ staffInfo.address || '未填写' }}</text>
      </view>
    </view>

    <!-- 其他信息 -->
    <view class="detail-section" v-if="staffInfo.education || staffInfo.introduction">
      <view class="section-title">其他信息</view>
      <view class="info-row" v-if="staffInfo.education">
        <text class="label">学历</text>
        <text class="value">{{ staffInfo.education }}</text>
      </view>
      <view class="info-row column" v-if="staffInfo.introduction">
        <text class="label">个人简介</text>
        <text class="value">{{ staffInfo.introduction }}</text>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <view class="footer-actions" v-if="hasPermission('staff:update')">
      <button class="action-btn" @click="handleEdit">编辑信息</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getStaffDetail } from '@/api/staff'

const userStore = useUserStore()
const hasPermission = userStore.hasPermission

const staffInfo = ref({})

// 加载详情
const loadDetail = async (id) => {
  try {
    const data = await getStaffDetail(id)
    staffInfo.value = data
  } catch (error) {
    console.error('加载阿姨详情失败', error)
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
    phoneNumber: staffInfo.value.phone
  })
}

// 编辑
const handleEdit = () => {
  uni.navigateTo({
    url: `/pages/staff/edit?id=${staffInfo.value.id}`
  })
}

onLoad((options) => {
  if (options.id) {
    loadDetail(options.id)
  }
})
</script>

<style scoped lang="scss">
.staff-detail-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;

  .detail-section {
    background: #fff;
    margin-bottom: 20rpx;
    padding: 30rpx;

    .header-info {
      display: flex;
      gap: 30rpx;
      margin-bottom: 30rpx;
      padding-bottom: 30rpx;
      border-bottom: 1px solid #f0f0f0;

      .avatar {
        width: 150rpx;
        height: 150rpx;
        border-radius: 50%;
      }

      .info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 15rpx;

        .name-row {
          display: flex;
          align-items: center;
          gap: 15rpx;

          .name {
            font-size: 36rpx;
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

          .status-tag {
            padding: 4rpx 12rpx;
            background: #67c23a;
            color: #fff;
            font-size: 20rpx;
            border-radius: 10rpx;

            &.disabled {
              background: #909399;
            }
          }
        }

        .age {
          font-size: 28rpx;
          color: #666;
        }

        .rating {
          display: flex;
          align-items: center;
          gap: 8rpx;
          font-size: 26rpx;
          color: #666;
        }
      }
    }

    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 30rpx;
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

        &.certified {
          color: #67c23a;
        }
      }
    }

    .skills-wrapper {
      display: flex;
      flex-wrap: wrap;
      gap: 15rpx;

      .skill-tag {
        padding: 12rpx 24rpx;
        background: #ecf5ff;
        color: #409eff;
        font-size: 26rpx;
        border-radius: 20rpx;
      }
    }

    .type-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 25rpx 0;
      border-bottom: 1px solid #f5f5f5;

      .type-name {
        font-size: 28rpx;
        color: #333;
      }

      .store-name {
        font-size: 26rpx;
        color: #999;
      }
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

