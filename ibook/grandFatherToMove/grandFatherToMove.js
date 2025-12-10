
var app = getApp();

import {
  
  getiBookFatherGoodsAndInitPage,

} from '../../../../lib/apiDistributer'


import {
  exchangeNxGoodsToGrandId
} from '../../../../lib/apiibook'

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
    var exchangeGoods = wx.getStorageSync('exchangeGoods');
    if(exchangeGoods){
      this.setData({
        exchangeGoods: exchangeGoods,
      })
    }
    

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

  choiceGrand(e){
    console.log(e)
    var data = {
      changeId: this.data.exchangeGoods.nxGoodsId,
      toGrandId: this.data.fatherId,
      sort: e.currentTarget.dataset.sort,
     
    }

    exchangeNxGoodsToGrandId(data).then(res =>{
      if(res.result.code == 0){

      console.log("res")
        var pages = getCurrentPages();
        var prevPage = pages[pages.length - 2]; //上一个页面
        //直接调用上一个页面的setData()方法，把数据存到上一个页面中去
        prevPage.setData({
          update: true
        })
        var prevPagePre = pages[pages.length - 3]; //上一个页面
        //直接调用上一个页面的setData()方法，把数据存到上一个页面中去
        prevPagePre.setData({
          update: true
        })


      
      }
    })

  },
  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  }


  




})