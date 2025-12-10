// ibook 相关 API
import request from './request'

/**
 * 获取 ibook 封皮列表（一级分类）
 */
export const getiBook = () => {
  return request({
    url: 'nxgoods/getiBookCover',
    method: 'GET'
  })
}

/**
 * 获取三级分类列表
 * @param {String|Number} fatherId - 父级ID（二级分类ID）
 */
export const getSubNameByFatherId = (fatherId) => {
  return request({
    url: `nxgoods/getGoodsSubNamesByFatherId/${fatherId}`,
    method: 'GET'
  })
}

/**
 * 获取商品列表（四级）
 * @param {Object} data - { fatherId, limit, page, disId }
 */
export const disGetIbookGoods = (data) => {
  return request({
    url: 'nxdistributergoods/disGetIbookGoods',
    method: 'POST',
    data: {
      fatherId: data.fatherId,
      limit: data.limit,
      page: data.page,
      disId: data.disId
    }
  })
}

/**
 * 搜索三级商品（全局搜索）
 * @param {Object} data - { searchStr, type }
 */
export const queryAllGoodsWithNxDisByQuickSearch = (data) => {
  return request({
    url: 'nxgoods/queryAllGoodsWithNxDisByQuickSearch',
    method: 'POST',
    data: {
      searchStr: data.searchStr,
      type: data.type
    }
  })
}

/**
 * 搜索四级商品（分类内搜索）
 * @param {Object} data - { searchStr, fatherId, disId }
 */
export const queryCategoryGoodsWithNxDisByQuickSearch = (data) => {
  return request({
    url: 'nxgoods/queryCategoryGoodsWithNxDisByQuickSearch',
    method: 'POST',
    data: {
      searchStr: data.searchStr,
      fatherId: data.fatherId,
      disId: data.disId
    }
  })
}

/**
 * 下载商品到分销商
 * @param {Object} data - 商品数据
 */
export const downDisGoods = (data) => {
  return request({
    url: 'nxdistributergoods/postDgnGoods',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 取消下载商品
 * @param {Object} data - { disId, disGoodsId, disGoodsFatherId }
 */
export const cancleDownDisGoods = (data) => {
  return request({
    url: 'nxdistributergoods/canclePostDgnGoods',
    method: 'POST',
    data: {
      disId: data.disId,
      disGoodsId: data.disGoodsId,
      disGoodsFatherId: data.disGoodsFatherId
    }
  })
}

/**
 * 保存别名
 * @param {Object} data - { nxAlsGoodsId, nxAliasName }
 */
export const saveAlias = (data) => {
  return request({
    url: 'nxalias/saveAlias',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 更新别名
 * @param {Object} data - { nxAliasId, nxAliasName }
 */
export const updateAlias = (data) => {
  return request({
    url: 'nxalias/updateAlias',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 删除别名
 * @param {String|Number} aliasId
 */
export const deleteAlias = (aliasId) => {
  return request({
    url: `nxalias/deleteAlias/${aliasId}`,
    method: 'GET'
  })
}

/**
 * 保存订货单位
 * @param {Object} data - { nxStandardName, nxSGoodsId }
 */
export const saveStandard = (data) => {
  return request({
    url: 'nxstandard/saveNxStandard',
    method: 'POST',
    data: data
  })
}

/**
 * 更新订货单位
 * @param {Object} data - 订货单位对象
 */
export const updateStandard = (data) => {
  return request({
    url: 'nxstandard/updateStandard',
    method: 'POST',
    data: data
  })
}

/**
 * 删除订货单位
 * @param {String|Number} standardId
 */
export const deleteStandard = (standardId) => {
  return request({
    url: `nxstandard/deleteStandard/${standardId}`,
    method: 'GET'
  })
}

/**
 * 更新三级分类名称
 * @param {Object} data - 分类对象
 */
export const updateFatherName = (data) => {
  return request({
    url: 'nxgoods/updateFatherName',
    method: 'POST',
    data: data
  })
}

/**
 * 上传商品缩略图
 * @param {File|Blob} file - 图片文件
 * @param {String} goodsName - 商品名称
 * @param {String|Number} goodsId - 商品ID
 */
export const updateFather = (file, goodsName, goodsId) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('goodsName', goodsName)
  formData.append('id', goodsId)

  return request({
    url: 'nxgoods/updateFather',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 上传商品大图
 * @param {File|Blob} file - 图片文件
 * @param {String} goodsName - 商品名称
 * @param {String|Number} goodsId - 商品ID
 */
export const updateFatherBig = (file, goodsName, goodsId) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('goodsName', goodsName)
  formData.append('id', goodsId)

  return request({
    url: 'nxgoods/updateFatherBig',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 删除三级分类
 * @param {String|Number} fatherId
 */
export const delteNxFather = (fatherId) => {
  return request({
    url: `nxgoods/delteNxFather/${fatherId}`,
    method: 'GET'
  })
}

/**
 * 移动商品
 * @param {Object} data - { moveId, toFatherId }
 */
export const moveGoods = (data) => {
  return request({
    url: 'nxdistributergoods/moveGoods',
    method: 'POST',
    data: {
      moveId: data.moveId,
      toFatherId: data.toFatherId
    }
  })
}

/**
 * 移动到其他父分类（父移）
 * @param {Object} data - { changeId, toGrandId, sort }
 */
export const exchangeNxGoodsToGrandId = (data) => {
  return request({
    url: 'nxdistributergoods/exchangeNxGoodsToGrandId',
    method: 'POST',
    data: {
      changeId: data.changeId,
      toGrandId: data.toGrandId,
      sort: data.sort
    }
  })
}

/**
 * 移动到其他商品分类（品移）
 * @param {Object} data - { changeId, toFatherId }
 */
export const exchangeNxGoodsFatherId = (data) => {
  return request({
    url: 'nxdistributergoods/exchangeNxGoodsFatherId',
    method: 'POST',
    data: {
      changeId: data.changeId,
      toFatherId: data.toFatherId
    }
  })
}

/**
 * 添加三级分类（使用 saveNxGoodsWithFather）
 * @param {Object} data - 三级分类数据
 */
export const saveNxGoodsWithFather = (data) => {
  return request({
    url: 'nxgoods/saveNxGoodsWithFather',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 找替代（替换商品）
 * @param {Object} data - { deleteId, toGoodsId }
 */
export const exchangeNewGoods = (data) => {
  return request({
    url: 'nxdistributergoods/exchangeNewGoods',
    method: 'POST',
    data: {
      deleteId: data.deleteId,
      toGoodsId: data.toGoodsId
    }
  })
}

/**
 * 获取商品详细信息
 * @param {String|Number} goodsId - 商品ID
 */
export const getNxGoodsInfo = (goodsId) => {
  return request({
    url: `nxgoods/getNxGoodsInfo/${goodsId}`,
    method: 'GET'
  })
}

/**
 * 编辑商品
 * @param {Object} data - 商品数据对象
 */
export const editNxGoods = (data) => {
  return request({
    url: 'nxgoods/editNxGoods',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 删除商品（带父级）
 * @param {String|Number} goodsId - 商品ID
 */
export const deleteGoodsWithFather = (goodsId) => {
  return request({
    url: `nxgoods/deleteGoodsWithFather/${goodsId}`,
    method: 'GET'
  })
}

/**
 * 保存商品（四级商品）
 * @param {Object} data - 商品数据对象
 */
export const saveNxGoods = (data) => {
  return request({
    url: 'nxgoods/saveNxGoods',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 更新三级分类排序
 * @param {Array} data - 三级分类数组，每个元素包含 nxGoodsId 和 nxGoodsSort
 */
export const updateNxFatherGoodsSort = (data) => {
  return request({
    url: 'nxdistributerfathergoods/updateNxFatherGoodsSort',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

