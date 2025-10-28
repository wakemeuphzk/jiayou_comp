<template>
  <view class="staff-add-container">
    <view class="form-section">
      <view class="section-title">基本信息</view>
      
      <view class="form-item">
        <text class="label required">姓名</text>
        <input 
          v-model="formData.realName" 
          class="input"
          placeholder="请输入姓名"
        />
      </view>

      <view class="form-item">
        <text class="label required">身份证号</text>
        <input 
          v-model="formData.idCard" 
          class="input"
          placeholder="请输入身份证号"
        />
      </view>

      <view class="form-item">
        <text class="label required">手机号</text>
        <input 
          v-model="formData.phone" 
          class="input"
          type="number"
          placeholder="请输入手机号"
        />
      </view>

      <view class="form-item">
        <text class="label required">密码</text>
        <input 
          v-model="formData.password" 
          class="input"
          type="password"
          placeholder="请输入密码（6-20位）"
        />
      </view>

      <view class="form-item" @click="handleSelectGender">
        <text class="label required">性别</text>
        <view class="select-value">
          <text v-if="formData.gender" class="value-text">
            {{ formData.gender === 1 ? '男' : '女' }}
          </text>
          <text v-else class="placeholder">请选择性别</text>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>

      <view class="form-item">
        <text class="label">出生日期</text>
        <picker mode="date" :value="formData.birthday" @change="handleDateChange">
          <view class="select-value">
            <text v-if="formData.birthday" class="value-text">{{ formData.birthday }}</text>
            <text v-else class="placeholder">请选择出生日期</text>
            <uni-icons type="right" size="16" color="#999"></uni-icons>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">学历</text>
        <input 
          v-model="formData.education" 
          class="input"
          placeholder="请输入学历"
        />
      </view>
    </view>

    <view class="form-section">
      <view class="section-title">技能标签</view>
      
      <view class="form-item">
        <input 
          v-model="skillInput" 
          class="input"
          placeholder="输入技能后按回车添加"
          @confirm="handleAddSkill"
        />
      </view>

      <view class="skills-wrapper" v-if="formData.skillList.length">
        <view class="skill-tag" v-for="(skill, index) in formData.skillList" :key="index">
          {{ skill }}
          <uni-icons 
            type="clear" 
            size="14" 
            color="#fff"
            @click="handleRemoveSkill(index)"
          ></uni-icons>
        </view>
      </view>
    </view>

    <view class="form-section">
      <view class="section-title">工作类型</view>
      
      <view class="form-item" @click="handleSelectStaffType">
        <text class="label required">阿姨类型</text>
        <view class="select-value">
          <text v-if="staffTypeName" class="value-text">{{ staffTypeName }}</text>
          <text v-else class="placeholder">请选择阿姨类型</text>
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>
    </view>

    <view class="form-section">
      <view class="section-title">地址信息</view>
      
      <view class="form-item">
        <text class="label">所在地区</text>
        <picker mode="region" :value="regionValue" @change="handleRegionChange">
          <view class="select-value">
            <text v-if="regionText" class="value-text">{{ regionText }}</text>
            <text v-else class="placeholder">请选择地区</text>
            <uni-icons type="right" size="16" color="#999"></uni-icons>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">详细地址</text>
        <textarea 
          v-model="formData.address" 
          class="textarea"
          placeholder="请输入详细地址"
          maxlength="200"
        />
      </view>
    </view>

    <view class="form-section">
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

    <!-- 性别选择器 -->
    <uni-popup ref="genderPopup" type="bottom">
      <view class="picker-popup">
        <view class="picker-item" @click="selectGender(1)">男</view>
        <view class="picker-item" @click="selectGender(2)">女</view>
        <view class="picker-item cancel" @click="genderPopup.close()">取消</view>
      </view>
    </uni-popup>

    <!-- 阿姨类型选择器 -->
    <uni-popup ref="staffTypePopup" type="bottom">
      <view class="picker-popup">
        <view class="picker-item" @click="selectStaffType(1)">企业全职</view>
        <view class="picker-item" @click="selectStaffType(2)">企业兼职</view>
        <view class="picker-item cancel" @click="staffTypePopup.close()">取消</view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { createStaff } from '@/api/staff'
import { validatePhone, validateIdCard } from '@/utils/validator'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const formData = ref({
  realName: '',
  idCard: '',
  phone: '',
  password: '',
  gender: null,
  birthday: '',
  education: '',
  skillList: [],
  provinceId: null,
  provinceName: '',
  cityId: null,
  cityName: '',
  districtId: null,
  districtName: '',
  address: '',
  status: 1,
  staffTypes: []
})

const skillInput = ref('')
const genderPopup = ref(null)
const staffTypePopup = ref(null)
const selectedStaffType = ref(null)

const regionValue = ref([])
const regionText = computed(() => {
  if (formData.value.provinceName) {
    return `${formData.value.provinceName} ${formData.value.cityName} ${formData.value.districtName}`
  }
  return ''
})

const staffTypeName = computed(() => {
  const typeNames = {
    1: '企业全职',
    2: '企业兼职'
  }
  return selectedStaffType.value ? typeNames[selectedStaffType.value] : ''
})

// 选择性别
const handleSelectGender = () => {
  genderPopup.value?.open()
}

const selectGender = (gender) => {
  formData.value.gender = gender
  genderPopup.value?.close()
}

// 选择出生日期
const handleDateChange = (e) => {
  formData.value.birthday = e.detail.value
}

// 添加技能
const handleAddSkill = () => {
  if (skillInput.value && !formData.value.skillList.includes(skillInput.value)) {
    formData.value.skillList.push(skillInput.value)
    skillInput.value = ''
  }
}

// 删除技能
const handleRemoveSkill = (index) => {
  formData.value.skillList.splice(index, 1)
}

// 选择阿姨类型
const handleSelectStaffType = () => {
  staffTypePopup.value?.open()
}

const selectStaffType = (type) => {
  selectedStaffType.value = type
  formData.value.staffTypes = [{
    type: type,
    companyId: userStore.companyId,
    storeId: userStore.storeId,
    entryTime: new Date().toISOString(),
    status: 1
  }]
  staffTypePopup.value?.close()
}

// 地区变更
const handleRegionChange = (e) => {
  const value = e.detail.value
  formData.value.provinceName = value[0]
  formData.value.cityName = value[1]
  formData.value.districtName = value[2]
  regionValue.value = value
}

// 状态变更
const handleStatusChange = (e) => {
  formData.value.status = e.detail.value ? 1 : 0
}

// 表单验证
const validateForm = () => {
  if (!formData.value.realName) {
    uni.showToast({ title: '请输入姓名', icon: 'none' })
    return false
  }

  if (!formData.value.idCard) {
    uni.showToast({ title: '请输入身份证号', icon: 'none' })
    return false
  }

  if (!validateIdCard(formData.value.idCard)) {
    uni.showToast({ title: '请输入正确的身份证号', icon: 'none' })
    return false
  }

  if (!formData.value.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return false
  }

  if (!validatePhone(formData.value.phone)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return false
  }

  if (!formData.value.password) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return false
  }

  if (formData.value.password.length < 6 || formData.value.password.length > 20) {
    uni.showToast({ title: '密码长度为6-20位', icon: 'none' })
    return false
  }

  if (!formData.value.gender) {
    uni.showToast({ title: '请选择性别', icon: 'none' })
    return false
  }

  if (!selectedStaffType.value) {
    uni.showToast({ title: '请选择阿姨类型', icon: 'none' })
    return false
  }

  return true
}

// 提交
const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    await createStaff(formData.value)
    uni.showToast({
      title: '创建成功',
      icon: 'success'
    })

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
</script>

<style scoped lang="scss">
.staff-add-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;

  .form-section {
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

    .skills-wrapper {
      display: flex;
      flex-wrap: wrap;
      gap: 15rpx;
      margin-top: 20rpx;

      .skill-tag {
        padding: 12rpx 24rpx;
        background: #ecf5ff;
        color: #409eff;
        font-size: 26rpx;
        border-radius: 20rpx;
        display: flex;
        align-items: center;
        gap: 10rpx;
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

  .picker-popup {
    background: #fff;
    border-radius: 20rpx 20rpx 0 0;

    .picker-item {
      padding: 40rpx;
      text-align: center;
      font-size: 32rpx;
      color: #333;
      border-bottom: 1px solid #f0f0f0;

      &.cancel {
        color: #999;
      }

      &:active {
        background: #f5f5f5;
      }
    }
  }
}
</style>

