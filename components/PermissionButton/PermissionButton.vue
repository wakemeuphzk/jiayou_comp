<template>
  <button 
    v-if="hasPermission"
    v-bind="$attrs"
    :class="buttonClass"
    @click="handleClick"
  >
    <slot></slot>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/store/user'

const props = defineProps({
  // 权限标识
  permission: {
    type: [String, Array],
    default: ''
  },
  // 是否需要全部权限（当permission为数组时）
  requireAll: {
    type: Boolean,
    default: false
  },
  // 按钮类型
  type: {
    type: String,
    default: 'default'
  }
})

const emit = defineEmits(['click'])

const userStore = useUserStore()

const hasPermission = computed(() => {
  if (!props.permission) return true

  if (Array.isArray(props.permission)) {
    return props.requireAll
      ? userStore.hasAllPermissions(props.permission)
      : userStore.hasAnyPermission(props.permission)
  }

  return userStore.hasPermission(props.permission)
})

const buttonClass = computed(() => {
  return `btn-${props.type}`
})

const handleClick = () => {
  emit('click')
}
</script>

<style scoped lang="scss">
button {
  border: none;
  outline: none;
  
  &.btn-primary {
    color: #409eff;
    border: 1px solid #409eff;
  }

  &.btn-success {
    color: #67c23a;
    border: 1px solid #67c23a;
  }

  &.btn-warning {
    color: #e6a23c;
    border: 1px solid #e6a23c;
  }

  &.btn-danger {
    color: #f56c6c;
    border: 1px solid #f56c6c;
  }
}
</style>

