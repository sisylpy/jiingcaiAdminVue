const { defineConfig } = require('@vue/cli-service')

// 根据环境决定 publicPath
// 本地开发时使用 '/'，部署时使用 '/ibook/'
// 使用 process.env.VUE_CLI_SERVICE_MODE 或 NODE_ENV 来判断
const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
const publicPath = isDev ? '/' : '/ibook/'
const useLocalApi = process.env.VUE_APP_USE_LOCAL_API === 'true'
const proxyTarget = process.env.VUE_APP_PROXY_TARGET || (
  useLocalApi ? 'http://localhost:8080' : 'https://test-api.grainservice.club'
)
const serverContextPath = useLocalApi
  ? '/nongxinle_master_war_exploded'
  : '/nongxinle'

const removeBrowserOrigin = (proxyRequest) => {
  // 浏览器看到的是同源开发服务；不应把 localhost Origin 继续传给远端 API。
  proxyRequest.removeHeader('origin')
}

const imageProxy = {
  target: proxyTarget,
  changeOrigin: true,
  secure: false,
  onProxyReq: removeBrowserOrigin
}

if (useLocalApi) {
  imageProxy.pathRewrite = {
    '^/nongxinle': serverContextPath
  }
}

console.log('Vue Config - NODE_ENV:', process.env.NODE_ENV)
console.log('Vue Config - publicPath:', publicPath)

module.exports = defineConfig({
  publicPath: publicPath,
  transpileDependencies: true,
  lintOnSave: false,
  devServer: {
    port: 8081,
    open: true,
    // 开发环境：所有路由都回退到 index.html
    historyApiFallback: isDev ? true : {
      rewrites: [
        { from: /^\/ibook\/.*$/, to: '/ibook/index.html' }
      ]
    },
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
        secure: false,
        pathRewrite: {
          '^/api': `${serverContextPath}/api`
        },
        onProxyReq: removeBrowserOrigin
      },
      '/nongxinle': imageProxy
    }
  }
})
