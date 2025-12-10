# Vue Ibook 管理项目

## 项目结构

```
vue-project/
├── src/
│   ├── api/              # API 接口文件
│   │   ├── config.js     # API 配置
│   │   ├── request.js    # axios 封装
│   │   ├── ibook.js      # ibook 相关接口
│   │   └── distributer.js # 分销商相关接口
│   ├── stores/           # Pinia 状态管理
│   │   └── ibook.js      # ibook store
│   ├── components/       # 组件
│   │   ├── IbookTree/   # 左侧树结构组件
│   │   ├── IbookCatalogue/ # 中间三级列表组件
│   │   └── IbookGoodsList/ # 右侧商品列表组件
│   └── views/           # 页面
│       └── ibook/       # ibook 主页面
└── package.json
```

## 需要确认的接口

### 1. getLinshiAll 接口路径

在 `src/api/distributer.js` 中，`getLinshiAll` 接口的路径需要确认：

```javascript
// 当前设置为：
url: 'distributer/getLinshiAll'

// 请根据实际接口路径修改，例如可能是：
// url: 'nxdistributer/getLinshiAll'
// 或其他路径
```

**请提供 `getLinshiAll` 接口的实际路径，我会更新代码。**

## 安装依赖

```bash
npm install
# 或
yarn install
```

## 主要依赖

- Vue 3
- Vue Router
- Pinia
- Element Plus
- Axios

## 环境配置

服务器配置已在 `src/api/config.js` 中设置：

```javascript
baseURL: 'https://grainservice.club:8443/nongxinle/api/'
imageBaseURL: 'https://grainservice.club:8443/nongxinle/'
```

如需修改，可以：
1. 直接修改 `src/api/config.js` 文件
2. 或创建 `.env` 文件覆盖：

```env
VUE_APP_API_BASE_URL=https://grainservice.club:8443/nongxinle/api/
VUE_APP_IMAGE_BASE_URL=https://grainservice.club:8443/nongxinle/
```

## 运行项目

```bash
npm run serve
# 或
yarn serve
```

## 功能说明

### 三栏布局

- **左侧**：一级/二级分类树结构（默认展开一级）
- **中间**：三级分类列表，带搜索框1（支持 type=0 和 type=1 两种搜索）
- **右侧**：四级商品列表，带搜索框2，操作按钮始终显示

### 主要功能

1. 分类树导航
2. 三级分类搜索（两种类型）
3. 四级商品搜索
4. 商品下载/取消下载
5. 别名管理（添加/编辑/删除）
6. 订货单位管理（添加/编辑/删除）
7. 商品操作（详细、修图、父移、品移、找替代、替换临时）

## 待完善功能

1. 添加/编辑别名弹窗组件
2. 添加/编辑订货单位弹窗组件
3. 添加商品页面
4. 编辑商品页面
5. 修图页面
6. 移动商品页面
7. 替换临时商品页面

## 注意事项

1. 请确认所有 API 接口路径是否正确
2. 请配置正确的图片基础 URL
3. 请根据实际需求调整组件样式
4. 分页每页默认 60 条，可在 store 中修改

