<template>
  <view class="store-edit-container">
    <view class="form-section">
      <view class="form-item">
        <text class="label required">门店名称</text>
        <input 
          v-model="formData.storeName" 
          class="input"
          placeholder="请输入门店名称"
        />
      </view>

      <view class="form-item">
        <text class="label">门店编码</text>
        <input 
          v-model="formData.storeCode" 
          class="input"
          placeholder="请输入门店编码"
        />
      </view>

      <view class="form-item">
        <text class="label required">负责人</text>
        <input 
          v-model="formData.managerName" 
          class="input"
          placeholder="请输入负责人姓名"
        />
      </view>

      <view class="form-item">
        <text class="label required">联系电话</text>
        <input 
          v-model="formData.managerPhone" 
          class="input"
          type="number"
          placeholder="请输入联系电话"
        />
      </view>

      <view class="form-item">
        <text class="label">营业时间</text>
        <input 
          v-model="formData.businessHours" 
          class="input"
          placeholder="例如：08:00-20:00"
        />
      </view>

      <view class="form-item" @click="handleSelectRegion">
        <text class="label required">所在地区</text>
        <view class="select-value">
          <text v-if="regionText" class="value-text">{{ regionText }}</text>
          <text v-else class="placeholder">请选择地区</text>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>

      <view class="form-item">
        <text class="label required">详细地址</text>
        <textarea 
          v-model="formData.address" 
          class="textarea"
          placeholder="请输入详细地址"
          maxlength="200"
        />
      </view>

      <view class="form-item">
        <text class="label">门店简介</text>
        <textarea 
          v-model="formData.description" 
          class="textarea"
          placeholder="请输入门店简介"
          maxlength="500"
        />
      </view>

      <view class="form-item">
        <text class="label">状态</text>
        <switch 
          :checked="formData.status === 1" 
          @change="handleStatusChange"
          color="#67c23a"
        />
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <view class="footer-actions">
      <button class="action-btn cancel" @click="handleCancel">取消</button>
      <button class="action-btn submit" @click="handleSubmit">保存</button>
    </view>

    <!-- 地区选择器（使用原生picker组件模拟） -->
    <picker 
      v-if="showRegionPicker"
      mode="region" 
      :value="regionValue"
      @change="handleRegionChange"
      @cancel="showRegionPicker = false"
    >
      <view></view>
    </picker>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStoreDetail, createStore, updateStore } from '@/api/store'
import { validatePhone } from '@/utils/validator'

const storeId = ref(null)
const isEdit = computed(() => !!storeId.value)

const formData = ref({
  storeName: '',
  storeCode: '',
  managerName: '',
  managerPhone: '',
  businessHours: '08:00-20:00',
  provinceId: null,
  provinceName: '',
  cityId: null,
  cityName: '',
  districtId: null,
  districtName: '',
  address: '',
  description: '',
  status: 1
})

const showRegionPicker = ref(false)
const regionValue = ref([])
const regionText = computed(() => {
  if (formData.value.provinceName) {
    return `${formData.value.provinceName} ${formData.value.cityName} ${formData.value.districtName}`
  }
  return ''
})

// 加载详情
const loadDetail = async (id) => {
  try {
    const data = await getStoreDetail(id)
    formData.value = {
      ...data,
      status: data.status || 1
    }
    regionValue.value = [data.provinceName, data.cityName, data.districtName]
  } catch (error) {
    console.error('加载门店详情失败', error)
  }
}

// 选择地区
const handleSelectRegion = () => {
  showRegionPicker.value = true
  // 触发picker
  setTimeout(() => {
    const picker = document.querySelector('picker')
    if (picker) {
      picker.click()
    }
  }, 100)
}

// 地区变更
const handleRegionChange = (e) => {
  const value = e.detail.value
  formData.value.provinceName = value[0]
  formData.value.cityName = value[1]
  formData.value.districtName = value[2]
  // TODO: 这里需要根据实际情况设置ID，可能需要调用地区接口
  regionValue.value = value
  showRegionPicker.value = false
}

// 状态变更
const handleStatusChange = (e) => {
  formData.value.status = e.detail.value ? 1 : 0
}

// 表单验证
const validateForm = () => {
  if (!formData.value.storeName) {
    uni.showToast({
      title: '请输入门店名称',
      icon: 'none'
    })
    return false
  }

  if (!formData.value.managerName) {
    uni.showToast({
      title: '请输入负责人姓名',
      icon: 'none'
    })
    return false
  }

  if (!formData.value.managerPhone) {
    uni.showToast({
      title: '请输入联系电话',
      icon: 'none'
    })
    return false
  }

  if (!validatePhone(formData.value.managerPhone)) {
    uni.showToast({
      title: '请输入正确的手机号',
      icon: 'none'
    })
    return false
  }

  if (!formData.value.provinceName) {
    uni.showToast({
      title: '请选择所在地区',
      icon: 'none'
    })
    return false
  }

  if (!formData.value.address) {
    uni.showToast({
      title: '请输入详细地址',
      icon: 'none'
    })
    return false
  }

  return true
}

// 提交
const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value) {
      await updateStore({ ...formData.value, id: storeId.value })
      uni.showToast({
        title: '更新成功',
        icon: 'success'
      })
    } else {
      await createStore(formData.value)
      uni.showToast({
        title: '创建成功',
        icon: 'success'
      })
    }

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('保存失败', error)
  }
}

// 取消
const handleCancel = () => {
  uni.navigateBack()
}

onLoad((options) => {
  if (options.id) {
    storeId.value = options.id
    loadDetail(options.id)
  }
})
</script>

<style scoped lang="scss">
.store-edit-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;

  .form-section {
    background: #fff;
    padding: 30rpx;

    .form-item {
      padding: 25rpx 0;
      border-bottom: 1px solid #f5f5f5;

      .label {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 20rpx;

        &.required::before {
          content: '*';
          color: #f56c6c;
          margin-right: 5rpx;
        }
      }

      .input {
        width: 100%;
        font-size: 28rpx;
        color: #333;
      }

      .textarea {
        width: 100%;
        min-height: 150rpx;
        font-size: 28rpx;
        color: #333;
      }

      .select-value {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .value-text {
          font-size: 28rpx;
          color: #333;
        }

        .placeholder {
          font-size: 28rpx;
          color: #999;
        }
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
    display: flex;
    gap: 20rpx;

    .action-btn {
      flex: 1;
      height: 88rpx;
      font-size: 32rpx;
      font-weight: bold;
      border-radius: 44rpx;
      border: none;

      &.cancel {
        background: #f5f5f5;
        color: #666;
      }

      &.submit {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
      }
    }
  }
}
</style>

