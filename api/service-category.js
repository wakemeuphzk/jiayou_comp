import request from './request'

/**
 * 查询服务类目树
 */
export function getServiceCategoryTree() {
  return request.get('/service-categories/tree')
}

/**
 * 查询服务类目列表
 */
export function getServiceCategoryList(params) {
  return request.get('/service-categories/list', params)
}

/**
 * 创建服务类目
 */
export function createServiceCategory(data) {
  return request.post('/service-categories', data)
}

/**
 * 更新服务类目
 */
export function updateServiceCategory(data) {
  return request.put('/service-categories', data)
}

/**
 * 删除服务类目
 */
export function deleteServiceCategory(id) {
  return request.delete(`/service-categories/${id}`)
}

