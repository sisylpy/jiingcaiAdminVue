# API 接口检查清单

## 已实现的接口（来自 apiibook.js）

✅ 以下接口已转换为 Vue/axios 格式：

1. `getiBook` - 获取 ibook 封皮列表
2. `getSubNameByFatherId` - 获取三级分类列表
3. `disGetIbookGoods` - 获取商品列表
4. `queryAllGoodsWithNxDisByQuickSearch` - 搜索三级商品
5. `queryCategoryGoodsWithNxDisByQuickSearch` - 搜索四级商品
6. `downDisGoods` - 下载商品
7. `cancleDownDisGoods` - 取消下载商品
8. `saveAlias` - 保存别名
9. `updateAlias` - 更新别名
10. `deleteAlias` - 删除别名
11. `saveStandard` - 保存订货单位
12. `updateStandard` - 更新订货单位
13. `deleteStandard` - 删除订货单位
14. `updateFatherName` - 更新三级分类名称
15. `delteNxFather` - 删除三级分类
16. `moveGoods` - 移动商品
17. `exchangeNxGoodsToGrandId` - 父移
18. `exchangeNxGoodsFatherId` - 品移
19. `exchangeNewGoods` - 找替代

## 需要确认的接口

### ❓ getLinshiAll

**文件位置**: `src/api/distributer.js`

**当前设置**:
```javascript
url: 'distributer/getLinshiAll'
```

**需要确认**:
- 实际接口路径是什么？
- 是否需要其他参数？

**请提供以下信息**:
1. 完整的接口路径（例如：`nxdistributer/getLinshiAll`）
2. 请求方法（GET/POST）
3. 是否需要参数

## 可能需要的其他接口

根据功能需求，以下接口可能需要实现：

1. **添加三级分类**
   - 接口名：`saveNxFatherNew`（在 apiibook.js 中已存在）
   - 需要添加到 API 文件

2. **编辑商品**
   - 接口名：`editNxGoods`（在 apiibook.js 中已存在）
   - 需要添加到 API 文件

3. **获取商品详情**
   - 接口名：`getNxGoodsInfo`（在 apiibook.js 中已存在）
   - 需要添加到 API 文件

4. **保存商品**
   - 接口名：`saveNxGoods`（在 apiibook.js 中已存在）
   - 需要添加到 API 文件

5. **上传图片相关接口**
   - `updateFather` - 更新分类图片
   - `updateFatherNx` - 更新分销商分类图片
   - `updateFatherBig` - 更新大图
   - `updateFatherBigNx` - 更新分销商大图
   - 这些接口使用 FormData 上传，需要特殊处理

## 下一步

1. **确认 getLinshiAll 接口路径** - 这是最紧急的
2. **添加缺失的接口** - 根据实际需求添加
3. **测试接口** - 确保所有接口正常工作

