import request from './request'

/**
 * 用户登录
 */
export function login(data) {
  return request.post('/login', data, { loading: true, loadingText: '登录中...' })
}

/**
 * 用户登出
 */
export function logout() {
  return request.post('/logout')
}

/**
 * 刷新Token
 */
export function refreshToken() {
  return request.post('/refresh-token')
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return request.get('/users/current')
}

/**
 * 获取首页数据
 */
export function getDashboardData() {
  return request.get('/dashboard/data')
}

/**
 * 获取图表数据
 */
export function getChartData(days = 7) {
  return request.get('/dashboard/charts', { days })
}
