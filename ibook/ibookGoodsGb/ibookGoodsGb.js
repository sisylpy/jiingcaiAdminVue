var dateUtils = require('../../../../utils/dateUtil');
import apiUrl from '../../../../config.js'

const globalData = getApp().globalData;
var load = require('../../../../lib/load.js');

import {
  disGetIbookGoodsGb,
  downDisGoodsGb,
  saveAlias,
  deleteAlias,
  updateAlias,
  saveStandard,
  updateStandard,
  deleteStandard,
  cancleDownDisGoods,
  queryCategoryGoodsWithNxDisByQuickSearch
} from '../../../../lib/apiibook.js'


Page({

  onShow() {
    // if (this.data.updatePage) {
    //   this.setData({
    //     currentPage: 1,
    //   })
     
    // }
    this._initData();
  },
  /**
   * 页面的初始数据
   */
  data: {
    totalPage: 0,
    totalCount: 0,
    limit: 15,
    currentPage: 1,
    isLoading: false,
    url: apiUrl.server,
    addStandard: false,
    hide: false,
    scrollTop: 0,
    scrollViewTop: 0,
    
    isGrade: 0,
    buyingPrice: null,
    buyingPriceOne: null,
    buyingPriceTwo: null,
    buyingPriceThree: null,
    canDownLoad: false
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
      greatGrandId: options.greatGrandId,
      fatherName: options.fatherName,
      fatherImg: options.img,
      color: options.color,
      sort: options.sort,
      grandId: options.grandId,
      
    })
  
    var value = wx.getStorageSync('gbDisInfo');
    if (value) {
      this.setData({
        disId: value.gbDistributerId,
        disInfo: value,
      })
    }

    
    // this._initData()
  },



  /**
   * 点击+standard
   * @param {} e 
   */
  addAlias: function (e) {
    this.setData({
      itemAlias: "",
      editAlias: false,
      aliasName: "",
      item: e.currentTarget.dataset.item,
      index: e.currentTarget.dataset.index,
      showAddAlias: true,
      depGoodsName: e.currentTarget.dataset.item.nxGoodsName,
    })
  },

  /**
   * 规格弹窗点击确认
   * @param {*} e 
   */
  confirmAlias: function (e) {
    if (this.data.editAlias) {
      this._updateAlias(e);
    } else {
      this._saveAlias(e);
    }
    this.setData({
      aliasName: "",
      depGoodsName: "",
      itemAlias: "",
      editAlias: false,
      showAlias: false,
    })

  },


  /**
   * 添加订货单位
   */
  toAddStandard(e) {
    console.log(e)
    this.setData({
      item: e.currentTarget.dataset.item,
      showAdd: true,
      depGoodsName: e.currentTarget.dataset.nxGoodsName,
      standardName: ""
    })
  },
  editStandard(e){
    this.setData({
      item: e.currentTarget.dataset.item,
      itemStandard: e.currentTarget.dataset.standard,
      showAdd: true,
      editStandard: true,
    })
  },

  confirmAdd(e){

    if(this.data.editStandard){
     this._editStandard(e);
    }else{
      this._saveStandard(e);
    }
    
  },

  _saveStandard(e){
    var value = e.detail.standardName;
    var id = this.data.item.nxGoodsId;
    var data = {
      nxStandardName: value,
      nxSGoodsId: id,
    }
    console.log(data);
    saveStandard(data).then(res =>{
      if(res.result.code == 0){
        this._initData()
      }
    })
  },

  _editStandard(e){
 var value = e.detail.standardName;
 var standard = this.data.itemStandard;
 standard.nxStandardName = value;
   updateStandard(standard).then(res =>{
     if(res.result.code == 0){
       this._initData();
       this.setData({
         editStandard: false,
         itemStandard: "",
         showAdd: false
       })
     }
   })
  },


  toQuick(e){
    wx.navigateTo({
      url: '../linshiGoodsDisGb/linshiGoodsDisGb?goodsId=' + e.currentTarget.dataset.id + '&disId=' + this.data.disId,
    })
  },
  
  delStandard(e){

    var id =this.data.itemStandard.nxStandardId;
    deleteStandard(id).then(res =>{
      if(res.result.code == 0){
        this._initData();
        this.setData({
          editStandard: false,
          itemStandard: "",
          showAdd: false
        })
      }
    })

  },
  /**
   * 点击订货单位后，选择-“修改”
   * todo
   */
  edit(e) {
    console.log(e);
    this.setData({
      editAlias: true,
      showAddAlias: true,
      showChoice: false,
      showOperation: false,
      // itemAlias: e.currentTarget.dataset.alias,
      // indexAlias: e.currentTarget.dataset.indexalias,
      // goodsIndex: e.currentTarget.dataset.index,
    })
  },


  /**
   * 保存别名
   * @param {*} e 
   */
  _saveAlias(e) {
    var data = {
      nxAlsGoodsId: this.data.item.nxGoodsId,
      nxAliasName: e.detail.aliasName,
    }
    saveAlias(data).
    then(res => {
      if (res.result.code == 0) {
        var aliaslist = this.data.goodsList[this.data.index].nxAliasEntities;
        aliaslist.push(res.result.data);
        var up = "goodsList[" + this.data.index + "].nxAliasEntities"
        this.setData({
          [up]: aliaslist,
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
  /**
   * 修改别名
   * @param {*} e 
   */
  _updateAlias(e) {
    var data = {
      nxAliasId: this.data.itemAlias.nxAliasId,
      nxAliasName: e.detail.aliasName,
    }
    var that  = this;
    load.showLoading("更新别名")
    updateAlias(data).
    then(res => {
      if (res) {
        load.hideLoading();
        var alias = "goodsList[" + that.data.goodsIndex+"].nxAliasEntities["+that.data.indexAlias+"]";
        that.setData({
          [alias]: data,
        })
      } else {
        load.hideLoading();
        wx.showToast({
          title: '更新规格失败',
          icon: 'none'
        })
      }
    })
  },


  _deleteAlias(e){
    load.showLoading("更新别名")
    deleteAlias(this.data.itemAlias.nxAliasId).
    then(res => {
      if (res) {
        console.log(res)
        load.hideLoading();
        this.setData({
          itemAlias: "",
        })
        this._initData();

      } else {
        load.hideLoading();
        wx.showToast({
          title: '更新规格失败',
          icon: 'none'
        })
      }
    })
  },



  /**
   * 弹窗获取页面高度
   * @param {*} e 
   */
  getFocus(e) {
    console.log(e);
    console.log(globalData.windowHeight + "windowHeight");
    console.log(globalData.rpxR);
    console.log(e.detail.keyboardHeight + "keyboardHeight")
    var modalContentHeight = (globalData.windowHeight - e.detail.keyboardHeight) * globalData.rpxR;
    this.setData({
      modalContentHeight: modalContentHeight
    })
  },


  /**
   * 点击订货单位
   * @param {*} e 
   */
  clickItem(e) {
    this.setData({
      index: e.currentTarget.dataset.index,
      item: e.currentTarget.dataset.item,
      depGoodsName: e.currentTarget.dataset.name,

    })

    if (e.currentTarget.dataset.type == "standard") {
      this.setData({
        choiceType: "standard",
        showChoice: true,
        showOperation: true,
        indexStandard: e.currentTarget.dataset.indexstandard,
        itemStandard: e.currentTarget.dataset.standard,
      })
    }
    if (e.currentTarget.dataset.type == "alias") {
      this.setData({
        choiceType: "alias",
        showChoice: true,
        showOperation: true,
        indexAlias: e.currentTarget.dataset.indexalias,
        itemAlias: e.currentTarget.dataset.alias,
      })
    }

  },


  _initData() {
    var data = {
      limit: this.data.limit,
      page: this.data.currentPage,
      fatherId: this.data.fatherId,
      disId: this.data.disId,
    }
    load.showLoading("获取商品中")
    disGetIbookGoodsGb(data).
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




  showDownloadGoods(e){
   
    this.setData({
      item: e.currentTarget.dataset.item,
      itemIndex: e.currentTarget.dataset.index,
      showOperation: true,
      isSearching: false,
      searchArr: []
    })
    
  },




  /**
   * 打开添加新商品页面
   */
  toAdd() {
    this.setData({
      updatePage: true,
    })
   var size = Number(this.data.goodsList.length + 1);
    wx.navigateTo({
      url: '../addNxGoods/addNxGoods?nxFatherId=' + this.data.fatherId + '&fatherName=' + this.data.fatherName + '&oldestSon=0&sort=' + this.data.sort + '&grandId=' + this.data.grandId + '&grandName='  + this.data.grandName + '&size=' +  size +'&editGoods=no' + '&grandId=' + this.data.grandId + '&greatGrandId=' + this.data.greatGrandId ,
    })
    
  },

  
  editGoods(e){
    console.log(e)
    this.setData({
      updatePage: true,
    })
    wx.navigateTo({
      url: '../addNxGoods/addNxGoods?editGoods=yes&nxGooodsId=' + e.currentTarget.dataset.id
       + '&fatherName=' + this.data.fatherName + '&grandName='  + this.data.grandName
    })
  },


  editPicture(e){
    console.log(e,"nxPicture")
    this.setData({
      updatePage: true,
    })
    wx.setStorageSync('fatherGoods', e.currentTarget.dataset.item);
    wx.navigateTo({
      url: '../nxPicture/nxPicture'
    })
  },

  exchangeGoods(e){
    console.log(e)
    this.setData({
      updatePage: true,
    })
    wx.navigateTo({
      url: '../grandFather/grandFather?changeId=' + e.currentTarget.dataset.id,
    })
  },

  /**
   * 保存批发商商品
   * @param {*} e 
   */
  downLoadGoods: function (e) {
    this.setData({
      item: e.currentTarget.dataset.item,
      itemIndex: e.currentTarget.dataset.index,
    })
    var dg = {
      gbDgDistributerId: this.data.disId,
      gbDgGoodsIsWeight: 0,
      gbDgGoodsType: 2,
      gbDgNxDistributerId: -1,
      gbDgNxDistributerGoodsId: -1,
      gbDgGbSupplierId: -1,
      gbDgGoodsInventoryType: 1,
      gbDgGbDepartmentId: this.data.gbDisInfo,
      gbDgNxGoodsId: this.data.item.nxGoodsId,
      gbDgGoodsName: this.data.item.nxGoodsName,
      gbDgNxFatherId: this.data.fatherId,
      gbDgNxFatherImg: this.data.fatherImg,
      gbDgNxFatherName: this.data.fatherName,
      gbDgGoodsDetail: this.data.item.nxGoodsDetail,
      gbDgGoodsPlace: this.data.item.nxGoodsPlace,
      gbDgGoodsBrand: this.data.item.nxGoodsBrand,
      gbDgGoodsStandardname: this.data.item.nxGoodsStandardname,
      gbDgGoodsStandardWeight: this.data.item.nxGoodsStandardWeight,
      gbDgGoodsPinyin: this.data.item.nxGoodsPinyin,
      gbDgGoodsPy: this.data.item.nxGoodsPy,
      gbDgPullOff: 0,
      gbDgGoodsStatus: 0,
      gbDgPurchaseAuto: this.data.purchaseAuto,
      gbDgNxGoodsFatherColor: this.data.color,
      gbStandardEntities: this.data.item.nxGoodsStandardEntities,
      nxAliasEntities: this.data.item.nxAliasEntities,
      gbDgPurchaseAuto: -1,
    };

    console.log("dgdgdg", dg);
    load.showLoading("保存商品")
    downDisGoodsGb(dg)
      .then(res => {
        if (res.result.code == 0) {
          load.hideLoading();
          if (this.data.isSearching) {
            var itemIndex = this.data.itemIndex;
            var up = "searchArr[" + itemIndex + "].isDownload";

            this.setData({
              [up]: 1,
              currentPage: 1,
              showOperation:false
            })
            this._initData();
          } else {
            var itemIndex = this.data.itemIndex;
            var up = "goodsList[" + itemIndex + "].isDownload";
            var goods = "goodsList[" + itemIndex + "].gbDistributerGoodsEntity";
            this.setData({
              [up]: 1,
              [goods]: res.result.data,
              showOperation:false
            })
          }
        } else {
          load.hideLoading();
          wx.showToast({
            title: res.result.msg,
            icon: 'none'
          })
        }
      })
  },

  // 
  cancleDownloadGoods(e) {
    this.setData({
      item: e.currentTarget.dataset.item,
      itemIndex: e.currentTarget.dataset.index,
    })
    console.log(e);
    var data = {
      disId: this.data.disId,
      disGoodsId: e.currentTarget.dataset.dis_goods_id,
      disGoodsFatherId: e.currentTarget.dataset.dis_goods_father_id,
    }
    load.showLoading("删除下载商品")
    cancleDownDisGoods(data).then(res => {
      if (res.result.code == 0) {
        load.hideLoading();
        if (this.data.isSearching) {
         
          this._searchGoods();
        } else {
          var itemIndex = this.data.itemIndex;
          var up = "goodsList[" + itemIndex + "].isDownload";
          var goods = "goodsList[" + itemIndex + "].gbDistributerGoodsEntity";

          this.setData({
            [up]: 0,
            [goods]: "",
          })
        }
      } else {
        load.hideLoading();
        wx.showToast({
          title: res.result.msg,
          icon: 'none'
        })
      }
    })

  },

  toBack(){
    wx.navigateBack({
      delta: 1,
    })
  },





  showDownloadGoods(e) {
    this.setData({
      item: e.currentTarget.dataset.item,
      itemIndex: e.currentTarget.dataset.index,
      showOperation: true,
    })
  },

  


  getBuyingPrice(e) {
    var type = e.currentTarget.dataset.type;
    if (type == 0) {
      this.setData({
        isGrade: 0,
        buyingPrice: e.detail.value,
      })
      console.log(e.detail.value);
      if (Number(e.detail.value) > 0) {
        console.log("dayu00")
        this.setData({
          canDownLoad: true
        })
      } else {
        this.setData({
          canDownLoad: false
        })
      }
    }
    if (type == 1) {
      this.setData({
        isGrade: 1,
        buyingPriceOne: e.detail.value,
      })
    }
    if (type == 2) {
      this.setData({
        isGrade: 1,
        buyingPriceTwo: e.detail.value,
      })
    }
    if (type == 3) {
      this.setData({
        isGrade: 1,
        buyingPriceThree: e.detail.value,
      })
    }
    if (type > 0) {
      if (this.data.buyingPriceOne > 0 && this.data.buyingPriceTwo > 0 &&
        this.data.buyingPriceThree > 0) {
        this.setData({
          canDownLoad: true
        })
      } else {
        this.setData({
          canDownLoad: false
        })
      }
    }


  },
  




})