import request from './request'

/**
 * 查询可开通城市列表
 */
export function getAvailableCities() {
  return request.get('/cities/available')
}

/**
 * 查询已开通城市列表
 */
export function getOpenedCities() {
  return request.get('/cities/opened')
}

/**
 * 开通城市
 */
export function openCity(data) {
  return request.post('/cities/open', data)
}

/**
 * 关闭城市
 */
export function closeCity(id) {
  return request.post(`/cities/${id}/close`)
}

/**
 * 查询城市定价列表
 */
export function getCityPricingList(params) {
  return request.get('/city-pricing/list', params)
}

/**
 * 创建城市定价
 */
export function createCityPricing(data) {
  return request.post('/city-pricing', data)
}

/**
 * 更新城市定价
 */
export function updateCityPricing(data) {
  return request.put('/city-pricing', data)
}

