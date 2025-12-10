
import apiUrl from '../../../../config.js'
import {
  getSubNameByFatherId,
  delteNxFather,
  updateFatherName,
} from '../../../../lib/apiibook.js'

import load from '../../../../lib/load.js';
const globalData = getApp().globalData;

Page({

  onShow() {

    this._initCatalogueData();

  },

  /**
   * 页面的初始数据
   */
  data: {

   
    hide: false,
    scrollTop: 0,
    scrollViewTop: 0,
    begin: false,
    searchStr: ""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {

    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      statusBarHeight: globalData.statusBarHeight * globalData.rpxR,
      fatherId: options.fatherId,
      greatGrandId: options.greatGrandId,
      fatherName: options.fatherName,
      color: options.color,
      index: options.index,
      url: apiUrl.server,
    })

    
    
  },

  _initCatalogueData: function () {
    load.showLoading("获取商品");
    getSubNameByFatherId(this.data.fatherId).
    then(res => {
      console.log(res.result.code == 0)
      if (res.result.code == 0) {
        load.hideLoading();
        console.log(res.result.data);
        this.setData({
          goodsList: res.result.data,
        })
      }else{
        this.setData({
          goodsList: []
        })
        wx.showToast({
          title: res.result.msg,
          icon: 'none'
        })
      }
    })
  },

  addFatherGoods() {
  var sort = Number(this.data.goodsList.length) + 1;
    wx.navigateTo({
       url: '../addNxGoods/addNxGoods?grandId=' + this.data.fatherId +'&sort=' + sort + '&grandName=' + this.data.fatherName + '&oldestSon=1' + '&color=' + this.data.color + '&size=0'  +'&greatGrandId=' + this.data.greatGrandId,
    })
  },
  
 
  clickFather: function (e) {
    
    console.log(e);
    var id = e.currentTarget.dataset.id;
    var fatherName = e.currentTarget.dataset.fathername;
    var img = e.currentTarget.dataset.img;
    var color = this.data.color;
    var sort = e.currentTarget.dataset.sort;
    var grandId = e.currentTarget.dataset.grandid;

     var disInfo = wx.getStorageSync('disInfo');
    if(disInfo){
     
      wx.navigateTo({
        url: '../ibookGoods/ibookGoods?fatherId=' + id + '&fatherName=' + fatherName + '&img=' + img + '&color=' + color + '&sort=' + sort
        + '&grandId=' + grandId + '&grandName=' + this.data.fatherName +'&greatGrandId=' + this.data.greatGrandId,
      })
    }else{
     
      wx.navigateTo({
        url: '../ibookGoodsGb/ibookGoodsGb?fatherId=' + id + '&fatherName=' + fatherName + '&img=' + img + '&color=' + color + '&sort=' + sort
        + '&grandId=' + grandId + '&grandName=' + this.data.fatherName +'&greatGrandId=' + this.data.greatGrandId,
      })
    }
   

  },

  showEdit(e){
    console.log("showEditshowEdit")
    this.setData({
      showChoice: false,
      editGoods: true,
      editItem: e.currentTarget.dataset.item,
    })

  },


  showChoice(e) {
    //创建节点选择器
    var that = this;
    var query = wx.createSelectorQuery();
    //选择id
    console.log('#' + e.currentTarget.id);
    query.select('#' + e.currentTarget.id).boundingClientRect()
    query.exec(function (res) {
      console.log(res)
      that.setData({
        maskMarginTop: res[0].top * globalData.rpxR
      })
    })
    this.setData({
      showOperation: true,
      showChoice: true,
      editItem: e.currentTarget.dataset.item
    })
  },




 





  onPageScroll: function (e) {
    var _this = this;
    _this.setData({
      scrollViewTop: e.scrollTop * globalData.rpxR,
    })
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

  editGoodsName(e){

    var data = "editItem.nxGoodsName";
    this.setData({
      [data]: e.detail.value
    })

  },  


  updateGoodsName(){
    updateFatherName(this.data.editItem).then(res =>{
      if(res.result.code == 0){
        this.setData({
          showOperation:false,
          editGoods: false,
          editItem: ""
        })
        this._initCatalogueData()
      }
    })
  },

  deleteGoods(){

       delteNxFather(this.data.editItem.nxGoodsId)
       .then(res =>{
         if(res.result.code == 0){
           this.setData({
            showOperation: false
           })
           this._initCatalogueData();
         }else{
           wx.showToast({
             title: res.result.msg,
             icon: 'none'
           })
         }
       })
  },



  toSearch(e){
    this.setData({
      isSearching: true,
    })
  },


  getSearchString(e){
    if(e.detail.value.length > 0) {
      this.setData({
        searchStr: e.detail.value,
        begin: true,
      })

      this._beginSearch();
    }else{
      this.setData({
        begin: false
      })
    }


  },


  _beginSearch(){
    var arr = this.data.goodsList;
    var temp = [];
    var searchStr = this.data.searchStr;
    for(var i = 0; i < arr.length; i++){
       var name = arr[i].nxGoodsName;
       var newName =  this.forGoodsName(name);
       console.log(newName);
       var color ="";
       console.log(name.indexOf(searchStr));
      if(name.indexOf(searchStr) !== -1){
        color = "red";
      }
      var item = {
        strArr: newName,
        color: color,
        id: arr[i].nxGoodsId,
        sort: arr[i].nxGoodsSort,
        fatherId: arr[i].nxGoodsFatherId,
        name: name,
        nxGoodsFile: arr[i].nxGoodsFile
        
      }
      console.log(item);
     temp.push(item);
    }
    this.setData({
      searchArr: temp
    })
  },

  forGoodsName(name){
    let keywordArray = name.split('');
    let wordsArray = [];
    for(let key of keywordArray){

      wordsArray.push(key);
    }
    return wordsArray;
  },

		//获取需要标红的文字
    getRedWords(contentText, keyword) {
      let keywordArray = keyword.split('');
      let wordsArray = [];
      for(let key of keywordArray){
        if(contentText.includes(key)){
          wordsArray.push(key)
        }
         console.log(contentText.indexOf(key));
      }
      return wordsArray;
    },

		//将文字标红
    brightenKeyword(contentText, keyword) {
     
      let wordsArray = this.getRedWords(contentText, keyword);
    
      let res = contentText;//res的初始值是不带任何红色格式的
      //遍历相同字数组，
      for(let word of wordsArray){
        const Reg = new RegExp(word, 'i');
        //替换每一个相同字
        res = res.replace(Reg, `<span style="color: red;">${word}</span>`);
      }
      console.log(res);
      return res;//此时的res里已经将需要标红的字体带上了格式（<span style="color:red"></span>）
    },



  stopSearch(){
    this.setData({
      isSearching: false,
      strArr: [],
      searchStr: "",
      begin: false

    })
  },


  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  },

  changeFatherSort(e){
    wx.navigateTo({
      url: '../tuozhuaiEdit/tuozhuaiEdit?fatherId=' + this.data.fatherId,
    })

    // if(e.currentTarget.dataset.type == 0){
    //   wx.navigateTo({
    //     url: '../tuozhuaiEdit/tuozhuaiEdit?fatherId=' + this.data.fatherId,
    //   })
    // }
    // if(e.currentTarget.dataset.type == 1){
    //   wx.navigateTo({
    //     url: '../tuozhuai/tuozhuai?fatherId=' + this.data.fatherId,
    //   })
    // }

   
    this.hideMask();    
},

hideMask(){
  this.setData({
    showOperation: false

  })
},


})