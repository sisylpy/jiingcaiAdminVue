
const globalData = getApp().globalData;
var load = require('../../../../lib/load.js');
import {
  getDisLinshiGoods,
  exchangeDisGoods,
  delNxDisGoods
} from '../../../../lib/apiDistributer.js'


Page({

  onShow() {
   
  },

  /**
   * 页面的初始数据
   */
  data: {
    goodsId: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,     
      statusBarHeight: globalData.statusBarHeight  * globalData.rpxR,
      disId: options.disId,
      goodsId: options.goodsId
      

    })

   
    this._initData()
  },

  _initData() {
    
    load.showLoading("获取商品中")
    getDisLinshiGoods(this.data.disId).
    then(res => {
      if (res.result.code == 0) {
        load.hideLoading();
        this.setData({
          goodsList: res.result.data,
        })

      
      } else {
        load.hideLoading();
        wx.showToast({
          title: '获取商品失败',
          icon: 'none'
        })
      }
    })
  },

  toExchange(e){
    console.log(e);
    var id = e.currentTarget.dataset.id;
    var data = {
       nxGoodsId: this.data.goodsId,
       lsGoodsId: id,
       disId: this.data.disId
    }
    exchangeDisGoods(data).then(res =>{
      if(res.result.code == 0){
        wx.navigateBack({
          delete: 1
        }
        )
      }
    })
  },


  del(e){

    delNxDisGoods(e.currentTarget.dataset.id)
    .then(res =>{
      if(res.result.code == 0){
        this._initData();
      }else{
        wx.showToast({
          title: res.result.msg,
          icon: 'none'
        })
      }
    })
    
  },
  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  },








})