# API 接口总结

## ✅ 已实现的接口

### 分销商相关 (distributer.js)
1. ✅ `getLinshiAll` - 获取所有分销商列表（临时）
   - 路径: `nxdistributergoods/getLinshiAll`
   - 方法: GET
   - 返回: `{ nxArr: [], gbArr: [] }`

2. ✅ `getDisLinshiGoods` - 获取分销商临时商品列表
   - 路径: `nxdistributergoods/getDisLinshiGoods/{disId}`
   - 方法: GET

3. ✅ `exchangeDisGoods` - 替换临时商品
   - 路径: `nxdistributergoods/exchangeDisGoods`
   - 方法: POST
   - 参数: `{ nxGoodsId, lsGoodsId, disId }`

### Ibook 相关 (ibook.js)
1. ✅ `getiBook` - 获取 ibook 封皮列表（一级分类）
2. ✅ `getSubNameByFatherId` - 获取三级分类列表
3. ✅ `disGetIbookGoods` - 获取商品列表（四级）
4. ✅ `queryAllGoodsWithNxDisByQuickSearch` - 搜索三级商品
5. ✅ `queryCategoryGoodsWithNxDisByQuickSearch` - 搜索四级商品
6. ✅ `downDisGoods` - 下载商品到分销商
7. ✅ `cancleDownDisGoods` - 取消下载商品
8. ✅ `saveAlias` / `updateAlias` / `deleteAlias` - 别名管理
9. ✅ `saveStandard` / `updateStandard` / `deleteStandard` - 订货单位管理
10. ✅ `updateFatherName` - 更新三级分类名称
11. ✅ `delteNxFather` - 删除三级分类
12. ✅ `moveGoods` - 移动商品
13. ✅ `exchangeNxGoodsToGrandId` - 父移
14. ✅ `exchangeNxGoodsFatherId` - 品移
15. ✅ `exchangeNewGoods` - 找替代

## 📝 可能需要添加的接口

根据功能需求，以下接口可能需要添加到 ibook.js：

### 商品管理
1. `getNxGoodsInfo` - 获取商品详情
   - 路径: `nxgoods/getNxGoodsInfo/{id}`
   - 方法: GET

2. `editNxGoods` - 编辑商品
   - 路径: `nxgoods/editNxGoods`
   - 方法: POST

3. `saveNxGoods` - 保存商品
   - 路径: `nxgoods/saveNxGoods`
   - 方法: POST

4. `saveNxGoodsWithFather` - 保存商品（带父级）
   - 路径: `nxgoods/saveNxGoodsWithFather`
   - 方法: POST

5. `deleteGoods` - 删除商品
   - 路径: `nxgoods/deleteGoods/{id}`
   - 方法: GET

### 三级分类管理
1. `saveNxFatherNew` - 添加三级分类
   - 路径: `nxgoods/saveNxFatherNew`
   - 方法: POST
   - 参数: `{ fatherId, goodsName }`

### 图片上传相关（需要特殊处理 FormData）
1. `updateFather` - 更新分类图片
2. `updateFatherNx` - 更新分销商分类图片
3. `updateFatherBig` - 更新大图
4. `updateFatherBigNx` - 更新分销商大图

这些接口使用 `wx.uploadFile`，在 Vue 中需要使用 `FormData` 和 `multipart/form-data`。

## 🔧 接口使用说明

所有接口都已转换为 Vue/axios 格式，统一使用 `request` 封装，返回格式为：
```javascript
{
  result: {
    code: 0,
    data: {},
    msg: ''
  }
}
```

## 📌 注意事项

1. **图片上传接口**：需要使用 FormData，需要单独处理
2. **接口路径**：所有路径都是相对于 `baseURL` 的
3. **错误处理**：统一在 `request.js` 的拦截器中处理
4. **数据格式**：POST 请求默认使用 `application/x-www-form-urlencoded`

