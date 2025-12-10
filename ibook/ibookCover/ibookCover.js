
const app = getApp()
const globalData = app.globalData;
var load = require('../../../../lib/load.js');
import apiUrl from '../../../../config.js'

import { 
  getiBook, 
  queryAllGoodsWithNxDisByQuickSearch, 
 

} from '../../../../lib/apiibook.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isSearching: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      statusBarHeight: globalData.statusBarHeight  * globalData.rpxR,
      topWidth: globalData.topWidth * globalData.rpxR,
      url: apiUrl.server,

    })

    var gbDisInfo = wx.getStorageSync('gbDisInfo');
    if(gbDisInfo){
      this.setData({
        gbDisInfo: gbDisInfo
      })
    }
    this.initPageData();
  },


  initPageData: function () {
    load.showLoading("获取产品目录")
    getiBook()
      .then(res => {
        load.hideLoading();
        if (res) {
          console.log(res);
          this.setData({
            ibooklist: res.result.data
          })

        }
      })
  },


  toCatalogue: function(e){
    console.log(e);
    var fatherId = e.currentTarget.dataset.fatherid;
    var greatGrandId = e.currentTarget.dataset.greatgrandid;
    var fatherName = e.currentTarget.dataset.fathername;
    var index = e.currentTarget.dataset.index;
    var color = e.currentTarget.dataset.color;
    wx.navigateTo({
      url: '../ibookCatalogue/ibookCatalogue?fatherId=' +fatherId + '&fatherName=' +  fatherName +'&index=' + index +'&color='+ color + '&searchStr='
       + this.data.searchStr + '&greatGrandId=' + greatGrandId,
    })
  },


  editGrand(e){
    console.log(e);
    wx.setStorageSync('grand', e.currentTarget.dataset.item);
    wx.navigateTo({
      url: '../addFatherGoodsNx/addFatherGoodsNx?level=grand&type=edit',
    })
  },

  toSearch(e){
    this.setData({
      isSearching: true,
      type: e.currentTarget.dataset.type,
    })
  },

  getSearchString(e){
    console.log(e.detail.value)
  
    if(e.detail.value.length > 0) {
      var data = {
        searchStr: e.detail.value,
        type: this.data.type
      }
      queryAllGoodsWithNxDisByQuickSearch(data).then(res =>{
        if(res.result.code == 0){
          if(res.result.data.length > 0){
            this.setData({
              searchArr: res.result.data,
            })
          }else{
            this.setData({
              searchArr: [],
            })
          }
        }
      })
    }else{
      this.setData({
        searchArr: [],
        isSearching:false
      })
    }

  },


  stopSearch() {
    this.setData({
      isSearching: false,
      searchStr: "", 
      searchArr: [],
    })
  },

  toIbook(e){
      console.log("toIbooktoIbook")
    this.stopSearch();
      wx.setStorageSync('fatherGoods', this.data.editItem);
     
      wx.setStorageSync('fatherGoods', this.data.editItem);
      var id = e.currentTarget.dataset.item.nxGoodsId;
      var name = e.currentTarget.dataset.name;
      var sort = e.currentTarget.dataset.item.nxGoodsSort;
      var grandId = e.currentTarget.dataset.grandid;
      var disInfo = wx.getStorageSync('disInfo');

      if(disInfo){
        wx.navigateTo({
          url: '../ibookGoods/ibookGoods?fatherId=' + id + '&fatherName=' + name 
          + '&sort=' + sort + '&grandId=' + grandId ,
        })
      }else{
        var gbDisInfo = wx.getStorageSync('gbDisInfo');
        if(gbDisInfo){
          wx.navigateTo({
            url: '../ibookGoodsGb/ibookGoodsGb?fatherId=' + id + '&fatherName=' + name 
            + '&sort=' + sort + '&grandId=' + grandId ,
          })
        }

      }
     
  },
  
  toLishi(){
    console.log(this.data.gbDisInfo)
    if(this.data.gbDisInfo !== "null") {
      
      wx.navigateTo({
        url: '../linshiGoodsDisGb/linshiGoodsDisGb?disId=' + this.data.gbDisInfo.gbDistributerId,
      })
    }else{
      wx.navigateTo({
        url: '../linshiGoods/linshiGoods?disId=' + this.data.nxDisInfo.nxDistributerId,
      })
    }
   
  },
  
  editGoods(e){
    this.stopSearch();
    wx.setStorageSync('fatherGoods', this.data.editItem);
    var id = e.currentTarget.dataset.item.fatherGoods.nxGoodsId;
      var name = e.currentTarget.dataset.name;
      var sort = e.currentTarget.dataset.item.nxGoodsSort;
      var grandId = e.currentTarget.dataset.item.grandGoods.nxGoodsId;
      
    wx.navigateTo({
      url: '../ibookGoods/ibookGoods?fatherId=' + id + '&fatherName=' + name 
      + '&sort=' + sort + '&grandId=' + grandId ,
    })

    
  },





 


  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  },


  changeFatherSort(e){
    wx.navigateTo({
      url: '../tuozhuai/tuozhuai?fatherId=' + e.currentTarget.dataset.id,
    })
},

  
})