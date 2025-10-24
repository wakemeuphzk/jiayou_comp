<template>
  <view class="empty-state">
    <image class="empty-image" :src="imageSrc" mode="aspectFit"></image>
    <text class="empty-text">{{ text }}</text>
    <slot></slot>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 空状态类型：default, list, search, network
  type: {
    type: String,
    default: 'default'
  },
  // 自定义文本
  text: {
    type: String,
    default: '暂无数据'
  },
  // 自定义图片
  image: {
    type: String,
    default: ''
  }
})

const imageSrc = computed(() => {
  if (props.image) return props.image
  
  const typeImages = {
    default: '/static/images/empty.png',
    list: '/static/images/empty.png',
    search: '/static/images/empty.png',
    network: '/static/images/empty.png'
  }
  
  return typeImages[props.type] || typeImages.default
})
</script>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;

  .empty-image {
    width: 300rpx;
    height: 300rpx;
    margin-bottom: 30rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 30rpx;
  }
}
</style>

