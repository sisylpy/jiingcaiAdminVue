var dateUtils = require('../../../../utils/dateUtil');
import apiUrl from '../../../../config.js'

import {
  exchangeNewGoods,
  exchangeNxGoodsFatherId,
  disGetIbookGoods
} from '../../../../lib/apiibook.js'


const globalData = getApp().globalData;
var load = require('../../../../lib/load.js');

Page({


  /**
   * 页面的初始数据subPackage/pages/ibook/grandFather/grandFather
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
      upTime: dateUtils.getDateTimeString(),
      searchStr: options.searchStr,
      grandName: options.grandName,
      fatherId: options.fatherId,
      fatherName: options.fatherName,
      fatherImg: options.img,
      color: options.color,
      sort: options.sort,
      changeId: options.changeId,
      moveId: options.moveId
      
    })
  
    var exchangeGoods = wx.getStorageSync('exchangeGoods');
    if (exchangeGoods) {
      this.setData({
        exchangeGoods: exchangeGoods,
      })
    }

    var value = wx.getStorageSync('disInfo');
    if (value) {
      this.setData({
        disId: value.nxDistributerId,
      })
    }

    this._initData()
  },



  _initData() {
    var data = {
      limit: 20,
      page: 1,
      fatherId: this.data.fatherId,
      disId: this.data.disId,
    }
    load.showLoading("获取商品中")
    disGetIbookGoods(data).
    then(res => {
      console.log(res)
      if (res.result.code == 0) {
        load.hideLoading();
        this.setData({
          totalPage: res.result.page.totalPage,
          totalCount: res.result.page.totalCount,
          goodsList: res.result.page.list,
          updatePage: false,
        })

        //创建节点选择器
        var that = this;
        var query = wx.createSelectorQuery();
        //选择id
        query.select('#mjltest').boundingClientRect()
        query.exec(function (res) {
          that.setData({
            maskHeight: res[0].height * globalData.rpxR
          })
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


  choiceGoods(e){
    console.log(e)
    var data = {
      deleteId: this.data.changeId,
      toGoodsId: e.currentTarget.dataset.id,
    }

    exchangeNewGoods(data).then(res =>{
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

        wx.navigateBack({delta : 1})

      }
    })

  },

  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  }






})