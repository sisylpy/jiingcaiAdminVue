
var app = getApp();

import {
  // getIbookFathers
  getiBookFatherGoodsAndInitPage
} from '../../../../lib/apiDistributer'

const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'
var load = require('../../../../lib/load.js');


Page({

  /**
   * 页面的初始数据
   */
  data: {
 
   
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      statusBarHeight: globalData.statusBarHeight  * globalData.rpxR,
      changeId: options.changeId,
      type: options.type,

      fatherId: options.grandId,
      url: apiUrl.server,
      
    })

    

    this._initData();
  },

  _initData(){
    getiBookFatherGoodsAndInitPage(this.data.fatherId).then(res =>{
       if(res.result.code == 0){
         this.setData({
           fatherArr: res.result.data.fatherList,
         })
       }else{
         wx.showToast({
           title: res.result.msg,
         })
       }
     })
  },


  toGoodsList(e){
    var id = e.currentTarget.dataset.id;

    if(this.data.type == 'replace'){
    
      wx.navigateTo({
        url: '../ibookGoodsExchange/ibookGoodsExchange?fatherId=' + id + '&changeId='
        + this.data.changeId + '&disId=' + this.data.disId,
      }) 
    }
    
    else{
    wx.navigateTo({
      url: '../ibookGoodsMove/ibookGoodsMove?fatherId=' + id + '&changeId='
      + this.data.changeId + '&disId=' + this.data.disId,
    })
    }
    
  },

  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  }


  




})