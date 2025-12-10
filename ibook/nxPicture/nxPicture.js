
const globalData = getApp().globalData;
import apiUrl from '../../../../config.js'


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
      url: apiUrl.server,
      fatherId: options.id,
      fatherName: options.fatherName,
      type: options.type,
      disId: options.disId,
      color: options.color,
      // from: options.from
    })

    // if (options.type == 'edit') {
      var item = wx.getStorageSync('fatherGoods');
      if (item) {
        this.setData({
          editItem: item,
        })
        if(item.nxGoodsFile !== null && item.nxGoodsFile.length > 0){
          this.setData({
            type: "edit",
            thumbnailPath: this.data.url + item.nxGoodsFile,
            largeImagePath: this.data.url + item.nxGoodsFileLarge,

          })
          

        }else{
          this.setData({
            type: "add",
          })
        }
      }
    

  },






  toBack() {
    wx.navigateBack({
      delta: 1,
    })
  },



chooseImage: function() {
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
resizeImage: function(filePath, key) {
  const that = this;

  // 通过 wx.getImageInfo 获取图片信息
  wx.getImageInfo({
    src: filePath,
    success(info) {
      // 先清空整个 Canvas，避免之前绘制的内容残留（Canvas 尺寸是 800x800）
      that.data.ctx.clearRect(0, 0, 800, 800);
      
      // 使用你测试有效的方法来绘制缩略图
      if (key === 'thumbnailPath') {
        // 绘制缩略图，尺寸固定为 200x200，居中位置设置为 (10, 0)
        that.data.ctx.drawImage(filePath, 10, 0, 200, 200);
      } else if (key === 'largeImagePath') {
        // 绘制大图，尺寸为 800x800，居中位置可以根据需求调整
        that.data.ctx.drawImage(filePath, 0, 0, 800, 800);
      }

      that.data.ctx.draw(true, () => {
        wx.canvasToTempFilePath({
          canvasId: 'myCanvas',
          width: key === 'thumbnailPath' ? 200 : 800,  // 根据 key 确定宽度
          height: key === 'thumbnailPath' ? 200 : 800,  // 根据 key 确定高度
          success(res) {
            // 设置缩放后的图片路径
            that.setData({
              [key]: res.tempFilePath
            });

            // 验证生成的图片尺寸
            wx.getImageInfo({
              src: res.tempFilePath,
              success(imgInfo) {
                const expectedSize = key === 'thumbnailPath' ? '200x200' : '800x800';
                const actualSize = `${imgInfo.width}x${imgInfo.height}`;
                console.log(`${key} 图片尺寸验证: 期望 ${expectedSize}, 实际 ${actualSize}`);
                if (actualSize !== expectedSize) {
                  console.warn(`⚠️ 图片尺寸不匹配！期望: ${expectedSize}, 实际: ${actualSize}`);
                }
              }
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
uploadThumbnail: function(thumbnailPath) {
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
uploadLargeImage: function(largeImagePath) {
  const that = this;
  const goodsId = that.data.editItem.nxGoodsId;
  const goodsName = that.data.editItem.nxGoodsName;
  console.log("ididiiddi" + goodsId)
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







})