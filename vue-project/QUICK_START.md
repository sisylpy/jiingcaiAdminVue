# 快速启动指南

## 前置要求

- Node.js >= 14.x
- npm 或 yarn

## 安装步骤

```bash
# 1. 进入项目目录
cd vue-project

# 2. 安装依赖
npm install
# 或使用 yarn
yarn install

# 3. 启动开发服务器
npm run serve
# 或
yarn serve
```

## 访问地址

启动成功后，浏览器会自动打开：
- 本地地址: http://localhost:8080
- 主页面: http://localhost:8080/ibook

## 首次测试检查清单

### ✅ 基础检查

- [ ] 页面能正常加载，无报错
- [ ] 三栏布局正常显示
- [ ] 左侧树结构显示
- [ ] 中间三级列表区域显示
- [ ] 右侧商品列表区域显示

### ✅ 接口测试

打开浏览器开发者工具（F12）→ Network 面板

- [ ] `getiBook` 接口请求成功
- [ ] `getLinshiAll` 接口请求成功（如果需要）
- [ ] 接口返回数据格式正确

### ✅ 功能测试

1. **树结构**
   - [ ] 一级分类显示
   - [ ] 点击一级分类，加载三级列表
   - [ ] 选中状态高亮显示

2. **三级列表**
   - [ ] 显示三级分类列表
   - [ ] 搜索框可以输入
   - [ ] 点击三级分类，加载商品列表

3. **商品列表**
   - [ ] 显示商品卡片
   - [ ] 商品图片显示（如果有）
   - [ ] 操作按钮显示
   - [ ] 搜索框可以输入

## 常见问题排查

### 问题1: npm install 失败

**解决**:
```bash
# 清除缓存
npm cache clean --force

# 使用国内镜像
npm install --registry=https://registry.npmmirror.com
```

### 问题2: 端口被占用

**解决**: 修改 `vue.config.js` 中的 `port` 配置

### 问题3: 接口请求失败

**检查**:
1. 服务器地址是否正确（`src/api/config.js`）
2. 网络连接是否正常
3. 服务器是否支持跨域（CORS）

### 问题4: Element Plus 样式不显示

**解决**: 确认 `main.js` 中已导入样式
```javascript
import 'element-plus/dist/index.css'
```

## 测试数据准备

如果需要测试，可以手动设置分销商信息：

```javascript
// 在浏览器控制台执行
localStorage.setItem('disInfo', JSON.stringify({
  nxDistributerId: 1,
  nxDistributerName: '测试分销商'
}))
```

然后刷新页面。

## 下一步

测试通过后，可以开始：
1. 完善功能页面（添加商品、编辑商品等）
2. 实现弹窗组件（别名、订货单位）
3. 优化 UI 和交互体验
4. 添加错误处理和加载状态

