<template>
  <view class="tutorial-button" @click="goToTutorial">
    <uni-icons type="help" size="20" color="#fff"></uni-icons>
    <text class="tutorial-text">使用教程</text>
  </view>
</template>

<script setup>
const goToTutorial = () => {
  uni.navigateTo({
    url: '/pages/tutorial/tutorial'
  });
};
</script>

<style lang="scss" scoped>
.tutorial-button {
  position: fixed;
  right: 30rpx;
  bottom: 120rpx;
  z-index: 999;
  background: linear-gradient(135deg, #007aff, #0056cc);
  color: #fff;
  padding: 20rpx 30rpx;
  border-radius: 50rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 122, 255, 0.3);
  transition: all 0.3s ease;
  font-size: 28rpx;
  font-weight: 500;
}

.tutorial-button:active {
  transform: scale(0.95);
  box-shadow: 0 4rpx 12rpx rgba(0, 122, 255, 0.3);
}

.tutorial-text {
  font-size: 28rpx;
  color: #fff;
}
</style> 