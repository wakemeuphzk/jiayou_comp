/**
 * 消息通知工具类（阿姨端）
 * 提供消息通知相关的统一功能封装
 */
import request from '@/api/request.js'

class NotificationUtil {
  /**
   * 微信订阅消息模板ID配置（阿姨端）
   * 需要在微信公众平台申请对应的模板ID
   */
  static TEMPLATE_IDS = {
    // 新订单通知
    NEW_ORDER: 'YOUR_TEMPLATE_ID_5',
    // 派单通知
    ORDER_ASSIGNED: 'YOUR_TEMPLATE_ID_6',
    // 收益结算通知
    INCOME_SETTLED: 'YOUR_TEMPLATE_ID_7',
    // 收到评价通知
    REVIEW_RECEIVED: 'YOUR_TEMPLATE_ID_8',
    // 服务提醒
    SERVICE_STARTING: 'YOUR_TEMPLATE_ID_SERVICE',
    // 订单取消通知
    ORDER_CANCELLED: 'YOUR_TEMPLATE_ID_CANCEL',
    // 提现到账通知
    WITHDRAW_SUCCESS: 'YOUR_TEMPLATE_ID_WITHDRAW'
  }

  /**
   * 请求订阅消息授权
   * @param {Array} templateCodes - 需要订阅的模板编码数组，如 ['NEW_ORDER', 'ORDER_ASSIGNED']
   * @returns {Promise<Object>} 授权结果
   */
  static async requestSubscribe(templateCodes = []) {
    try {
      // 将模板编码转换为模板ID
      const tmplIds = templateCodes
        .map(code => this.TEMPLATE_IDS[code])
        .filter(id => id && !id.startsWith('YOUR_TEMPLATE_ID'))

      if (tmplIds.length === 0) {
        console.warn('没有有效的模板ID，请先配置微信订阅消息模板')
        return { success: false, message: '模板未配置' }
      }

      // 调用微信订阅消息API
      const res = await uni.requestSubscribeMessage({
        tmplIds
      })

      console.log('订阅消息授权结果:', res)

      // 保存授权结果到后端
      let successCount = 0
      for (let i = 0; i < tmplIds.length; i++) {
        const tmplId = tmplIds[i]
        const templateCode = templateCodes[i]
        
        if (res[tmplId] === 'accept') {
          // 调用后端接口保存授权
          await this.saveSubscribeAuth(tmplId, templateCode)
          successCount++
        }
      }

      return {
        success: successCount > 0,
        total: tmplIds.length,
        accepted: successCount,
        message: `已授权 ${successCount}/${tmplIds.length} 个消息订阅`
      }

    } catch (error) {
      console.error('请求订阅授权失败:', error)
      // 用户拒绝授权不算错误，继续执行后续流程
      if (error.errCode === 20004) {
        return { success: false, message: '用户拒绝授权' }
      }
      return { success: false, message: '授权失败' }
    }
  }

  /**
   * 保存订阅授权记录到后端
   * @param {String} templateId - 微信模板ID
   * @param {String} templateCode - 模板编码
   */
  static async saveSubscribeAuth(templateId, templateCode) {
    try {
      await request({
        url: '/staff/notifications/subscribe',
        method: 'POST',
        data: {
          templateId,
          templateCode
        }
      })
      console.log(`保存订阅授权成功: ${templateCode}`)
    } catch (error) {
      console.error('保存订阅授权失败:', error)
    }
  }

  /**
   * 获取消息统计信息
   * @returns {Promise<Object>} 统计数据
   */
  static async getStat() {
    try {
      const res = await request({
        url: '/staff/notifications/stat',
        method: 'GET'
      })

      return res.data || {
        unreadCount: 0,
        orderUnreadCount: 0,
        systemUnreadCount: 0,
        otherUnreadCount: 0
      }
    } catch (error) {
      console.error('获取消息统计失败:', error)
      return {
        unreadCount: 0,
        orderUnreadCount: 0,
        systemUnreadCount: 0,
        otherUnreadCount: 0
      }
    }
  }

  /**
   * 更新TabBar消息徽标
   * @param {Number} tabIndex - TabBar索引，默认为2（消息中心）
   */
  static async updateTabBarBadge(tabIndex = 2) {
    try {
      const stat = await this.getStat()
      
      if (stat.unreadCount > 0) {
        uni.setTabBarBadge({
          index: tabIndex,
          text: String(stat.unreadCount > 99 ? '99+' : stat.unreadCount)
        })
      } else {
        uni.removeTabBarBadge({ index: tabIndex })
      }
    } catch (error) {
      console.error('更新TabBar徽标失败:', error)
    }
  }

  /**
   * 标记消息为已读
   * @param {Number} messageId - 消息ID
   * @returns {Promise<Boolean>} 是否成功
   */
  static async markAsRead(messageId) {
    try {
      await request({
        url: `/staff/notifications/${messageId}/read`,
        method: 'PUT'
      })
      
      // 更新TabBar徽标
      await this.updateTabBarBadge()
      
      return true
    } catch (error) {
      console.error('标记消息已读失败:', error)
      return false
    }
  }

  /**
   * 批量标记消息为已读
   * @param {Array} messageIds - 消息ID数组
   * @returns {Promise<Boolean>} 是否成功
   */
  static async batchMarkAsRead(messageIds) {
    try {
      await request({
        url: '/staff/notifications/batch-read',
        method: 'PUT',
        data: messageIds
      })
      
      // 更新TabBar徽标
      await this.updateTabBarBadge()
      
      return true
    } catch (error) {
      console.error('批量标记已读失败:', error)
      return false
    }
  }

  /**
   * 标记全部消息为已读
   * @param {String} type - 消息类型，空字符串表示全部
   * @returns {Promise<Boolean>} 是否成功
   */
  static async markAllAsRead(type = '') {
    try {
      await request({
        url: '/staff/notifications/read-all',
        method: 'PUT',
        data: { type }
      })
      
      // 更新TabBar徽标
      await this.updateTabBarBadge()
      
      return true
    } catch (error) {
      console.error('全部标记已读失败:', error)
      return false
    }
  }

  /**
   * 删除消息
   * @param {Number} messageId - 消息ID
   * @returns {Promise<Boolean>} 是否成功
   */
  static async deleteMessage(messageId) {
    try {
      await request({
        url: `/staff/notifications/${messageId}`,
        method: 'DELETE'
      })
      
      return true
    } catch (error) {
      console.error('删除消息失败:', error)
      return false
    }
  }

  /**
   * 获取消息列表
   * @param {Object} params - 查询参数
   * @param {String} params.type - 消息类型
   * @param {String} params.status - 消息状态
   * @param {Number} params.page - 页码
   * @param {Number} params.size - 每页数量
   * @returns {Promise<Object>} 消息列表数据
   */
  static async getMessageList(params = {}) {
    try {
      const res = await request({
        url: '/staff/notifications/list',
        method: 'GET',
        data: {
          type: params.type || '',
          status: params.status || '',
          page: params.page || 1,
          size: params.size || 20
        }
      })

      return res.data || { records: [], total: 0 }
    } catch (error) {
      console.error('获取消息列表失败:', error)
      return { records: [], total: 0 }
    }
  }

  /**
   * 获取消息详情
   * @param {Number} messageId - 消息ID
   * @returns {Promise<Object>} 消息详情
   */
  static async getMessageDetail(messageId) {
    try {
      const res = await request({
        url: `/staff/notifications/${messageId}`,
        method: 'GET'
      })

      return res.data
    } catch (error) {
      console.error('获取消息详情失败:', error)
      return null
    }
  }

  /**
   * 处理消息点击事件
   * @param {Object} message - 消息对象
   */
  static async handleMessageClick(message) {
    try {
      // 标记为已读
      if (message.status === 'UNREAD') {
        await this.markAsRead(message.id)
      }

      // 根据消息类型和跳转链接进行页面跳转
      if (message.jumpUrl) {
        const params = message.jumpParams || {}
        const query = Object.keys(params)
          .map(key => `${key}=${params[key]}`)
          .join('&')

        const url = `${message.jumpUrl}${query ? '?' + query : ''}`
        
        uni.navigateTo({
          url,
          fail: (err) => {
            console.error('页面跳转失败:', err)
            uni.showToast({
              title: '页面不存在',
              icon: 'none'
            })
          }
        })
      }
    } catch (error) {
      console.error('处理消息点击失败:', error)
    }
  }

  /**
   * 格式化消息时间显示
   * @param {String} time - 时间字符串
   * @returns {String} 格式化后的时间
   */
  static formatTime(time) {
    if (!time) return ''

    const now = new Date()
    const target = new Date(time)
    const diff = Math.floor((now - target) / 1000) // 秒

    if (diff < 60) {
      return '刚刚'
    } else if (diff < 3600) {
      return `${Math.floor(diff / 60)}分钟前`
    } else if (diff < 86400) {
      return `${Math.floor(diff / 3600)}小时前`
    } else if (diff < 172800) {
      return '昨天 ' + this.formatHM(target)
    } else if (diff < 604800) {
      return `${Math.floor(diff / 86400)}天前`
    } else {
      return this.formatDate(target)
    }
  }

  /**
   * 格式化为 HH:mm
   */
  static formatHM(date) {
    const h = String(date.getHours()).padStart(2, '0')
    const m = String(date.getMinutes()).padStart(2, '0')
    return `${h}:${m}`
  }

  /**
   * 格式化为 MM-DD HH:mm
   */
  static formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const h = String(date.getHours()).padStart(2, '0')
    const m = String(date.getMinutes()).padStart(2, '0')
    return `${month}-${day} ${h}:${m}`
  }
}

export default NotificationUtil

