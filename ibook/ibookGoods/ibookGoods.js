var dateUtils = require('../../../../utils/dateUtil');
import apiUrl from '../../../../config.js'

import {
  disGetIbookGoods,
  downDisGoods,
  saveAlias,
  deleteAlias,
  updateAlias,
  saveStandard,
  updateStandard,
  deleteStandard,
  cancleDownDisGoods,
  queryCategoryGoodsWithNxDisByQuickSearch
} from '../../../../lib/apiibook.js'
const globalData = getApp().globalData;
var load = require('../../../../lib/load.js');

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
    limit: 60,
    currentPage: 1,
    isLoading: false,
    url: apiUrl.server,
    addStandard: false,
    hide: false,
    scrollTop: 0,
    scrollViewTop: 0,
    //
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
  
    var value = wx.getStorageSync('disInfo');
    if (value) {
      this.setData({
        disId: value.nxDistributerId,
        disInfo: value,
      })
    }

    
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
      url: '../linshiGoodsDis/linshiGoodsDis?goodsId=' + e.currentTarget.dataset.id + '&disId=' + this.data.disId,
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



  toAntherGrandId(e){
    var id = e.currentTarget.dataset.id;
    console.log(id);
    wx.setStorageSync('exchangeGoods', e.currentTarget.dataset.item);

    wx.navigateTo({
      url: '../greatFather/greatFather?moveFahterId=' + this.data.fatherId + '&type=moveToNewGrand',
    })
  },



//本品转移
toAntherFatherId(e){
  console.log(e)
  this.setData({
    updatePage: true,
  })
  console.log("eee", e);

  wx.setStorageSync('exchangeGoods', e.currentTarget.dataset.item);
  
  wx.navigateTo({
    url: '../greatFather/greatFather?changeId=' + e.currentTarget.dataset.id + '&type=moveToNewFather'
      + '&grandId=' + this.data.grandId,
  })
},


//本品转移
  exchangeGoods(e){
    console.log(e)
    this.setData({
      updatePage: true,
    })
    console.log("eee", e);

    wx.setStorageSync('exchangeGoods', e.currentTarget.dataset.item);
    
    wx.navigateTo({
      url: '../greatFather/greatFather?changeId=' + e.currentTarget.dataset.id + '&type=replace'
        + '&grandId=' + this.data.grandId,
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
      nxDgDistributerId: this.data.disId,
      nxDgNxGoodsId: this.data.item.nxGoodsId,
      nxDgGoodsName: this.data.item.nxGoodsName,
      nxDgNxFatherId: this.data.fatherId,
      nxDgNxFatherImg: this.data.fatherImg,
      nxDgNxFatherName: this.data.fatherName,
      nxDgGoodsDetail: this.data.item.nxGoodsDetail,
      nxDgGoodsPlace: this.data.item.nxGoodsPlace,
      nxDgGoodsBrand: this.data.item.nxGoodsBrand,
      nxDgGoodsStandardname: this.data.item.nxGoodsStandardname,
      nxDgGoodsStandardWeight: this.data.item.nxGoodsStandardWeight,
      nxDgGoodsPinyin: this.data.item.nxGoodsPinyin,
      nxDgGoodsPy: this.data.item.nxGoodsPy,
      nxDgPullOff: 0,
      nxDgGoodsStatus: 0,
      nxDgNxGoodsFatherColor: this.data.color,
      nxStandardEntities: this.data.item.nxGoodsStandardEntities,
      nxAliasEntities: this.data.item.nxAliasEntities,
      nxDgPurchaseAuto: -1,
    };

    load.showLoading("保存商品")
    downDisGoods(dg)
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
            var goods = "goodsList[" + itemIndex + "].nxDistributerGoodsEntity";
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
          var goods = "goodsList[" + itemIndex + "].nxDistributerGoodsEntity";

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






})