import request from './request'
import { baseURL } from '@/config/config.js'

/**
 * 分页查询阿姨列表
 */
export function getStaffPage(params) {
  return request.get('/staff/page', params)
}

/**
 * 查询阿姨列表（不分页）
 */
export function getStaffList(params) {
  return request.get('/staff/list', params)
}

/**
 * 查询阿姨详情
 */
export function getStaffDetail(id) {
  return request.get(`/staff/${id}`)
}

/**
 * 创建阿姨
 */
export function createStaff(data) {
  return request.post('/staff', data)
}

/**
 * 更新阿姨
 */
export function updateStaff(data) {
  return request.put('/staff', data)
}

/**
 * 删除阿姨
 */
export function deleteStaff(id) {
  return request.delete(`/staff/${id}`)
}

/**
 * 批量删除阿姨
 */
export function batchDeleteStaff(ids) {
  return request.delete('/staff/batch', { ids })
}

/**
 * 修改阿姨状态
 */
export function updateStaffStatus(id, status) {
  return request.post(`/staff/${id}/status`, { status })
}

/**
 * 审核阿姨认证
 */
export function approveStaff(id, data) {
  return request.post(`/staff/${id}/approve`, data)
}

/**
 * 重置密码
 */
export function resetPassword(id) {
  return request.post(`/staff/${id}/reset-password`)
}

/**
 * 获取阿姨统计
 */
export function getStaffStatistics() {
  return request.get('/staff/statistics')
}

/**
 * 批量导入阿姨
 * 使用uni.uploadFile
 */
export function importStaff(filePath) {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: baseURL + '/staff/import',
      filePath: filePath,
      name: 'file',
      header: {
        'Authorization': `Bearer ${uni.getStorageSync('token')}`
      },
      success: (res) => {
        const data = JSON.parse(res.data)
        if (data.code === 200) {
          resolve(data.data)
        } else {
          uni.showToast({
            title: data.message || '导入失败',
            icon: 'none'
          })
          reject(data)
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '导入失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

/**
 * 下载导入模板
 */
export function downloadTemplate() {
  return request.get('/staff/template')
}

/**
 * 导出阿姨数据
 */
export function exportStaff(params) {
  return request.get('/staff/export', params)
}

