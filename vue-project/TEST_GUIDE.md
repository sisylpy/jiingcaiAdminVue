# 测试指南

## 快速开始

### 1. 安装依赖

```bash
cd vue-project
npm install
# 或
yarn install
```

### 2. 启动开发服务器

```bash
npm run serve
# 或
yarn serve
```

项目将在 `http://localhost:8080` 启动

## 测试步骤

### 1. 检查基础功能

1. **页面加载**
   - 访问 `http://localhost:8080/ibook`
   - 应该能看到三栏布局页面

2. **左侧树结构**
   - 应该显示一级分类列表
   - 默认展开一级分类
   - 点击一级/二级分类，应该加载对应的三级列表

3. **中间三级列表**
   - 点击左侧分类后，应该显示三级分类列表
   - 搜索框1应该可以搜索三级商品
   - 点击三级分类，应该加载右侧商品列表

4. **右侧商品列表**
   - 应该显示商品卡片
   - 搜索框2应该可以搜索四级商品
   - 操作按钮应该始终显示

### 2. 测试接口

打开浏览器开发者工具（F12），查看 Network 面板：

1. **获取分类树**
   - 接口: `getiBook`
   - 应该返回一级分类数据

2. **获取三级列表**
   - 接口: `getSubNameByFatherId`
   - 点击左侧分类后触发

3. **获取商品列表**
   - 接口: `disGetIbookGoods`
   - 点击三级分类后触发

### 3. 测试功能

1. **搜索功能**
   - 在中间搜索框输入关键词，测试三级搜索
   - 在右侧搜索框输入关键词，测试四级搜索

2. **下载商品**
   - 点击商品右侧的下载图标
   - 应该调用 `downDisGoods` 接口

3. **操作按钮**
   - 点击"详细"按钮，应该跳转到编辑页面
   - 点击"修图"按钮，应该跳转到修图页面
   - 其他按钮功能待实现

## 常见问题

### 1. 接口请求失败

**问题**: 控制台显示 CORS 错误或网络错误

**解决**:
- 检查 `vue.config.js` 中的代理配置
- 确认服务器地址是否正确
- 检查服务器是否支持跨域请求

### 2. 图片不显示

**问题**: 商品图片显示为空白

**解决**:
- 检查 `config.js` 中的 `imageBaseURL` 配置
- 确认图片路径是否正确
- 检查服务器图片资源是否可访问

### 3. 分销商信息为空

**问题**: 顶部显示"请选择分销商"

**解决**:
- 需要先选择分销商（从 admin 页面）
- 检查 `localStorage` 中是否有 `disInfo` 或 `gbDisInfo`
- 可以手动设置：`localStorage.setItem('disInfo', JSON.stringify({nxDistributerId: 1, nxDistributerName: '测试分销商'}))`

### 4. 树结构不显示

**问题**: 左侧树结构为空

**解决**:
- 检查 `getiBook` 接口是否正常返回数据
- 查看控制台是否有错误信息
- 检查数据格式是否正确

## 调试技巧

1. **查看 Store 状态**
   ```javascript
   // 在浏览器控制台
   import { useIbookStore } from '@/stores/ibook'
   const store = useIbookStore()
   console.log(store.treeData)
   console.log(store.goodsList)
   ```

2. **查看接口响应**
   - 打开 Network 面板
   - 查看请求和响应数据
   - 检查 `result.code` 是否为 0

3. **检查组件数据**
   - 使用 Vue DevTools
   - 查看组件 props 和 data
   - 检查 computed 属性

## 下一步

完成基础测试后，可以：
1. 实现添加/编辑别名弹窗
2. 实现添加/编辑订货单位弹窗
3. 完善商品编辑页面
4. 实现图片上传功能
5. 优化性能和用户体验

