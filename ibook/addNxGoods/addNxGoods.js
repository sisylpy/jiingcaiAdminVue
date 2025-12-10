var app = getApp();

import {
  saveNxGoods,
  saveNxGoodsWithFather,
  editNxGoods,
  getNxGoodsInfo,
  deleteGoodsWithFather
} from '../../../../lib/apiibook'

const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'
var load = require('../../../../lib/load.js');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    showAdd: false,
    showEdit: false,
    standardArr: [],
    hide: false,
    scrollTop: 0,
    focusStandard: false,
    canSave: false,
    standard: "",
    name: "",
    isHidden: 0,
    quantityDays: "30",
    cartonUnit: "箱",
    itemsPerCarton: "",


  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {

    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      statusBarHeight: globalData.statusBarHeight * globalData.rpxR,
      url: apiUrl.server,
      greatGrandId: options.greatGrandId,
      grandId: options.grandId,
      fatherId: options.nxFatherId,
      fatherName: options.fatherName,
      grandName: options.grandName,
      editGoods: options.editGoods,
      nxGooodsId: options.nxGooodsId,
      name: options.name,
      oldestSon: options.oldestSon,
      sort: options.sort,
      color: options.color,
      size: options.size

    })

    var value = wx.getStorageSync('userInfo');
    if (value) {
      this.setData({
        userInfo: value
      })
    }
    console.log(this.data.editGoods)

    if (this.data.editGoods) {
      this._getGoodsInfo();

    }
  },

  _getGoodsInfo() {
    console.log("getgoodinsosfoo");
    getNxGoodsInfo(this.data.nxGooodsId).then(res => {
      if (res) {
        console.log(res);
        this.setData({
          goods: res.result.data,
        })
      }
    })


  },
  focusStandard() {
    this.setData({
      focusStandard: true

    })
  },
  getGoodsContent(e) {
    console.log(e);
    if (this.data.editGoods == 'yes') {
      if (e.currentTarget.dataset.type == 0) {
        var brand = "goods.nxGoodsBrand";
        this.setData({
          [brand]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 1) {
        var place = "goods.nxGoodsPlace";
        this.setData({
          [place]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 2) {
        var detail = "goods.nxGoodsDetail";
        this.setData({
          [detail]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 3) {
        var name = "goods.nxGoodsName";
        this.setData({
          [name]: e.detail.value,
        })
      }
      if (e.currentTarget.dataset.type == 4) {
        var stand = "goods.nxGoodsStandardname";
        this.setData({
          [stand]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 5) {
        var standWeight = "goods.nxGoodsStandardWeight";
        this.setData({
          [standWeight]: e.detail.value
        })
      }

      if (e.currentTarget.dataset.type == 12) {
        var standWeight = "goods.nxGoodsSonsSort";
        this.setData({
          [standWeight]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 13) {
        var standWeight = "goods.nxGoodsQuantityDays";
        this.setData({
          [standWeight]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 14) {
        var cartonUnit = "goods.nxGoodsCartonUnit";
        this.setData({
          [cartonUnit]: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 15) {
        var itemsPerCarton = "goods.nxGoodsItemsPerCarton";
        this.setData({
          [itemsPerCarton]: e.detail.value
        })
      }
    } else {

      if (e.currentTarget.dataset.type == 0) {
        this.setData({
          brand: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 1) {
        this.setData({
          place: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 2) {
        this.setData({
          detail: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 3) {
        this.setData({
          name: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 4) {
        this.setData({
          standard: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 5) {
        this.setData({
          standardWeight: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 13) {
        this.setData({
          quantityDays: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 14) {
        this.setData({
          cartonUnit: e.detail.value
        })
      }
      if (e.currentTarget.dataset.type == 15) {
        this.setData({
          itemsPerCarton: e.detail.value
        })
      }
      if (this.data.name !== "" && this.data.standard !== "" && this.data.quantityDays !== "") {
        this.setData({
          canSave: true
        })
      } else {
        this.setData({
          canSave: false
        })
      }
    }
  },

  getStanardName(e) {
    if (this.data.editGoods == 'yes') {
      var standard = "goods.nxGoodsStandardname";
      this.setData({
        [standard]: e.detail.value
      })
    } else {
      this.setData({
        standardName: e.detail.value
      })
    }
  },

  changeHidden(e) {
    console.log(e);
    if (this.data.editGoods == 'yes') {
      var standard = "goods.nxGoodsIsHidden";
      var check = this.data.goods.nxGoodsIsHidden;
      if (check) {
        this.setData({
          [standard]: 0
        })
      } else {
        this.setData({
          [standard]: 1
        })
      }

    } else {
      if (this.data.isHidden == 0) {
        this.setData({
          isHidden: 1
        })
        console.log("thisisiis", this.data.isHidden)

      } else {
        this.setData({
          isHidden: 0
        })
      }

    }

  },


  /**
   * 保存商品
   */
  saveNxGoods() {

    var data = {};
    if (this.data.oldestSon == 0) {
      data = {
        nxGoodsFatherId: this.data.fatherId,
        nxGoodsName: this.data.name,
        nxGoodsStandardname: this.data.standard,
        nxGoodsBrand: this.data.brand,
        nxGoodsPlace: this.data.place,
        nxGoodsDetail: this.data.detail,
        nxGoodsStandardWeight: this.data.standardWeight,
        nxGoodsGrandId: this.data.grandId,
        nxGoodsIsOldestSon: this.data.oldestSon,
        nxGoodsSort: this.data.sort,
        nxGoodsSonsSort: this.data.size,
        nxGoodsIsHidden: 0,
        nxGoodsGreatGrandId: this.data.greatGrandId,
        nxGoodsQuantityDays: this.data.quantityDays,
        nxGoodsCartonUnit: this.data.cartonUnit,
        nxGoodsItemsPerCarton: this.data.itemsPerCarton,

      }
      console.log(data);
      saveNxGoods(data).then(res => {
        if (res.result.code == 0) {
          console.log(res)
          if (res.result.data.haveSame > 0) {
            this.setData({
              haveSame: res.result.data.haveSame,
              showTishi: true,
              showArr: res.result.data.arr,
            })
          } else {
            var pages = getCurrentPages();
            var prevPage = pages[pages.length - 2];
            prevPage.setData({
              update: true
            })
            wx.navigateBack({
              delta: 1
            })
          }

        } else {
          wx.showToast({
            title: res.result.msg,
            icon: 'none'
          })
        }
      })

    } else if (this.data.oldestSon == 1) {
      data = {
        nxGoodsName: this.data.name,
        nxGoodsStandardname: this.data.standard,
        nxGoodsBrand: this.data.brand,
        nxGoodsPlace: this.data.place,
        nxGoodsDetail: this.data.detail,
        nxGoodsStandardWeight: this.data.standardWeight,
        nxGoodsGrandId: this.data.grandId,
        nxGoodsIsOldestSon: this.data.oldestSon,
        nxGoodsSonsSort: this.data.size,
        nxGoodsSort: this.data.sort,
        nxGoodsGreatGrandId: this.data.greatGrandId,
        nxGoodsIsHidden: 0,
        nxGoodsQuantityDays: this.data.quantityDays,
        nxGoodsCartonUnit: this.data.cartonUnit,
        nxGoodsItemsPerCarton: this.data.itemsPerCarton,
      }
      saveNxGoodsWithFather(data).then(res => {
        if (res.result.code > -1) {
          console.log(res.result.data)
          if (res.result.data.haveSame > 0) {
            this.setData({
              haveSame: res.result.data.haveSame,
              showTishi: true,
              showArr: res.result.data.arr,
            })
          } else {

            var goods = res.result.data.arr;
            var id = goods.nxGoodsFatherId;
            var fatherName = goods.grandGoods.nxGoodsName;
            var color = this.data.color;
            var sort = this.data.sort;
            var grandId = goods.nxGoodsGrandId;
            var img = goods.nxGoodsFile;

           

            var disInfo = wx.getStorageSync('disInfo');
            if(disInfo){
             
              wx.redirectTo({
              url: '../ibookGoods/ibookGoods?fatherId=' + id + '&fatherName=' + fatherName + '&img=' + img + '&color=' + color + '&sort=' + sort +
                '&grandId=' + grandId + '&greatGrandId=' + this.data.greatGrandId + '&grandName=' + this.data.grandName,
            })
            
            }else{
             
              wx.redirectTo({
                url: '../ibookGoodsGb/ibookGoodsGb?fatherId=' + id + '&fatherName=' + fatherName + '&img=' + img + '&color=' + color + '&sort=' + sort +
                  '&grandId=' + grandId + '&greatGrandId=' + this.data.greatGrandId + '&grandName=' + this.data.grandName,
              })
            }
           

          }

        } else {
          wx.showToast({
            title: res.result.msg,
            icon: 'none'
          })
        }
      })

    }
  },


  openGoods(e) {
    var goods = e.currentTarget.dataset.item;

    var grandId = goods.nxGoodsFatherId;

    var fatherName = goods.nxGoodsName;
    var color = this.data.color;
    var sort = goods.nxGoodsSort;
    var id = goods.nxGoodsId;
    var img = goods.nxGoodsFile;
    wx.redirectTo({
      url: '../ibookGoods/ibookGoods?fatherId=' + id + '&fatherName=' + fatherName + '&img=' + img + '&color=' + color + '&sort=' + sort +
        '&grandId=' + grandId,
    })

  },

  /**
   * 修改商品
   */
  editNxGoods() {
    var goods = this.data.goods;
    editNxGoods(goods).then(res => {
      if (res.result.code == 0) {
        var pages = getCurrentPages();
        var prevPage = pages[pages.length - 3];
        prevPage.setData({
          update: true
        })
        wx.navigateBack({
          delta: 1,
        })
      } else {
        wx.showToast({
          title: res.result.msg,
          icon: "none"
        })
      }
    })
  },

  deleteGoodsWithFather() {

    deleteGoodsWithFather(this.data.goods.nxGoodsId).then(res => {
      if (res.result.code == 0) {
        wx.showToast({
          title: '删除成功',
          icon: 'none',
        })

        wx.navigateBack({
          delta: 1,
        })
      } else {
        wx.showToast({
          title: res.result.msg,
          icon: 'none'
        })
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


  toFather() {
    wx.navigateTo({
      url: '../goodsFather/goodsFather',
    })
  },


  hideMask() {
    this.setData({
      showTishi: false
    })
  },

  radioChange(e) {
    console.log(e);
    var check = this.data.goods.nxGoodsIsOldestSon;
    if (check) {
      var data = "goods.nxGoodsIsOldestSon";
      this.setData({
        [data]: 0
      })
    } else {
      this.setData({
        [data]: 1
      })
    }
  },


  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  }



})