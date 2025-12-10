// pages/goodsDetail/goodsDetail.js

var app = getApp();

import {
  getIbookFathers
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
      url: apiUrl.server,
      
    })
    this._initData();
  },

  _initData(){
    getIbookFathers().then(res =>{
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
    var index = e.currentTarget.dataset.index;
    this.setData({
      openGreatGrandIndex: index,
    })
  },


  openGrand(e) {
    var index = e.currentTarget.dataset.index;
    this.setData({
      openGrandIndex: index,
    })
  },
  
  changeFatherId(e){
    var name = e.currentTarget.dataset.name;
    var id = e.currentTarget.dataset.id;
    var pages = getCurrentPages();
    var prevPage = pages[pages.length - 2]; //上一个页面
    //直接调用上一个页面的setData()方法，把数据存到上一个页面中去
    prevPage.setData({
      fatherName: name,
      fatherId: id,
    })
    wx.navigateBack({
      delta: 1,
    })
  },



  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  }


  




})