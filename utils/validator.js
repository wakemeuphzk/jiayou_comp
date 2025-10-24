/**
 * 手机号验证
 */
export function validatePhone(phone) {
  const reg = /^1[3-9]\d{9}$/
  return reg.test(phone)
}

/**
 * 身份证验证
 */
export function validateIdCard(idCard) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return reg.test(idCard)
}

/**
 * 邮箱验证
 */
export function validateEmail(email) {
  const reg = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
  return reg.test(email)
}

/**
 * 密码验证（6-20位）
 */
export function validatePassword(password) {
  return password.length >= 6 && password.length <= 20
}

/**
 * 用户名验证（4-20位字母、数字、下划线）
 */
export function validateUsername(username) {
  const reg = /^[a-zA-Z0-9_]{4,20}$/
  return reg.test(username)
}

/**
 * 价格验证（最多两位小数）
 */
export function validatePrice(price) {
  const reg = /(^[1-9](\d+)?(\.\d{1,2})?$)|(^\d\.\d{1,2}$)/
  return reg.test(price)
}

