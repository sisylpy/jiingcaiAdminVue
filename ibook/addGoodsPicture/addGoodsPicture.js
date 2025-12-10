
const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'

import {
  updateFather,
  updateFatherBig

} from '../../../../lib/apiibook'

Page({
  

  /**
   * 页面的初始数据
   */
  data: {
   
    canSave: false,
    imgChanged: false,
    isSelectImg: false,
    goodsName: null,

  //   windowWidth: 0,
  //   windowHeight: 0,
  //   navBarHeight: 0,
  //   url: '',
  //   editIndex: null,
  //   fatherId: null,
  //   fatherName: null,
  //   type: null,
  //   disId: null,
  //   color: null,
  //   editItem: null,
  //   thumbnailPath: '',
  //   largeImagePath: '',
  //   canvasWidth: 100, // 默认缩略图宽度
  //   canvasHeight: 100, // 默认缩略图高度
  //   ctx: null,
  //   loading: false,
  //   canvasType: '2d',

  //   canvas: null, // Canvas 节点
  //   originalWidth: 0, // 原图片的宽度
  //   originalHeight: 0, // 原图片的高度
  //   thumbnailWidth: 0, // 缩略图的宽度
  // thumbnailHeight: 0, // 缩略图的高度
  // largeImageWidth: 0, // 大图的宽度
  // largeImageHeight: 0, // 大图的高度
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
      fatherId: options.id,
      fatherName: options.fatherName,
      type: options.type,
      disId: options.disId,
      color: options.color
    })

     // 初始化 Canvas 和上下文
     const query = wx.createSelectorQuery().in(this);
     query
       .select('#myCanvas')
       .fields({ node: true, size: true })
       .exec((res) => {
         if (res[0] && res[0].node) {
           const canvas = res[0].node;
           const ctx = canvas.getContext('2d');
   
           this.setData({
             canvas,
             ctx,
           });
         } else {
           console.error('无法获取 Canvas 节点。');
         }
       });
 
      var item = wx.getStorageSync('fatherGoods');
      if (item) {
        this.setData({
          editItem: item,
        })
        if(item.nxGoodsFile !== null && item.nxGoodsFile.length > 0){
          this.setData({
            type: "edit",
            thumbnailPath: this.data.url + item.nxGoodsFile,
            largeImagePath: this.data.url + item.nxGoodsFileBig,
          })
         

        }else{
          this.setData({
            type: "add",
          })
        }
      }


  },


// /////


chooseImage1: function() {
  const that = this;
  wx.chooseImage({
    count: 1,  // 一次选择一张
    sizeType: ['original', 'compressed'],
    sourceType: ['album', 'camera'],
    success(res) {
      const tempFilePath = res.tempFilePaths[0];
      // 初始化 Canvas 上下文
      that.setData({
        ctx: wx.createCanvasContext('myCanvas')
      });
      // 先处理并上传缩略图
      that.resizeImage(tempFilePath, 'thumbnailPath');  // 处理缩略图
    }
  });
},

// 图片缩放处理并上传（处理缩略图后再处理大图）
resizeImage1: function(filePath, key) {
  const that = this;

  // 通过 wx.getImageInfo 获取图片信息
  wx.getImageInfo({
    src: filePath,
    success(info) {
      // 使用你测试有效的方法来绘制缩略图
      if (key === 'thumbnailPath') {
        // 绘制缩略图，尺寸固定为 100x100，居中位置设置为 (10, 0)
        that.data.ctx.drawImage(filePath, 10, 0, 100, 100);
      } else if (key === 'largeImagePath') {
        // 绘制大图，尺寸为 300x300，居中位置可以根据需求调整
        that.data.ctx.drawImage(filePath, 0, 0, 300, 300);
      }

      that.data.ctx.draw(true, () => {
        wx.canvasToTempFilePath({
          canvasId: 'myCanvas',
          width: key === 'thumbnailPath' ? 100 : 300,  // 根据 key 确定宽度
          height: key === 'thumbnailPath' ? 100 : 300,  // 根据 key 确定高度
          success(res) {
            // 设置缩放后的图片路径
            that.setData({
              [key]: res.tempFilePath
            });

            // 上传缩略图后，处理大图
            if (key === 'thumbnailPath') {
              that.uploadThumbnail(res.tempFilePath).then(() => {
                // 缩略图上传成功后，处理大图
                that.resizeImage(filePath, 'largeImagePath');
              });
            } else if (key === 'largeImagePath') {
              that.uploadLargeImage(res.tempFilePath);
            }
          },
          fail(err) {
            console.error('图片处理失败', err);
          }
        });
      });
    },
    fail(err) {
      console.error('获取图片信息失败', err);
    }
  });
},

// 上传缩略图
uploadThumbnail1: function(thumbnailPath) {
  const that = this;
  const goodsId = that.data.editItem.nxGoodsId;
  const goodsName = that.data.editItem.nxGoodsName;

  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: that.data.url + 'api/nxgoods/updateFather',
      filePath: thumbnailPath,
      name: 'file',
      formData: {
        goodsName: goodsName,
        id: goodsId
      },
      success(res) {
        console.log('缩略图上传成功', res);
        resolve();  // 上传成功后继续处理大图
      },
      fail(err) {
        console.error('缩略图上传失败', err);
        reject(err);
      }
    });
  });
},

// 上传大图
uploadLargeImage1: function(largeImagePath) {
  const that = this;
  const goodsId = that.data.editItem.nxGoodsId;
  const goodsName = that.data.editItem.nxGoodsName;

  wx.uploadFile({
    url: that.data.url + 'api/nxgoods/updateFatherBig',
    filePath: largeImagePath,
    name: 'file',
    formData: {
      goodsName: goodsName,
      id: goodsId
    },
    success(res) {
      console.log('大图上传成功', res);
    },
    fail(err) {
      console.error('大图上传失败', err);
    }
  });
},

chooseImage: function () {

  console.log("shanchaun")
  const that = this;
  wx.chooseImage({
    count: 1, // 一次选择一张
    sizeType: ['original', 'compressed'],
    sourceType: ['album', 'camera'],
    success(res) {
      const tempFilePath = res.tempFilePaths[0];
      that.setData({
        loading: true, // 显示加载状态
        imgChanged: true,
      });
      console.log("ressucuee", res)

      // 获取原图片尺寸信息
      wx.getImageInfo({
        src: tempFilePath,
        success(info) {
          that.setData({
            originalWidth: info.width,
            originalHeight: info.height,
          });
          // 处理缩略图
          that.resizeImage(tempFilePath, 'thumbnailPath')
            .then(() => {
              console.log("resizimi")
              // 处理大图
              return that.resizeImage(tempFilePath, 'largeImagePath');
            })
            .then(() => {
              console.log("resizimi2222")
              that.setData({
                loading: false, // 隐藏加载状态
                imgChanged: true,
              });

              // 上传图片
              that.uploadThumbnail(that.data.thumbnailPath).then(() => {
                console.log("uploadThumbnail")
                that.uploadLargeImage(that.data.largeImagePath);
              });

              wx.showToast({
                title: '图片上传成功',
                icon: 'success',
              });
            })
            .catch((err) => {
              console.error('图片处理或上传失败', err);
              that.setData({
                loading: false,
              });
              wx.showToast({
                title: '图片上传失败，请重试',
                icon: 'none',
              });
            });
        },
        fail(err) {
          console.error('获取原图片信息失败', err);
          that.setData({
            loading: false,
          });
          wx.showToast({
            title: '获取原图片信息失败',
            icon: 'none',
          });
        },
      });
    },
    fail(err) {
      console.error('选择图片失败', err);
      wx.showToast({
        title: '选择图片失败',
        icon: 'none',
      });
    },
  });
},

resizeImage: function (filePath, key) {
  const that = this;

  return new Promise((resolve, reject) => {
    wx.getImageInfo({
      src: filePath,
      success(info) {
        const imgWidth = info.width;
        const imgHeight = info.height;
        let targetWidth, targetHeight;

        if (key === 'thumbnailPath') {
          targetWidth = 100;
          targetHeight = 100;
        } else if (key === 'largeImagePath') {
          targetWidth = 300;
          targetHeight = 300;
        }

        // Calculate the scale and cropping area
        const scale = Math.max(targetWidth / imgWidth, targetHeight / imgHeight);
        const sw = targetWidth / scale;
        const sh = targetHeight / scale;
        const sx = (imgWidth - sw) / 2;
        const sy = (imgHeight - sh) / 2;

        // Ensure the canvas and ctx are initialized
        if (!that.data.canvas || !that.data.ctx) {
          console.error('Canvas or context not initialized');
          reject('Canvas or context not initialized');
          return;
        }

        const canvas = that.data.canvas;
        const ctx = that.data.ctx;

        // Set canvas dimensions
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Create the image object
        const image = canvas.createImage();
        image.src = filePath;

        image.onload = () => {
          ctx.clearRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(image, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

          wx.canvasToTempFilePath({
            canvas: canvas,
            x: 0,
            y: 0,
            width: targetWidth,
            height: targetHeight,
            destWidth: targetWidth,
            destHeight: targetHeight,
            quality: 0.8, // 压缩质量，范围 0-1
            success(res) {
              that.setData({
                [key]: res.tempFilePath,
                // compressedWidth: targetWidth,
                // compressedHeight: targetHeight,
              });
              if (key === 'thumbnailPath') {
                that.setData({
                  thumbnailPath: res.tempFilePath,
                  thumbnailWidth: targetWidth,
                  thumbnailHeight: targetHeight,
                });
              } else if (key === 'largeImagePath') {
                that.setData({
                  largeImagePath: res.tempFilePath,
                  largeImageWidth: targetWidth,
                  largeImageHeight: targetHeight,
                });
              }
              resolve();
            },
            fail(err) {
              console.error('Failed to save canvas to temp file path', err);
              reject(err);
            },
          });
        };

        image.onerror = (err) => {
          console.error('Failed to load image', err);
          reject(err);
        };
      },
      fail(err) {
        console.error('Failed to get image info', err);
        reject(err);
      },
    });
  });
},

// 上传缩略图
uploadThumbnail: function (thumbnailPath) {
  const that = this;

  const { nxGoodsId, nxGoodsName } = that.data.editItem;

  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: that.data.url + 'api/nxgoods/updateFather',
      filePath: thumbnailPath,
      name: 'file',
      formData: {
        goodsName: nxGoodsName,
        id: nxGoodsId,
      },
      success(res) {
        console.log('缩略图上传成功', res);
        resolve(); // 上传成功后继续处理大图
      },
      fail(err) {
        console.error('缩略图上传失败', err);
        reject(err);
      },
    });
  });
},

// 上传大图
uploadLargeImage: function (largeImagePath) {
  const that = this;
  const goodsId = that.data.editItem.nxGoodsId;
  const goodsName = that.data.editItem.nxGoodsName;

  wx.uploadFile({
    url: that.data.url + 'api/nxgoods/updateFatherBig',
    filePath: largeImagePath,
    name: 'file',
    formData: {
      goodsName: goodsName,
      id: goodsId,
    },
    success(res) {
      console.log('大图上传成功', res);
    },
    fail(err) {
      console.error('大图上传失败', err);
    },
  });
},




// ///
  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  },




})