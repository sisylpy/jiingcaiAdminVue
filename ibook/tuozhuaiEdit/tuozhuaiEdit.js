


let self;
const app = getApp()
const globalData = getApp().globalData;
var load = require('../../../../lib/load.js');

import {
  getiBookFatherGoodsAndInitPage,

  // getFatherGoods,
  updateNxGoodsSort,
  
} from '../../../../lib/apiDistributer'

Page({
  /**
   * 页面的初始数据subPackage/pages/ibook/linshiGoodsDis/linshiGoodsDis
   */
  data: {
    // data: [12345,54321,98765,56789,12345,54321],
    movableViewInfo: {
      y: 0,
      showClass: 'none',
      shelfGoods: {},
     
    },

    pageInfo: {
      rowHeight: 47,
      scrollHeight: 90,
      startIndex: null,
      scrollY: true,
      readyPlaceIndex: null,
      startY: 0,
      selectedIndex: null,
    },
    isChanged: false,
    
    hide: false,
    scrollTop: 0
  },

  /**
  * 生命周期函数--监听页面加载
  */
  onLoad: function (options) {
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,     
      statusBarHeight: globalData.statusBarHeight  * globalData.rpxR,
      fatherId: options.fatherId,
     
    })

  
    this._getInitData();
  },

  _getInitData(){
   load.showLoading("获取商品中")

   getiBookFatherGoodsAndInitPage(this.data.fatherId)
    .then(res =>{
      if(res.result.code == 0){
        load.hideLoading();
        this.setData({
          shelfGoodsList: res.result.data.fatherList,
        }) 
      }else{
        load.hideLoading();
      }
    })  
   
   
  },
 

  writeSort(e){
    var index = e.currentTarget.dataset.index;
    var data = "shelfGoodsList[" + index+"].nxGoodsSort";
    this.setData({
      [data]: e.detail.value,
    })
   
  },

  updateSort(){
  

    this.setData({
      shelfGoodsList: this.data.shelfGoodsList.sort((a, b) => a.nxGoodsSort - b.nxGoodsSort)
    })

    var array = this.data.shelfGoodsList;
    if(array.length > 0){
      for(var i =0; i < array.length; i++){
        var data = "shelfGoodsList[" + i +"].nxGoodsSort";
        this.setData({
          [data]: i + 1
        })
      }
    }
  },
  

  saveChange(e){
      var arr = this.data.shelfGoodsList;
      // var temp = [];
      // for(var i = 0; i < arr.length; i++){
      //   var item = arr[i];
      //   item.nxGoodsSort = i + 1;
      //   temp.push(item);
      // }
      load.showLoading("保存修改商品");
      // console.log(temp);
      updateNxGoodsSort(arr)
      .then(res =>{
        if(res.result.code == 0){
          load.hideLoading();
          var pages = getCurrentPages();
          var prevPage = pages[pages.length - 2]; //上一个页面
          //直接调用上一个页面的setData()方法，把数据存到上一个页面中去
          prevPage.setData({
            update: true
          })
          wx.navigateBack({
            delta: 1,
          })
        }else {
          load.hideLoading();
        }
      })
    
  },


  onPageScroll: function (e) {
    var _this = this;
    if (e.scrollTop <= 0) {
      e.scrollTop = 0;
    } else if (e.scrollTop > wx.getSystemInfoSync().windowHeight) {
      e.scrollTop = wx.getSystemInfoSync().windowHeight;
    }

    if (e.scrollTop > this.data.scrollTop || e.scrollTop == wx.getSystemInfoSync().windowHeight) {
      this.setData({
        hide: true
      })
    } else {
      this.setData({
        hide: false
      })
    }
    setTimeout(function () {
      _this.setData({
        scrollTop: e.scrollTop
      })
    }, 0)
  },

  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  },




})

