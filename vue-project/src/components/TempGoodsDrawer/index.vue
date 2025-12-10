<template>
  <div v-if="visible" class="temp-goods-drawer-content">
    <!-- 商品列表 -->
    <div class="goods-list" v-loading="loading">
      <div
        v-for="(item, index) in goodsList"
        :key="item.nxDistributerGoodsId || index"
        class="goods-item"
      >
        <div class="goods-info">
          <div class="goods-name-row">
            <span class="goods-index">{{ index + 1 }}.</span>
            <el-icon
              v-if="item.nxDgGoodsFileLarge"
              class="image-icon"
              @click="showImage(item)"
              title="查看图片"
            >
              <Picture />
            </el-icon>
            <span class="name">{{ item.nxDgGoodsName }}</span>
          </div>
          
          <!-- 商品详细信息（显示在商品名称下面） -->
          <div class="goods-details">
            <span v-if="item.nxDgGoodsBrand" class="detail-item">
              <span class="detail-label">品牌:</span>
              <span class="detail-value">{{ item.nxDgGoodsBrand }}</span>
            </span>
            <span v-if="item.nxDgGoodsStandardname" class="detail-item">
              <span class="detail-label">规格:</span>
              <span class="detail-value">{{ item.nxDgGoodsStandardname }}</span>
            </span>
            <span v-if="item.nxDgGoodsStandardWeight" class="detail-item">
              <span class="detail-label">规格重量:</span>
              <span class="detail-value">{{ item.nxDgGoodsStandardWeight }}</span>
            </span>
            <span v-if="item.nxDgItemsPerCarton" class="detail-item">
              <span class="detail-label">外包装数量:</span>
              <span class="detail-value">{{ item.nxDgItemsPerCarton }}</span>
            </span>
            <span v-if="item.nxDgCartonUnit" class="detail-item">
              <span class="detail-label">外包装名称:</span>
              <span class="detail-value">{{ item.nxDgCartonUnit }}</span>
            </span>
            <span v-if="item.nxDgGoodsDetail" class="detail-item">
              <span class="detail-label">详情:</span>
              <span class="detail-value">{{ item.nxDgGoodsDetail }}</span>
            </span>
          </div>
          
          <!-- 操作按钮（显示在商品信息最下面） -->
          <div class="goods-actions-row">
            <el-button
              text
              size="small"
              class="search-btn"
              @click="handleSearchBaidu(item)"
              title="百度搜索"
            >
              <el-icon><Search /></el-icon>
            </el-button>
            <el-button
              text
              size="small"
              class="search-btn taobao-btn"
              @click="handleSearchTaobao(item)"
              title="淘宝搜索"
            >
              <el-icon><ShoppingBag /></el-icon>
            </el-button>
            <el-button
              text
              size="small"
              class="search-btn copy-btn"
              @click="handleCopyName(item)"
              title="复制名称"
            >
              <el-icon><DocumentCopy /></el-icon>
            </el-button>
            <el-button
              v-if="!goodsId && (!item.nxDepartmentOrdersEntities || item.nxDepartmentOrdersEntities.length === 0)"
              text
              size="small"
              class="search-btn delete-btn"
              @click="handleDelete(item)"
              title="删除"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          
          <!-- 订货信息 -->
          <div v-if="item.nxDepartmentOrdersEntities && item.nxDepartmentOrdersEntities.length > 0" class="orders-info">
            <div
              v-for="(order, orderIndex) in item.nxDepartmentOrdersEntities"
              :key="orderIndex"
              class="order-item"
            >
              <span class="order-label">订货:</span>
              <!-- gbDepartment order -->
              <span v-if="order.gbDepartmentEntity">
                <span v-if="order.gbDepartmentEntity.gbDepartmentFatherId > 0">
                  {{ order.gbDepartmentEntity.fatherGbDepartmentEntity?.gbDepartmentName }}.
                </span>
                <span>{{ order.gbDepartmentEntity.gbDepartmentName }}</span>
              </span>
              <!-- nxRestraunt order -->
              <span v-else-if="order.nxRestrauntEntity">
                {{ order.nxRestrauntEntity.nxRestrauntAttrName }}
              </span>
              <!-- nxDepartment order -->
              <span v-else-if="order.nxDepartmentEntity">
                <span v-if="order.nxDepartmentEntity.nxDepartmentFatherId > 0">
                  {{ order.nxDepartmentEntity.fatherDepartmentEntity?.nxDepartmentName }}.
                </span>
                <span>{{ order.nxDepartmentEntity.nxDepartmentName }}</span>
              </span>
              <span class="order-quantity">{{ order.nxDoQuantity }}{{ order.nxDoStandard }}</span>
            </div>
          </div>
        </div>

        <!-- 替换按钮（如果有 goodsId） -->
        <div v-if="goodsId" class="goods-replace-action">
          <el-button
            size="small"
            type="primary"
            class="action-btn"
            @click="handleExchange(item)"
          >
            替换
          </el-button>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && goodsList.length === 0" description="没有数据啦！" />
    </div>

    <!-- 图片预览对话框 -->
    <el-dialog
      v-model="imageDialogVisible"
      title="商品图片"
      width="80%"
      :before-close="closeImageDialog"
    >
      <div class="image-preview-container">
        <img
          v-if="previewImageUrl"
          :src="previewImageUrl"
          alt="商品图片"
          class="preview-image"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { Delete, Search, ShoppingBag, Picture, DocumentCopy } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDisLinshiGoods, exchangeDisGoods, delNxDisGoods } from '@/api/distributer'
import apiConfig from '@/api/config'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  disId: {
    type: [String, Number],
    default: null
  },
  goodsId: {
    type: [String, Number],
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'exchange-success', 'goods-count-change'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})


const goodsList = ref([])
const loading = ref(false)
const imageDialogVisible = ref(false)
const previewImageUrl = ref('')

// 加载临时商品列表
const loadGoodsList = async () => {
  if (!props.disId) return
  
  loading.value = true
  try {
    const res = await getDisLinshiGoods(props.disId)
    if (res.result.code === 0) {
      goodsList.value = res.result.data || []
      // 通知父组件商品数量变化
      emit('goods-count-change', goodsList.value.length)
    } else {
      ElMessage.error(res.result.msg || '获取商品失败')
      goodsList.value = []
      emit('goods-count-change', 0)
    }
  } catch (error) {
    console.error('获取临时商品列表失败:', error)
    ElMessage.error('获取商品失败')
    goodsList.value = []
    emit('goods-count-change', 0)
  } finally {
    loading.value = false
  }
}

// 监听 visible 和 disId 变化，打开时加载数据
watch([visible, () => props.disId], ([newVal, newDisId]) => {
  if (newVal && newDisId) {
    loadGoodsList()
  }
}, { immediate: true })

// 替换商品
const handleExchange = async (item) => {
  if (!props.goodsId || !props.disId) {
    ElMessage.warning('缺少必要参数')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要用"${item.nxDgGoodsName}"替换当前商品吗？`,
      '确认替换',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const data = {
      nxGoodsId: props.goodsId, // 使用商品ID（nxGoodsId）
      lsGoodsId: item.nxDistributerGoodsId,
      disId: props.disId
    }

    const res = await exchangeDisGoods(data)
    if (res.result.code === 0) {
      ElMessage.success('替换成功')
      // 刷新临时商品列表
      await loadGoodsList()
      // 触发替换成功事件
      emit('exchange-success')
      // 关闭侧边栏
      visible.value = false
    } else {
      ElMessage.error(res.result.msg || '替换失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('替换商品失败:', error)
      ElMessage.error('替换失败')
    }
  }
}

// 删除临时商品
const handleDelete = async (item) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除"${item.nxDgGoodsName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await delNxDisGoods(item.nxDistributerGoodsId)
    if (res.result.code === 0) {
      ElMessage.success('删除成功')
    // 重新加载列表
    await loadGoodsList()
    } else {
      ElMessage.error(res.result.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除商品失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 构建搜索关键词：品牌 + 商品名称 + 规格
const buildSearchKeyword = (item) => {
  let keyword = ''
  if (item.nxDgGoodsBrand) {
    keyword += item.nxDgGoodsBrand + ' '
  }
  keyword += item.nxDgGoodsName
  if (item.nxDgGoodsStandardname) {
    keyword += ' ' + item.nxDgGoodsStandardname
  }
  return keyword
}

// 复制商品名称（不包含规格）
const handleCopyName = async (item) => {
  let textToCopy = ''
  if (item.nxDgGoodsBrand) {
    textToCopy += item.nxDgGoodsBrand + ' '
  }
  textToCopy += item.nxDgGoodsName
  
  try {
    await navigator.clipboard.writeText(textToCopy)
    ElMessage.success('已复制到剪贴板')
  } catch (error) {
    // 降级方案：使用传统方法
    const textArea = document.createElement('textarea')
    textArea.value = textToCopy
    textArea.style.position = 'fixed'
    textArea.style.opacity = '0'
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      ElMessage.success('已复制到剪贴板')
    } catch (err) {
      ElMessage.error('复制失败，请手动复制')
    }
    document.body.removeChild(textArea)
  }
}

// 百度搜索
const handleSearchBaidu = (item) => {
  const keyword = buildSearchKeyword(item)
  const searchUrl = 'https://image.baidu.com/search/index?tn=baiduimage&word=' + encodeURIComponent(keyword)
  window.open(searchUrl, '_blank')
}

// 淘宝搜索
const handleSearchTaobao = (item) => {
  const keyword = buildSearchKeyword(item)
  const searchUrl = 'https://s.taobao.com/search?q=' + encodeURIComponent(keyword)
  window.open(searchUrl, '_blank')
}


// 显示图片
const showImage = (item) => {
  if (item.nxDgGoodsFileLarge) {
    previewImageUrl.value = apiConfig.imageBaseURL + item.nxDgGoodsFileLarge
    imageDialogVisible.value = true
  }
}

// 关闭图片对话框
const closeImageDialog = () => {
  imageDialogVisible.value = false
  previewImageUrl.value = ''
}
</script>

<style scoped>
.temp-goods-drawer-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.goods-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.goods-item {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  margin-bottom: 6px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.goods-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.goods-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 4px;
}

.goods-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 16px;
  margin-bottom: 4px;
}

.goods-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 25px;
  font-size: 15px;
  color: #606266;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.detail-label {
  color: #909399;
  min-width: 80px;
}

.detail-value {
  color: #606266;
}

.search-btn {
  padding: 2px 4px;
  margin-left: 5px;
  color: #409eff;
  font-size: 16px;
}

.search-btn:hover {
  color: #66b1ff;
}

.taobao-btn {
  color: #ff5000;
}

.taobao-btn:hover {
  color: #ff6b33;
}

.copy-btn {
  color: #67c23a;
}

.copy-btn:hover {
  color: #85ce61;
}

.delete-btn {
  color: #f56c6c;
}

.delete-btn:hover {
  color: #f78989;
}

.image-icon {
  color: #409eff;
  cursor: pointer;
  font-size: 20px;
  margin-right: 5px;
}

.image-icon:hover {
  color: #66b1ff;
}

.image-preview-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.preview-image {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
}

.goods-index {
  color: #909399;
  min-width: 20px;
}

.brand {
  color: #409eff;
  font-weight: 500;
}

.name {
  color: #303133;
}

.standard {
  color: #606266;
  font-size: 15px;
}

.detail {
  color: #909399;
  font-size: 14px;
}

.orders-info {
  margin-top: 4px;
  padding-left: 25px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.order-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 15px;
  color: #606266;
}

.order-label {
  color: #909399;
}

.order-quantity {
  margin-left: 5px;
  color: #409eff;
  font-weight: 500;
}

.goods-actions-row {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-left: 25px;
  margin-top: 4px;
}

.goods-replace-action {
  padding-left: 25px;
  margin-top: 4px;
}

.action-btn {
  padding: 5px 8px;
  font-size: 14px;
}
</style>

