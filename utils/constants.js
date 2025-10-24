/**
 * 用户类型
 */
export const USER_TYPES = {
  SUPER_ADMIN: 1, // 超级管理员
  COMPANY_ADMIN: 2, // 公司管理员
  TRIAL: 3, // 试用账号
  STORE_MANAGER: 4 // 门店管理员
}

export const USER_TYPE_NAMES = {
  1: '超级管理员',
  2: '公司管理员',
  3: '试用账号',
  4: '门店管理员'
}

/**
 * 阿姨类型
 */
export const STAFF_TYPES = {
  FULL_TIME: 1, // 企业全职阿姨
  PART_TIME: 2, // 企业兼职阿姨
  PLATFORM: 3 // 平台阿姨
}

export const STAFF_TYPE_NAMES = {
  1: '企业全职',
  2: '企业兼职',
  3: '平台阿姨'
}

/**
 * 状态
 */
export const STATUS = {
  DISABLED: 0, // 禁用
  ENABLED: 1 // 启用
}

export const STATUS_NAMES = {
  0: '禁用',
  1: '启用'
}

/**
 * 性别
 */
export const GENDER = {
  UNKNOWN: 0, // 未知
  MALE: 1, // 男
  FEMALE: 2 // 女
}

export const GENDER_NAMES = {
  0: '未知',
  1: '男',
  2: '女'
}

/**
 * 订单状态
 */
export const ORDER_STATUS = {
  PENDING: 10, // 待接单
  ACCEPTED: 20, // 已接单
  STARTED: 30, // 服务中
  COMPLETED: 40, // 已完成
  CANCELLED: 50, // 已取消
  SETTLED: 60 // 已结算
}

export const ORDER_STATUS_NAMES = {
  10: '待接单',
  20: '已接单',
  30: '服务中',
  40: '已完成',
  50: '已取消',
  60: '已结算'
}

/**
 * 认证状态
 */
export const CERT_STATUS = {
  PENDING: 0, // 待认证
  APPROVED: 1, // 已认证
  REJECTED: 2 // 已拒绝
}

export const CERT_STATUS_NAMES = {
  0: '待认证',
  1: '已认证',
  2: '已拒绝'
}

