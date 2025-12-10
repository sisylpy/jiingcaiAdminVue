const globalData = getApp().globalData;
import {
  getNxDisList,
  getLinshiAll,
  delNx
} from '../../lib/apiDistributer'

Page({

  onShow(){


    getLinshiAll().then(res =>{
      if(res.result.code ==0 ){
        this.setData({
          arr: res.result.data.nxArr,
          gbArr: res.result.data.gbArr
        })
      }
    })
    
  },


  onLoad: function (options) {
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      delId: "",
    })



  },

  getDelId(e){
    if(e.detail.value.length > 0){
      this.setData({
        delId: e.detail.value
      })
    }else{
      this.setData({
        delId: ""
      })
    }
  },


  delNx(e){
    if(this.data.delId !== 56 && this.data.delId !== 65 && this.data.delId !== 1){
      delNx(this.data.delId).then(res =>{
        if(res.result.code == 0){
          getLinshiAll().then(res =>{
            if(res.result.code ==0 ){
              this.setData({
                arr: res.result.data,
                delId: "",
              })
            }
          })
         
        }
      })
    }
    
  },


  comein(e){
    console.log("ddd")
    wx.removeStorageSync('gbDisInfo');
    wx.setStorageSync('disInfo', e.currentTarget.dataset.item);
    wx.navigateTo({
      url: '../../ibook/ibookCover/ibookCover'
    })
    
  },


  comeinGb(e){
    wx.removeStorageSync('disInfo');
    wx.setStorageSync('gbDisInfo', e.currentTarget.dataset.item);
    wx.navigateTo({
      url: '../../subPackage/pages/ibook/ibookCover/ibookCover',
    })
  },

  




})