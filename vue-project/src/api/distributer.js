// 分销商相关 API
import request from './request'

/**
 * 获取所有分销商列表（临时）
 * 返回: { nxArr: [], gbArr: [] }
 */
export const getLinshiAll = () => {
  return request({
    url: 'nxdistributer/adminGetNxDisAndGbDisAll',
    method: 'GET'
  })
}

/**
 * 获取分销商临时商品列表
 * @param {String|Number} disId - 分销商ID
 * @param {Number} status - 0=未处理, 1=推荐, 2=申请添加；不传默认0
 */
export const getDisLinshiGoods = (disId, status = 0) => {
  return request({
    url: `nxdistributergoods/getDisLinshiGoods/${disId}`,
    method: 'GET',
    params: status !== undefined ? { status } : {}
  })
}

/**
 * 替换临时商品
 * @param {Object} data - { nxGoodsId (值为nxDistributerGoodsId), lsGoodsId, disId }
 */
export const exchangeDisGoods = (data) => {
  return request({
    url: 'nxdistributergoods/exchangeDisGoods',
    method: 'POST',
    data: {
      nxGoodsId: data.nxGoodsId, // 注意：这里传入的值应该是 nxDistributerGoodsId
      lsGoodsId: data.lsGoodsId,
      disId: data.disId
    }
  })
}

/**
 * 获取父级分类列表（用于父移）
 * @param {String|Number} grandId - 二级分类ID
 */
export const getiBookFatherGoodsAndInitPage = (grandId) => {
  return request({
    url: `nxgoods/getiBookFatherGoodsAndInitPage/${grandId}`,
    method: 'GET'
  })
}

/**
 * 删除临时商品
 * @param {String|Number} goodsId - 临时商品ID
 */
export const delNxDisGoods = (goodsId) => {
  return request({
    url: `nxdistributergoods/delNxDisGoods/${goodsId}`,
    method: 'GET'
  })
}

/**
 * 保存临时商品
 * @param {Object} data - 临时商品数据对象
 */
export const saveNxDisLinshiGoods = (data) => {
  return request({
    url: 'nxdistributergoods/saveNxDisLinshiGoods',
    method: 'POST',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
}

/**
 * 隐藏临时商品
 * @param {String|Number} goodsId - 临时商品ID (nxDistributerGoodsId)
 */
export const setLinshiGoodsHidden = (goodsId) => {
  return request({
    url: `nxdistributergoods/setLinshiGoodsHidden/${goodsId}`,
    method: 'GET'
  })
}

/**
 * 为临时商品添加推荐商品
 * @param {Number} lsGoodsId - 临时商品ID (nx_distributer_goods_id)
 * @param {Number|String} nxGoodsId - 推荐的 nxGoodsId
 */
export const addRecommendGoods = (lsGoodsId, nxGoodsId) => {
  return request({
    url: 'nxdistributergoodslinshi/addRecommendGoods',
    method: 'POST',
    data: {
      lsGoodsId,
      nxGoodsIds: String(nxGoodsId)
    }
  })
}

/**
 * 从临时商品移除推荐商品
 * @param {Number} lsGoodsId - 临时商品ID
 * @param {Number} nxGoodsId - 要移除的 nxGoodsId
 */
export const removeRecommendGoods = (lsGoodsId, nxGoodsId) => {
  return request({
    url: 'nxdistributergoodslinshi/removeRecommendGoods',
    method: 'POST',
    data: {
      lsGoodsId,
      nxGoodsId
    }
  })
}