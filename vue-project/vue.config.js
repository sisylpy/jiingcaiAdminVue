const { defineConfig } = require('@vue/cli-service')

// 根据环境决定 publicPath
// 本地开发时使用 '/'，部署时使用 '/ibook/'
// 使用 process.env.VUE_CLI_SERVICE_MODE 或 NODE_ENV 来判断
const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
const publicPath = isDev ? '/' : '/ibook/'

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
        target: 'https://grainservice.club:8443',
        changeOrigin: true,
        secure: false,
        pathRewrite: {
          '^/api': '/nongxinle/api'
        }
      }
    }
  }
})

