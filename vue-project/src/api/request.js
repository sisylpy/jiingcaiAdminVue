// axios 请求封装
import axios from 'axios'
import config from './config'
import { ElMessage } from 'element-plus'
import qs from 'qs'

// 创建 axios 实例
const request = axios.create({
  baseURL: config.baseURL,
  timeout: 30000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 对于 POST 请求，默认使用 application/x-www-form-urlencoded
    if (config.method === 'post' || config.method === 'POST') {
      // 如果数据是 FormData，不处理（让浏览器自动设置 Content-Type）
      if (config.data instanceof FormData) {
        // FormData 会自动设置 Content-Type，删除手动设置的，让浏览器自动处理
        delete config.headers['Content-Type']
        return config
      }

      // 如果已经设置了 Content-Type（如 JSON），则不处理
      const contentType = config.headers['Content-Type'] || config.headers['content-type']
      
      if (!contentType) {
        // 如果没有设置 Content-Type，默认使用 form-urlencoded
        config.headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=utf-8'
      }
      
      // 如果是 form-urlencoded 格式，需要序列化数据
      if (contentType && contentType.includes('application/x-www-form-urlencoded')) {
        // 使用 qs.stringify，允许嵌套数组和对象
        config.data = qs.stringify(config.data, {
          allowDots: true,
          arrayFormat: 'brackets',
          encode: true
        })
      }
      // 如果是 JSON 格式，且没有使用 transformRequest，则使用 JSON.stringify
      else if (contentType && contentType.includes('application/json') && !config.transformRequest) {
        config.data = JSON.stringify(config.data)
      }
    }
    // 可以在这里添加 token 等
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 统一处理响应数据格式，保持与小程序一致
    return {
      result: response.data
    }
  },
  (error) => {
    ElMessage.error(error.message || '请求失败，请检查网络')
    return Promise.reject(error)
  }
)

export default request

