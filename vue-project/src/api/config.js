// API 配置文件
// 根据环境自动选择：开发环境使用本地服务器，生产环境使用远程服务器
const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
const USE_LOCAL = true // 设置为 false 使用远程服务器，true 使用本地服务器（需要本地 Java 服务器运行在 8080 端口）

let baseURL, imageBaseURL

if (USE_LOCAL) {
  // 本地开发环境配置
  baseURL = 'http://localhost:8080/nongxinle_master_war_exploded/api/'
  imageBaseURL = 'http://localhost:8080/nongxinle_master_war_exploded/'
} else {
  // 服务器环境配置（生产环境）
  baseURL = process.env.VUE_APP_API_BASE_URL || 'https://grainservice.club:8443/nongxinle/api/'
  imageBaseURL = process.env.VUE_APP_IMAGE_BASE_URL || 'https://grainservice.club:8443/nongxinle/'
}

export default {
  baseURL,
  imageBaseURL
}

