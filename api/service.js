import request from './request'

// ==================== 次卡管理 ====================

/**
 * 分页查询次卡列表
 */
export function getServiceCardPage(params) {
  return request.get('/service-cards/page', params)
}

/**
 * 查询次卡详情
 */
export function getServiceCardDetail(id) {
  return request.get(`/service-cards/${id}`)
}

/**
 * 创建次卡
 */
export function createServiceCard(data) {
  return request.post('/service-cards', data)
}

/**
 * 更新次卡
 */
export function updateServiceCard(data) {
  return request.put('/service-cards', data)
}

/**
 * 删除次卡
 */
export function deleteServiceCard(id) {
  return request.delete(`/service-cards/${id}`)
}

/**
 * 修改次卡状态
 */
export function updateServiceCardStatus(id, isEnabled) {
  return request.post(`/service-cards/${id}/status`, { isEnabled })
}

// ==================== 套餐管理 ====================

/**
 * 分页查询套餐列表
 */
export function getServicePackagePage(params) {
  return request.get('/service-packages/page', params)
}

/**
 * 查询套餐详情
 */
export function getServicePackageDetail(id) {
  return request.get(`/service-packages/${id}`)
}

/**
 * 创建套餐
 */
export function createServicePackage(data) {
  return request.post('/service-packages', data)
}

/**
 * 更新套餐
 */
export function updateServicePackage(data) {
  return request.put('/service-packages', data)
}

/**
 * 删除套餐
 */
export function deleteServicePackage(id) {
  return request.delete(`/service-packages/${id}`)
}

/**
 * 修改套餐状态
 */
export function updateServicePackageStatus(id, isEnabled) {
  return request.post(`/service-packages/${id}/status`, { isEnabled })
}

// ==================== 服务项目 ====================

/**
 * 查询服务项目列表
 */
export function getServiceItemList(params) {
  return request.get('/service-items/list', params)
}

