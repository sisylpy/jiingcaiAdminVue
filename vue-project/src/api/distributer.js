// 分销商相关 API
import request from './request'

/**
 * 获取所有分销商列表（临时）
 * 返回: { nxArr: [], gbArr: [] }
 */
export const getLinshiAll = () => {
  return request({
    url: 'nxdistributergoods/getLinshiAll',
    method: 'GET'
  })
}

/**
 * 获取分销商临时商品列表
 * @param {String|Number} disId - 分销商ID
 */
export const getDisLinshiGoods = (disId) => {
  return request({
    url: `nxdistributergoods/getDisLinshiGoods/${disId}`,
    method: 'GET'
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

