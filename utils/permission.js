import { useUserStore } from '@/store/user'

/**
 * 检查是否有指定权限
 */
export function hasPermission(permission) {
  const userStore = useUserStore()
  return userStore.hasPermission(permission)
}

/**
 * 检查是否有任一权限
 */
export function hasAnyPermission(permissions) {
  const userStore = useUserStore()
  return userStore.hasAnyPermission(permissions)
}

/**
 * 检查是否有全部权限
 */
export function hasAllPermissions(permissions) {
  const userStore = useUserStore()
  return userStore.hasAllPermissions(permissions)
}

