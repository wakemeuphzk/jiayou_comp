import { baseURL } from '@/config/config.js'

class Request {
  constructor() {
    this.baseURL = baseURL
    this.timeout = 30000
  }

  // 请求拦截
  interceptRequest(config) {
    // 添加 Token
    const token = uni.getStorageSync('token')
    if (token) {
      config.header = {
        ...config.header,
        'Authorization': `Bearer ${token}`
      }
    }

    // 添加 Content-Type
    if (!config.header['Content-Type']) {
      config.header['Content-Type'] = 'application/json'
    }

    // 显示 loading
    if (config.loading !== false) {
      uni.showLoading({
        title: config.loadingText || '加载中...',
        mask: true
      })
    }

    return config
  }

  // 响应拦截
  interceptResponse(response) {
    uni.hideLoading()

    const { statusCode, data } = response

    // HTTP状态码错误
    if (statusCode !== 200) {
      this.handleHttpError(statusCode)
      return Promise.reject(response)
    }

    // 业务状态码错误
    if (data.code !== 200) {
      this.handleBusinessError(data)
      return Promise.reject(data)
    }

    return data.data
  }

  // 处理HTTP错误
  handleHttpError(statusCode) {
    let message = '请求失败'
    switch (statusCode) {
      case 401:
        message = '登录已过期，请重新登录'
        uni.removeStorageSync('token')
        uni.removeStorageSync('userInfo')
        uni.reLaunch({
          url: '/pages/login/login'
        })
        break
      case 403:
        message = '无权限访问'
        break
      case 404:
        message = '请求的资源不存在'
        break
      case 500:
        message = '服务器错误'
        break
    }
    uni.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }

  // 处理业务错误
  handleBusinessError(data) {
    const message = data.message || '操作失败'
    uni.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }

  // 发送请求
  request(config) {
    // 请求拦截
    config = this.interceptRequest(config)

    // 完整URL
    config.url = this.baseURL + config.url

    return new Promise((resolve, reject) => {
      uni.request({
        ...config,
        timeout: this.timeout,
        success: (res) => {
          // 响应拦截
          this.interceptResponse(res)
            .then(data => resolve(data))
            .catch(err => reject(err))
        },
        fail: (err) => {
          uni.hideLoading()
          uni.showToast({
            title: '网络请求失败',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  }

  // GET请求
  get(url, params = {}, config = {}) {
    return this.request({
      url,
      method: 'GET',
      data: params,
      ...config
    })
  }

  // POST请求
  post(url, data = {}, config = {}) {
    return this.request({
      url,
      method: 'POST',
      data,
      ...config
    })
  }

  // PUT请求
  put(url, data = {}, config = {}) {
    return this.request({
      url,
      method: 'PUT',
      data,
      ...config
    })
  }

  // DELETE请求
  delete(url, data = {}, config = {}) {
    return this.request({
      url,
      method: 'DELETE',
      data,
      ...config
    })
  }
}

export default new Request()