// pages/goodsDetail/goodsDetail.js

var app = getApp();

import {
  getiBook
} from '../../../../lib/apiibook'

const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'
var load = require('../../../../lib/load.js');


Page({

  /**
   * 页面的初始数据
   */
  data: {
    openGreatGrandIndex: -1,
    openGrandIndex: -1,
    openFatherIndex: -1
   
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
      url: apiUrl.server,
      
    })

      var disInfo = wx.getStorageSync('disInfo');
      if(disInfo){
        this.setData({
          disInfo: disInfo,
          disId: disInfo.nxDistributerId,
        })
      }
      var exchangeGoods = wx.getStorageSync('exchangeGoods');
      if(exchangeGoods){
        this.setData({
          exchangeGoods: exchangeGoods,
        })
      }

    this._initData();
  },

  _initData(){
    getiBook().then(res =>{
       if(res.result.code == 0){
         this.setData({
           fatherArr: res.result.data,
         })
       }else{
         wx.showToast({
           title: res.result.msg,
         })
       }
     })
  },


  openGreatGrand(e) {
    console.log("333",e)
    var index = e.currentTarget.dataset.index;
    this.setData({
      openGreatGrandIndex: index,
    })
  },


  toGrand(e) {

    if(this.data.type == 'moveToNewGrand'){
      console.log(("ddd"))
      var index = e.currentTarget.dataset.index;
      wx.navigateTo({
        url: '../grandFatherToMove/grandFatherToMove?grandId=' + e.currentTarget.dataset.id + '&type=' + this.data.type + '&changeId=' + this.data.changeId,
      })
  
    }else{
      var index = e.currentTarget.dataset.index;
      wx.navigateTo({
        url: '../grandFather/grandFather?grandId=' + e.currentTarget.dataset.id + '&type=' + this.data.type + '&changeId=' + this.data.changeId,
      })
  
    }
   
   

  },


  
  changeFatherId(e){
    var name = e.currentTarget.dataset.name;
    var id = e.currentTarget.dataset.id;
    var pages = getCurrentPages();
    var prevPage = pages[pages.length - 2]; //上一个页面
    //直接调用上一个页面的setData()方法，把数据存到上一个页面中去
    console.log("thieeee");
    console.log(id + name)
    prevPage.setData({
      grandName: name,
      fatherId: id,
    })
    wx.navigateBack({
      delta: 1,
    })
  },


  toGoodsList(e){
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '../ibookGoodsExchange/ibookGoodsExchange?fatherId=' + id + '&changeId='
      + this.data.changeId + '&disId=' + this.data.disId,
    })
  },

  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  }


  




})