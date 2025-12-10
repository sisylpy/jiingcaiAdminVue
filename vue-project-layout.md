# Vue 项目布局设计文档

## 页面布局结构

```
┌─────────────────────────────────────────────────────────────────┐
│  顶部导航栏                                                      │
│  [返回] [分销商名称] [添加商品]                                   │
├──────────────┬──────────────────────┬───────────────────────────┤
│              │  搜索框1              │  搜索框2                   │
│  左侧树结构   │  [搜索三级商品]        │  [搜索四级商品]             │
│              │  [新增] [移动] [删除]  │  [添加商品]                 │
│              ├──────────────────────┼───────────────────────────┤
│  一级分类     │                      │                           │
│  ├ 二级分类   │   三级分类列表         │   四级商品列表              │
│  ├ 二级分类   │   (列表形式)          │   (商品卡片)               │
│              │                      │                           │
│              │   - 序号. 名称        │   - 图片、名称、品牌        │
│              │   - 点击加载右侧       │   - 规格、产地、详情        │
│              │   - 长按显示菜单       │   - 订货单位、别名          │
│              │                      │   - 下载按钮               │
│              │   [分页]              │   - 操作按钮（始终显示）   │
│              │                      │   [分页]                   │
└──────────────┴──────────────────────┴───────────────────────────┘
```

## 路由设计

```
/ibook
  ├── /ibook/index          (主页面，三栏布局)
  ├── /ibook/add-goods      (添加商品)
  ├── /ibook/edit-goods     (编辑商品)
  ├── /ibook/edit-picture   (修图)
  └── /ibook/move-goods     (移动商品)
```

## 组件结构

```
components/
  ├── IbookLayout/              (三栏布局容器)
  │   └── index.vue
  │
  ├── IbookTree/                (左侧树结构)
  │   ├── index.vue
  │   └── TreeNode.vue
  │
  ├── IbookCatalogue/           (中间三级列表)
  │   ├── index.vue
  │   ├── CatalogueItem.vue
  │   └── CatalogueSearch.vue   (搜索框1)
  │
  ├── IbookGoodsList/           (右侧商品列表)
  │   ├── index.vue
  │   ├── GoodsCard.vue
  │   ├── GoodsActions.vue      (操作按钮区)
  │   └── GoodsSearch.vue       (搜索框2)
  │
  ├── AddAliasModal/            (添加别名弹窗)
  ├── AddStandardModal/         (添加订货单位弹窗)
  └── OperationMenu/            (操作菜单)
```

## 状态管理 (Pinia)

```javascript
// stores/ibook.js
{
  // 分销商信息
  disInfo: null,
  gbDisInfo: null,
  
  // 树结构数据
  treeData: [],              // 一级二级分类树
  expandedKeys: [],          // 展开的节点key
  selectedGrandId: null,      // 选中的一级/二级ID
  selectedGrandName: null,
  
  // 三级列表
  catalogueList: [],         // 三级分类列表
  selectedFatherId: null,    // 选中的三级ID
  selectedFatherName: null,
  catalogueSearchStr: '',    // 三级搜索关键词
  
  // 四级商品列表
  goodsList: [],             // 商品列表
  currentPage: 1,            // 当前页
  totalPage: 0,              // 总页数
  limit: 60,                  // 每页数量
  goodsSearchStr: '',        // 四级搜索关键词
  goodsSearchType: 0,        // 搜索类型 0或1
  
  // 搜索状态
  isSearchingCatalogue: false,  // 是否在搜索三级
  isSearchingGoods: false,      // 是否在搜索四级
  searchResults: [],            // 搜索结果
}
```

## 数据流

1. **页面加载**
   - 获取分销商信息 (disInfo/gbDisInfo)
   - 获取一级分类列表 (getiBook)
   - 默认展开一级，加载二级分类

2. **点击一级/二级节点**
   - 加载对应的三级分类列表 (getSubNameByFatherId)
   - 更新 selectedGrandId

3. **点击三级分类**
   - 加载商品列表 (disGetIbookGoods)
   - 更新 selectedFatherId
   - 重置分页

4. **搜索三级商品**
   - 使用 queryAllGoodsWithNxDisByQuickSearch
   - type 根据搜索框类型设置

5. **搜索四级商品**
   - 使用 queryCategoryGoodsWithNxDisByQuickSearch
   - 或本地过滤商品列表

## 关键功能点

1. **三级搜索框1**
   - 搜索三级分类名称
   - 使用 queryAllGoodsWithNxDisByQuickSearch (type=0)
   - 显示搜索结果列表

2. **四级搜索框2**
   - 搜索四级商品
   - 使用 queryCategoryGoodsWithNxDisByQuickSearch
   - 或本地过滤当前商品列表

3. **操作按钮始终显示**
   - 商品卡片底部固定显示操作按钮
   - 包括：详细、修图、父移、品移、找替代、替换临时

4. **分页加载**
   - 三级列表：支持分页（如果数据量大）
   - 四级商品：每页60条，分页加载

