import { baseURL } from '@/config/config.js'

/**
 * 上传图片
 */
export function uploadImage(options = {}) {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: options.count || 1,
      sizeType: options.sizeType || ['compressed'],
      sourceType: options.sourceType || ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths

        uni.showLoading({
          title: '上传中...',
          mask: true
        })

        uni.uploadFile({
          url: baseURL.replace('/admin', '/admin/upload/image'),
          filePath: tempFilePaths[0],
          name: 'file',
          header: {
            'Authorization': `Bearer ${uni.getStorageSync('token')}`
          },
          success: (uploadRes) => {
            uni.hideLoading()

            if (uploadRes.statusCode === 200) {
              const data = JSON.parse(uploadRes.data)
              if (data.code === 200) {
                resolve(data.data.url)
              } else {
                uni.showToast({
                  title: data.message || '上传失败',
                  icon: 'none'
                })
                reject(data)
              }
            } else {
              uni.showToast({
                title: '上传失败',
                icon: 'none'
              })
              reject(uploadRes)
            }
          },
          fail: (err) => {
            uni.hideLoading()
            uni.showToast({
              title: '上传失败',
              icon: 'none'
            })
            reject(err)
          }
        })
      },
      fail: reject
    })
  })
}

/**
 * 上传多张图片
 */
export function uploadImages(count = 9) {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: count,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFilePaths = res.tempFilePaths
        const uploadPromises = []
        
        uni.showLoading({
          title: '上传中...',
          mask: true
        })

        for (let filePath of tempFilePaths) {
          const promise = new Promise((resolve, reject) => {
            uni.uploadFile({
              url: baseURL.replace('/admin', '/admin/upload/image'),
              filePath: filePath,
              name: 'file',
              header: {
                'Authorization': `Bearer ${uni.getStorageSync('token')}`
              },
              success: (uploadRes) => {
                if (uploadRes.statusCode === 200) {
                  const data = JSON.parse(uploadRes.data)
                  if (data.code === 200) {
                    resolve(data.data.url)
                  } else {
                    reject(data)
                  }
                } else {
                  reject(uploadRes)
                }
              },
              fail: reject
            })
          })
          uploadPromises.push(promise)
        }

        try {
          const urls = await Promise.all(uploadPromises)
          uni.hideLoading()
          resolve(urls)
        } catch (error) {
          uni.hideLoading()
          uni.showToast({
            title: '上传失败',
            icon: 'none'
          })
          reject(error)
        }
      },
      fail: reject
    })
  })
}

