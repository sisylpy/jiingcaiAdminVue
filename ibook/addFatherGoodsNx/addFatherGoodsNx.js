const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'


import {
  updateFatherName,
  updateFather,
  
} from '../../../../lib/apiibook'

Page({

  /**
   * 页面的初始数据
   */
  data: {

    canSave: false,
    imgChanged: false,
    isSelectImg: false,
    goodsName: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({
      windowWidth: globalData.windowWidth * globalData.rpxR,
      windowHeight: globalData.windowHeight * globalData.rpxR,
      statusBarHeight: globalData.statusBarHeight * globalData.rpxR,
      fatherId: options.id,
      fatherName: options.fatherName,
      type: options.type,
      url: apiUrl.server,
      grandName: options.grandName,
      level: options.level,
      sort: options.sort

    })
    if (options.type == 'edit' && options.level == 'father') {
      var item = wx.getStorageSync('fatherGoods');
      if (item) {
        this.setData({
          editItem: item,
          dataUrl: item.nxGoodsFile
        })
      }
    }
    if(options.type == 'edit'  && options.level == "grand"){
     var item  =  wx.getStorageSync('grand');
     this.setData({
      editItem: item,
      src: apiUrl.server + item.nxGoodsFile
     })
    }
    this.data.ctx = wx.createCanvasContext('myCanvas');  
  },


  //选择图片
  choiceImg1: function (e) {
    var _this = this;
    wx.chooseImage({
      count: 1, // 最多可以选择的图片张数，默认9
      sizeType: ['compressed'], // original 原图，compressed 压缩图，默认二者都有
      sourceType: ['album', 'camera'], // album 从相册选图，camera 使用相机，默认二者都有
      success: function (res) {
        var itemData = "editItem.nxGoodsFile";
        _this.setData({
          [itemData]: res.tempFilePaths,
          src: res.tempFilePaths,
          isSelectImg: true,
          imgChanged: true,
          canSave: true
        })
        _this._checkCanSave();
      },
      fail: function () {
        // fail
      },
      complete: function () {
        // complete
      }
    })
  },


  choiceImg: function (e) {
    var _this = this;

    wx.chooseImage({
      count: 1, // 最多可以选择的图片张数，默认9
      sizeType: ['compressed'], // original 原图，compressed 压缩图，默认二者都有
      sourceType: ['album', 'camera'], // album 从相册选图，camera 使用相机，默认二者都有
      success: function (res) {
        wx.getImageInfo({  
          src: res.tempFilePaths[0],  
          success(info) {  
            // 假设我们要将图片缩放到300x300，但保持宽高比  
            console.log("infofooffo===", info)
            let width = info.width;  
            let height = info.height;  
            let scale = Math.min(300 / width, 300 / height);  
            width *= scale;  
            height *= scale;  
            // 绘制缩放后的图片到Canvas  
            // _this.data.ctx.drawImage(res.tempFilePaths[0], 0, 0, width, height);  
            _this.data.ctx.drawImage(res.tempFilePaths[0], 10, 0, 100, 100);  
            _this.data.ctx.draw(true, () => {  
              // 可以在这里调用导出图片的函数，但通常我们会在用户点击导出按钮时做  
              console.log("可以在这里调用导出图片的函数，但通常我们会在用户点击导出按钮时做")
              wx.canvasToTempFilePath({  
                canvasId: 'myCanvas',  
                success(res) {  
                  console.log(res.tempFilePath); // 这里是缩放后图片的新路径  
                  _this.setData({
                    // [itemData]: res.tempFilePaths,
                    src: res.tempFilePath,
                    srcone: res.tempFilePath,
                  
                  })
                
                  var filePathList = _this.data.src;
                  var goodsId = _this.data.editItem.nxGoodsId;
                  var goodsName = _this.data.editItem.nxGoodsName;
                  console.log(filePathList + goodsName + goodsId);
                  updateFather(filePathList,goodsName, goodsId).then(res => {
                    if (res.result == '{"code":0}') {
                      // let pages = getCurrentPages();
                      // let prevPage = pages[pages.length - 2];
                      // prevPage.setData({
                      //   update: true
                      // })
                     
                    } else {
                      wx.showToast({
                        title: '修改失败',
                        icon: 'none'
                      })
                    }
                  })
                  // 你可以在这里上传这个新图片  
                },  
                fail(err) {  
                  console.error(err);  
                }  
              });  
            }); }  
          });  
         


        /////
        
      
       
        // _this._checkCanSave();
      },
      fail: function () {
        // fail
      },
      complete: function () {
        // complete
      }
    })

  },

  /**
   * 获取用户名
   * @param {*} e 
   */
  getUserName(e) {
    if (this.data.type == 'edit') {
      var itemData = "editItem.nxGoodsName";
      this.setData({
        [itemData]: e.detail.value
      })
    }
    this.setData({
      goodsName: e.detail.value,
    })

    this._checkCanSave();
  },

  /**
   * 保存修改内容
   */
  save() {

    if(this.data.type == 'edit'){
      var itemUrl = this.data.editItem.nxGoodsFile;
      var dataUrl = this.data.dataUrl;
      if (dataUrl !== itemUrl) {
        var filePathList = this.data.editItem.nxGoodsFile[0];
        var goodsName = this.data.editItem.nxGoodsName;
        var goodsId = this.data.editItem.nxGoodsId;
        console.log("abc", filePathList, goodsName, goodsId)
        updateFather(filePathList, goodsName, goodsId).then(res => {
          if (res.result == '{"code":0}') {
            let pages = getCurrentPages();
            let prevPage = pages[pages.length - 2];
            prevPage.setData({
              update: true
            })
            wx.navigateBack({
              delta: 1,
            })

          } else {
            wx.showToast({
              title: '修改失败',
              icon: 'none'
            })
          }
        })
      } else {
        console.log("updatename")
        var item  = this.data.editItem;
        item.nxGoodsFatherId = this.data.fatherId;
        item.nxGoodsSort = this.data.sort;
        updateFatherName(item).then(res => {
          if (res.result.code == 0) {
            let pages = getCurrentPages();
            let prevPage = pages[pages.length - 2];
            prevPage.setData({
              update: true
            })
            wx.navigateBack({
              delta: 1,
            })
          }
        })

      }

    }else{
      // var goodsName = this.data.goodsName;
      // var fatherId = this.data.fatherId;
      // var data = {
      //   goodsName: goodsName,
      //   fatherId: fatherId
      // }
     

      // console.log("isherereerere");
      // saveNxFatherNew(data).then(res => {
      //   if (res.result.code  ==  0 ) {
      //     wx.navigateTo({
      //       url: '../addNxGoods/addNxGoods?nxFatherId=' + res.result.data.nxGoodsId +
      //             '&fatherName=' + res.result.data.nxGoodsName + '&name=' +  this.data.goodsName+'&oldestSon=1&grandId=' + this.data.fatherId + '&sort=1',
      //     })
         
      //   } else {
      //     wx.showToast({
      //       title: res.result.msg,
      //       icon: 'none'
      //     })
      //   }
      // })

    //   var filePathList = this.data.src;
    //   var goodsName = this.data.goodsName;
    //   var fatherId = this.data.fatherId;
    //   saveNxFather(filePathList, goodsName, fatherId).then(res => {
    //     if (res.result == '{"code":0}') {
    //       let pages = getCurrentPages();
    //         let prevPage = pages[pages.length - 2];
    //         prevPage.setData({
    //           update: true
    //         })
    //       wx.navigateBack({
    //         delta: 1,
    //       })
    //     } else {
    //       wx.showToast({
    //         title: '修改失败',
    //         icon: 'none'
    //       })
    //     }
    //   })
    }
  },


  canSave(e) {
    console.log(e);
    this._checkCanSave();
  },

  _checkCanSave() {
    var name = this.data.goodsName;
    if (name !== null && name.length > 0) {
      this.setData({
        canSave: true
      })
    } else {
      this.setData({
        canSave: false
      })
    }
  },

  toGrandFather(){
    wx.navigateTo({
      url: '../grandFather/grandFather',
    })
  },

  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  }




})