<template>
  <div class="edit-picture-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">修改图片</h2>
      <div></div>
    </div>

    <!-- 商品信息 -->
    <div class="goods-info">
      <div class="info-item">
        <label>商品名称:</label>
        <el-input v-model="goodsName" disabled />
      </div>
    </div>

    <!-- 图片上传区域 -->
    <div class="upload-section">
      <el-button type="primary" @click="handleChooseImage" :loading="uploading">
        {{ uploading ? '上传中...' : '上传图片' }}
      </el-button>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        style="display: none"
        @change="handleFileChange"
      />

      <!-- 缩略图预览 -->
      <div class="image-preview">
        <div class="preview-item">
          <label>浏览图A (200x200):</label>
          <div class="preview-box">
            <img v-if="thumbnailUrl" :src="thumbnailUrl" alt="缩略图" class="preview-image thumbnail" />
            <div v-else class="preview-placeholder">暂无图片</div>
            <div v-if="thumbnailUploading" class="uploading-overlay">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>上传中...</span>
            </div>
          </div>
        </div>

        <!-- 大图预览 -->
        <div class="preview-item">
          <label>大图 (800x800):</label>
          <div class="preview-box">
            <img v-if="largeImageUrl" :src="largeImageUrl" alt="大图" class="preview-image large" />
            <div v-else class="preview-placeholder">暂无图片</div>
            <div v-if="largeImageUploading" class="uploading-overlay">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>上传中...</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 原图预览（隐藏的 canvas） -->
      <canvas ref="canvas" style="display: none"></canvas>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { updateFather, updateFatherBig } from '@/api/ibook'
import apiConfig, { buildImageUrl } from '@/api/config'

const router = useRouter()
const route = useRoute()

const fileInput = ref(null)
const canvas = ref(null)
const goodsName = ref('')
const goodsId = ref(null)
const thumbnailUrl = ref('')
const largeImageUrl = ref('')
const uploading = ref(false)
const thumbnailUploading = ref(false)
const largeImageUploading = ref(false)

// 从路由参数或 store 获取商品信息
onMounted(() => {
  const goods = route.query.goods ? JSON.parse(decodeURIComponent(route.query.goods)) : null
  if (goods) {
    goodsName.value = goods.nxGoodsName || goods.goodsName || ''
    goodsId.value = goods.nxGoodsId || goods.id || route.query.id
    
    // 显示原有图片
    if (goods.nxGoodsFile) {
      thumbnailUrl.value = buildImageUrl(goods.nxGoodsFile, apiConfig.imageBaseURL)
    }
    if (goods.nxGoodsFileLarge) {
      largeImageUrl.value = buildImageUrl(goods.nxGoodsFileLarge, apiConfig.imageBaseURL)
    }
  } else {
    goodsName.value = route.query.goodsName || ''
    goodsId.value = route.query.id || route.query.goodsId
  }
})

const goBack = () => {
  // 返回时通知父页面刷新商品列表
  // 先触发刷新事件，再返回
  window.dispatchEvent(new CustomEvent('refresh-goods-list'))
  // 延迟返回，确保事件被处理
  setTimeout(() => {
    router.back()
  }, 50)
}

const handleChooseImage = () => {
  fileInput.value?.click()
}

const handleFileChange = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  if (!goodsId.value) {
    ElMessage.error('商品ID不能为空')
    return
  }

  uploading.value = true

  try {
    // 处理图片：生成缩略图和大图
    const { thumbnailBlob, largeImageBlob } = await processImage(file)

    // 先上传缩略图
    thumbnailUploading.value = true
    await updateFather(thumbnailBlob, goodsName.value, goodsId.value)
    thumbnailUrl.value = URL.createObjectURL(thumbnailBlob)
    thumbnailUploading.value = false
    ElMessage.success('缩略图上传成功')

    // 再上传大图
    largeImageUploading.value = true
    await updateFatherBig(largeImageBlob, goodsName.value, goodsId.value)
    largeImageUrl.value = URL.createObjectURL(largeImageBlob)
    largeImageUploading.value = false
    ElMessage.success('大图上传成功')

    ElMessage.success('图片上传完成')
  } catch (error) {
    console.error('图片处理或上传失败:', error)
    ElMessage.error(error.message || '图片上传失败')
  } finally {
    uploading.value = false
    thumbnailUploading.value = false
    largeImageUploading.value = false
    // 清空文件输入
    if (fileInput.value) {
      fileInput.value.value = ''
    }
  }
}

// 处理图片：生成缩略图(200x200)和大图(800x800)
const processImage = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()

    reader.onload = (e) => {
      img.onload = () => {
        try {
          const canvasEl = canvas.value
          if (!canvasEl) {
            reject(new Error('Canvas 未初始化'))
            return
          }

          const ctx = canvasEl.getContext('2d')
          if (!ctx) {
            reject(new Error('无法获取 Canvas 上下文'))
            return
          }

          // 计算缩放比例，使用 cover 模式填充目标尺寸（完全填充，不留空白）
          const getCoverDimensions = (sourceWidth, sourceHeight, targetWidth, targetHeight) => {
            const sourceRatio = sourceWidth / sourceHeight
            const targetRatio = targetWidth / targetHeight
            
            let sourceX = 0, sourceY = 0, sourceDrawWidth, sourceDrawHeight
            
            if (sourceRatio > targetRatio) {
              // 原图更宽，需要裁剪左右两侧，以高度为准
              sourceDrawHeight = sourceHeight
              sourceDrawWidth = sourceHeight * targetRatio
              sourceX = (sourceWidth - sourceDrawWidth) / 2
              sourceY = 0
            } else {
              // 原图更高，需要裁剪上下两侧，以宽度为准
              sourceDrawWidth = sourceWidth
              sourceDrawHeight = sourceWidth / targetRatio
              sourceX = 0
              sourceY = (sourceHeight - sourceDrawHeight) / 2
            }
            
            return {
              sourceX,
              sourceY,
              sourceDrawWidth,
              sourceDrawHeight,
              targetX: 0,
              targetY: 0,
              targetWidth,
              targetHeight
            }
          }

          // 生成缩略图 (200x200)
          canvasEl.width = 200
          canvasEl.height = 200
          // 先填充白色背景，确保没有黑色
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, 200, 200)
          
          const thumbDimensions = getCoverDimensions(img.width, img.height, 200, 200)
          ctx.drawImage(
            img,
            thumbDimensions.sourceX, thumbDimensions.sourceY,
            thumbDimensions.sourceDrawWidth, thumbDimensions.sourceDrawHeight,
            thumbDimensions.targetX, thumbDimensions.targetY,
            thumbDimensions.targetWidth, thumbDimensions.targetHeight
          )
          
          canvasEl.toBlob((thumbnailBlob) => {
            if (!thumbnailBlob) {
              reject(new Error('生成缩略图失败'))
              return
            }

            // 生成大图 (800x800)
            canvasEl.width = 800
            canvasEl.height = 800
            // 先填充白色背景，确保没有黑色
            ctx.fillStyle = '#ffffff'
            ctx.fillRect(0, 0, 800, 800)
            
            const largeDimensions = getCoverDimensions(img.width, img.height, 800, 800)
            ctx.drawImage(
              img,
              largeDimensions.sourceX, largeDimensions.sourceY,
              largeDimensions.sourceDrawWidth, largeDimensions.sourceDrawHeight,
              largeDimensions.targetX, largeDimensions.targetY,
              largeDimensions.targetWidth, largeDimensions.targetHeight
            )
            canvasEl.toBlob((largeImageBlob) => {
              if (!largeImageBlob) {
                reject(new Error('生成大图失败'))
                return
              }

              resolve({
                thumbnailBlob,
                largeImageBlob
              })
            }, 'image/jpeg', 0.9)
          }, 'image/jpeg', 0.9)
        } catch (error) {
          reject(error)
        }
      }

      img.onerror = () => {
        reject(new Error('图片加载失败'))
      }

      img.src = e.target.result
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsDataURL(file)
  })
}
</script>

<style scoped>
.edit-picture-page {
  min-height: 100vh;
  background: #f5f7fa;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.goods-info {
  background: #fff;
  padding: 20px;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.info-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.info-item label {
  min-width: 100px;
  font-weight: 500;
  color: #606266;
}

.upload-section {
  background: #fff;
  padding: 20px;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.image-preview {
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.preview-item {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.preview-item label {
  font-weight: 500;
  color: #606266;
  font-size: 16px;
}

.preview-box {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  background: #fafafa;
}

.preview-image {
  display: block;
  width: 100%;
  height: auto;
}

.preview-image.thumbnail {
  max-width: 200px;
  max-height: 200px;
}

.preview-image.large {
  max-width: 800px;
  max-height: 800px;
}

.preview-placeholder {
  padding: 40px;
  text-align: center;
  color: #909399;
  min-height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.uploading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #409eff;
}

.uploading-overlay .el-icon {
  font-size: 26px;
}
</style>
