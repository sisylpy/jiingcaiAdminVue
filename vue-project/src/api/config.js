// 浏览器默认只请求当前站点，避免跨域请求被服务端的精确 Origin 白名单拒绝。
// 开发环境的 /api 和 /nongxinle 由 vue.config.js 代理到测试服务或本地 Java 服务。
const isDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
const SAME_ORIGIN_SERVER_PATH = '/nongxinle/'

const baseURL = process.env.VUE_APP_API_BASE_URL || (
  isDevelopment ? '/api/' : SAME_ORIGIN_SERVER_PATH + 'api/'
)
const imageBaseURL = process.env.VUE_APP_IMAGE_BASE_URL || SAME_ORIGIN_SERVER_PATH

/**
 * 构建完整的图片URL
 * @param {String} imagePath - 图片路径（可能是相对路径或完整URL）
 * @param {String} baseURL - 图片基础URL（可选，默认使用配置的imageBaseURL）
 * @returns {String} 完整的图片URL
 */
export function buildImageUrl(imagePath, baseURL = imageBaseURL) {
  if (!imagePath) return ''

  // 如果已经是完整URL（以http://或https://开头），直接使用
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }

  // 如果以 :// 开头（可能是 :8080/... 这样的格式），需要添加协议
  // 根据当前页面协议或 baseURL 协议来决定使用 http 还是 https
  if (imagePath.startsWith('://')) {
    // 如果 baseURL 是 https，使用 https，否则使用 http
    const protocol = baseURL && baseURL.startsWith('https') ? 'https' : 'http'
    // 检查当前页面协议（如果是浏览器环境）
    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
      return 'https' + imagePath
    }
    return protocol + imagePath
  }

  // 如果以 // 开头，添加协议
  if (imagePath.startsWith('//')) {
    // 如果 baseURL 是 https，使用 https，否则使用 http
    const protocol = baseURL && baseURL.startsWith('https') ? 'https:' : 'http:'
    // 检查当前页面协议（如果是浏览器环境）
    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
      return 'https:' + imagePath
    }
    return protocol + imagePath
  }

  // 确保 baseURL 和 imagePath 正确拼接（避免双斜杠或缺少斜杠）
  const cleanBaseURL = baseURL.endsWith('/') ? baseURL : baseURL + '/'
  const cleanImagePath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath

  return cleanBaseURL + cleanImagePath
}

export default {
  baseURL,
  imageBaseURL,
  buildImageUrl
}
