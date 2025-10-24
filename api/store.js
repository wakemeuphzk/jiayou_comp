import request from './request'

/**
 * 查询门店列表（不分页）
 */
export function getStoreList(params) {
  return request.get('/stores/list', params)
}

/**
 * 分页查询门店列表
 */
export function getStorePage(params) {
  return request.get('/stores/page', params)
}

/**
 * 查询门店详情
 */
export function getStoreDetail(id) {
  return request.get(`/stores/${id}`)
}

/**
 * 创建门店
 */
export function createStore(data) {
  return request.post('/stores', data)
}

/**
 * 更新门店
 */
export function updateStore(data) {
  return request.put('/stores', data)
}

/**
 * 删除门店
 */
export function deleteStore(id) {
  return request.delete(`/stores/${id}`)
}

/**
 * 修改门店状态
 */
export function updateStoreStatus(id, status) {
  return request.post(`/stores/${id}/status`, { status })
}

