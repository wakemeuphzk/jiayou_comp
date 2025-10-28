import request from './request'

/**
 * 获取财务概览
 */
export function getFinanceOverview() {
  return request.get('/company-finance/overview')
}

/**
 * 查询收入明细列表
 */
export function getIncomeDetails(params) {
  return request.get('/company-finance/income-details', params)
}

/**
 * 导出财务报表（发送到邮箱）
 */
export function exportFinance(params) {
  return request.get('/company-finance/export', params, { 
    loading: true, 
    loadingText: '导出中...' 
  })
}

