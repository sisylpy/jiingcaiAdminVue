<template>
  <div v-if="visible" class="temp-goods-drawer-content">
    <!-- 搜索框 -->
    <div class="search-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索商品名称"
        clearable
        size="default"
        prefix-icon="Search"
        @input="handleSearch"
        @clear="handleSearch"
      />
    </div>

    <!-- 商品列表 -->
    <div class="goods-list" v-loading="loading">
      <div
        v-for="(item, index) in filteredGoodsList"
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
            <!-- 隐藏按钮-->
            <el-button
                    text
                    size="small"
                    class="search-btn"
                    @click="handleHideGoods(item)"
                    title="隐藏商品"
            >
              <el-icon><Hide /></el-icon>
            </el-button>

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
              text
              size="small"
              class="search-btn chat-btn"
              @click="handleChatWithDeepSeek(item)"
              :loading="chatLoading && currentChatGoods?.nxDistributerGoodsId === item.nxDistributerGoodsId"
              :disabled="chatLoading"
              title="AI 分类"
            >
              <template v-if="chatLoading && currentChatGoods?.nxDistributerGoodsId === item.nxDistributerGoodsId">
                正在检索 4500+ 标准商品库...
              </template>
              <template v-else>
                <el-icon><ChatDotRound /></el-icon>
              </template>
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
            <el-button
              v-if="fatherId && !shouldHideAddButton"
              text
              size="small"
              class="search-btn add-btn"
              @click="handleAddToCurrentCategory(item)"
              title="添加到当前分类"
            >
              <el-icon><Plus /></el-icon>
            </el-button>
            <!-- 推荐按钮：点击后进入添加推荐状态，右侧四级商品显示"添加推荐商品" -->
            <el-button
              v-if="!goodsId"
              text
              size="small"
              class="search-btn recommend-btn"
              :type="props.recommendLsGoodsId === item.nxDistributerGoodsId ? 'primary' : undefined"
              @click="handleRecommendClick(item)"
              title="添加推荐商品"
            >
              {{ props.recommendLsGoodsId === item.nxDistributerGoodsId ? '取消' : '推荐' }}
            </el-button>
          </div>

          <!-- 推荐商品列表（status=1 或 2 时有 nxGoodsList） -->
          <div v-if="item.nxGoodsList && item.nxGoodsList.length > 0" class="recommend-list">
            <div class="recommend-label">推荐商品：</div>
            <div
              v-for="rec in item.nxGoodsList"
              :key="rec.nxGoodsId"
              class="recommend-item"
            >
              <span>{{ rec.nxGoodsName }}{{ rec.nxGoodsStandardname ? '/' + rec.nxGoodsStandardname : '' }}</span>
              <el-button
                text
                size="small"
                type="danger"
                @click="handleRemoveRecommend(item, rec)"
                title="移除推荐"
              >
                移除
              </el-button>
            </div>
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
      <el-empty v-if="!loading && filteredGoodsList.length === 0" description="没有数据啦！" />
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

    <!-- AI 分类对话框 -->
    <el-dialog
      v-model="chatDialogVisible"
      title="AI 智能分类"
      width="600px"
      :before-close="closeChatDialog"
      :close-on-click-modal="false"
    >
      <div class="chat-container">
        <div class="chat-goods-info" v-if="currentChatGoods">
          <el-tag type="info" size="small">商品: {{ currentChatGoods.nxDgGoodsName }}</el-tag>
        </div>
        
        <!-- 加载状态 -->
        <div v-if="chatLoading" class="chat-loading">
          <el-icon class="is-loading" style="font-size: 24px; color: #409eff;">
            <Loading />
          </el-icon>
          <div style="margin-top: 10px; color: #606266; font-size: 14px;">正在检索 4500+ 标准商品库...</div>
        </div>

        <!-- 分类结果 -->
        <div v-else-if="classificationData" class="classification-result">
          <div class="classification-title">推荐分类：</div>
          <!-- 面包屑路径 -->
          <div class="breadcrumb-path">
            <el-tag v-if="classificationData.level0" type="primary" size="large" class="path-tag">
              {{ classificationData.level0 }}
            </el-tag>
            <el-icon v-if="classificationData.level0 && classificationData.level1" class="path-separator">
              <ArrowRight />
            </el-icon>
            <el-tag v-if="classificationData.level1" type="success" size="large" class="path-tag">
              {{ classificationData.level1 }}
            </el-tag>
            <el-icon v-if="classificationData.level1 && classificationData.level2" class="path-separator">
              <ArrowRight />
            </el-icon>
            <el-tag v-if="classificationData.level2" type="warning" size="large" class="path-tag">
              {{ classificationData.level2 }}
            </el-tag>
          </div>
          
          <!-- 建议的商品纯净名 -->
          <div v-if="classificationData.level3 || classificationData.level3_name" class="suggested-name">
            <div class="suggested-label">建议商品纯净名：</div>
            <div class="suggested-value">{{ classificationData.level3 || classificationData.level3_name }}</div>
            <el-tag v-if="classificationData.level3_id" type="info" size="small" style="margin-left: 8px;">
              ID: {{ classificationData.level3_id }}
            </el-tag>
          </div>

          <!-- 置信度和原因（新格式） -->
          <div v-if="classificationData.confidence || classificationData.reason" class="classification-meta">
            <div v-if="classificationData.confidence" class="confidence-info">
              <el-text type="success" size="small">置信度：{{ (classificationData.confidence * 100).toFixed(0) }}%</el-text>
            </div>
            <div v-if="classificationData.reason" class="reason-info">
              <el-text type="info" size="small">原因：{{ classificationData.reason }}</el-text>
            </div>
          </div>

          <!-- 完整路径（可选显示） -->
          <div v-if="classificationData.full_path" class="full-path">
            <el-text type="info" size="small">完整路径：{{ classificationData.full_path }}</el-text>
          </div>
        </div>

        <!-- 错误信息 -->
        <div v-if="chatError" class="chat-error">
          <el-alert
            :title="chatError"
            type="error"
            :closable="true"
            @close="chatError = null"
          />
        </div>
      </div>
      
      <template #footer>
        <el-button @click="closeChatDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { Delete, Search, ShoppingBag, Picture, DocumentCopy, ChatDotRound, Loading, ArrowRight, Plus, Hide } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDisLinshiGoods, exchangeDisGoods, delNxDisGoods, setLinshiGoodsHidden, removeRecommendGoods } from '@/api/distributer'
import { chatWithDeepSeek } from '@/api/ibook'
import apiConfig, { buildImageUrl } from '@/api/config'
import { useRouter } from 'vue-router'
import { useIbookStore } from '@/stores/ibook'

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
  },
  // 当前展示的状态：0=未处理, 1=推荐, 2=申请添加
  activeStatus: {
    type: Number,
    default: 0
  },
  // 正在添加推荐的临时商品ID（来自父组件）
  recommendLsGoodsId: {
    type: [Number, String],
    default: null
  },
  fatherId: {
    type: [String, Number],
    default: null
  },
  fatherName: {
    type: String,
    default: ''
  },
  grandId: {
    type: [String, Number],
    default: null
  },
  grandName: {
    type: String,
    default: ''
  },
  greatGrandId: {
    type: [String, Number],
    default: null
  },
  // 是否在搜索模式
  isSearchingCatalogue: {
    type: Boolean,
    default: false
  },
  // 搜索类型：0=三级，1=四级
  searchType: {
    type: Number,
    default: 0
  },
  // 搜索结果列表
  searchResults: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'exchange-success', 'goods-count-change', 'add-success', 'start-add-recommend', 'cancel-add-recommend'])

const router = useRouter()
const ibookStore = useIbookStore()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})


const goodsList = ref([])
const loading = ref(false)
const imageDialogVisible = ref(false)
const previewImageUrl = ref('')

// 搜索关键词
const searchKeyword = ref('')

// 从 localStorage 恢复搜索关键词
const restoreSearchKeyword = () => {
  const savedKeyword = localStorage.getItem('temp-goods-search-keyword')
  if (savedKeyword !== null) {
    searchKeyword.value = savedKeyword
  }
}

// 保存搜索关键词到 localStorage
const saveSearchKeyword = (keyword) => {
  localStorage.setItem('temp-goods-search-keyword', keyword)
}

// 过滤后的商品列表
const filteredGoodsList = computed(() => {
  if (!searchKeyword.value.trim()) {
    return goodsList.value
  }
  const keyword = searchKeyword.value.toLowerCase()
  return goodsList.value.filter(item => {
    const goodsName = item.nxDgGoodsName || ''
    const brand = item.nxDgGoodsBrand || ''
    return goodsName.toLowerCase().includes(keyword) || brand.toLowerCase().includes(keyword)
  })
})

// 处理搜索
const handleSearch = () => {
  // 保存搜索关键词到 localStorage
  saveSearchKeyword(searchKeyword.value)
}

// 计算是否应该隐藏"添加到当前分类"按钮
const shouldHideAddButton = computed(() => {
  // 如果搜索四级商品，隐藏按钮
  if (props.isSearchingCatalogue && props.searchType === 1) {
    return true
  }
  // 如果搜索三级商品但结果为空，也隐藏按钮
  if (props.isSearchingCatalogue && props.searchResults.length === 0) {
    return true
  }
  return false
})

// AI 分类相关
const chatDialogVisible = ref(false)
const chatLoading = ref(false)
const chatError = ref('')
const currentChatGoods = ref(null)
const classificationData = ref(null) // 存储解析后的分类数据

// 加载临时商品列表
const loadGoodsList = async () => {
  if (!props.disId) return
  
  loading.value = true
  try {
    const res = await getDisLinshiGoods(props.disId, props.activeStatus)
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

// 监听 visible、disId、activeStatus 变化，打开时加载数据
watch([visible, () => props.disId, () => props.activeStatus], ([newVal, newDisId]) => {
  if (newVal && newDisId) {
    loadGoodsList()
  }
}, { immediate: true })

// 监听刷新事件（添加推荐成功后由父组件触发）
onMounted(() => {
  window.addEventListener('temp-goods-reload', loadGoodsList)
  // 恢复搜索关键词
  restoreSearchKeyword()
})
onUnmounted(() => {
  window.removeEventListener('temp-goods-reload', loadGoodsList)
})

// 监听 fatherId 变化，用于调试
watch(() => props.fatherId, (newVal, oldVal) => {
  console.log('TempGoodsDrawer - fatherId 变化:', { oldVal, newVal, fatherName: props.fatherName })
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

// 推荐按钮点击：进入添加推荐状态或取消
const handleRecommendClick = (item) => {
  if (props.recommendLsGoodsId === item.nxDistributerGoodsId) {
    emit('cancel-add-recommend')
  } else {
    emit('start-add-recommend', item.nxDistributerGoodsId)
  }
}

// 移除推荐商品
const handleRemoveRecommend = async (item, rec) => {
  try {
    const res = await removeRecommendGoods(item.nxDistributerGoodsId, rec.nxGoodsId)
    if (res.result?.code === 0) {
      ElMessage.success('移除成功')
      await loadGoodsList()
    } else {
      ElMessage.error(res.result?.msg || '移除失败')
    }
  } catch (error) {
    console.error('移除推荐失败:', error)
    ElMessage.error('移除失败')
  }
}

// 隐藏临时商品
const handleHideGoods = async (item) => {
  try {
    const res = await setLinshiGoodsHidden(item.nxDistributerGoodsId)
    if (res.result.code === 0) {
      ElMessage.success('隐藏成功')
      // 重新加载列表
      await loadGoodsList()
    } else {
      ElMessage.error(res.result.msg || '隐藏失败')
    }
  } catch (error) {
    console.error('隐藏商品失败:', error)
    ElMessage.error('隐藏失败')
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

// 添加到当前分类
const handleAddToCurrentCategory = (item) => {
  if (!props.fatherId) {
    ElMessage.warning('请先选择三级分类')
    return
  }

  // 调试信息
  console.log('添加到当前分类 - props:', {
    fatherId: props.fatherId,
    fatherName: props.fatherName,
    grandId: props.grandId,
    grandName: props.grandName,
    greatGrandId: props.greatGrandId
  })

  // 计算四级商品的排序号（nxGoodsSonsSort）
  // 应该从当前三级分类下的商品列表中获取最大的 nxGoodsSonsSort 值，然后 +1
  // 如果没有商品列表或所有商品的 nxGoodsSonsSort 都是 null/undefined，则使用商品列表长度 + 1
  let maxSonsSort = 0
  if (ibookStore.goodsList && ibookStore.goodsList.length > 0) {
    // 从商品列表中获取最大的 nxGoodsSonsSort
    const sonsSortValues = ibookStore.goodsList
      .map(goods => Number(goods.nxGoodsSonsSort))
      .filter(val => !isNaN(val) && val > 0)
    
    if (sonsSortValues.length > 0) {
      maxSonsSort = Math.max(...sonsSortValues)
    } else {
      // 如果所有商品的 nxGoodsSonsSort 都是 null/undefined/0，则使用商品列表长度
      maxSonsSort = ibookStore.goodsList.length
    }
  }
  const size = maxSonsSort + 1

  // 获取三级分类的排序值（nxGoodsSort）- 这个不应该改变
  // 优先从 catalogueList 中查找，如果找不到（比如在搜索模式下），则从搜索结果中查找
  let fatherItem = ibookStore.catalogueList.find(cat => cat.nxGoodsId === props.fatherId)
  if (!fatherItem && ibookStore.catalogueSearchResults.length > 0) {
    // 如果在搜索结果中，从搜索结果中查找
    fatherItem = ibookStore.catalogueSearchResults.find(cat => cat.nxGoodsId === props.fatherId)
  }
  const fatherSort = fatherItem?.nxGoodsSort || 1

  // 构建跳转参数
  const query = {
    fatherId: props.fatherId,
    fatherName: props.fatherName || '',
    grandId: props.grandId || null,
    grandName: props.grandName || '',
    greatGrandId: props.greatGrandId || null,
    sort: fatherSort, // 使用三级分类的当前排序值
    size: size, // 四级商品的排序值
    // 临时商品数据，用于预填充表单
    tempGoodsName: item.nxDgGoodsName || '',
    tempStandardname: item.nxDgGoodsStandardname || '',
    tempStandardWeight: item.nxDgGoodsStandardWeight || '',
    tempBrand: item.nxDgGoodsBrand || '',
    tempItemsPerCarton: item.nxDgItemsPerCarton || '',
    tempCartonUnit: item.nxDgCartonUnit || '',
    // 临时商品ID和分销商ID，用于添加成功后替换
    tempGoodsId: item.nxDistributerGoodsId || null,
    tempDisId: props.disId || null,
    // 传递 goodsId，用于在新页面显示"替换"按钮
    goodsId: props.goodsId || null
  }

  console.log('跳转到 AddGoods，query:', query)

  router.push({
    name: 'AddGoods',
    query: query
  })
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
    previewImageUrl.value = buildImageUrl(item.nxDgGoodsFileLarge, apiConfig.imageBaseURL)
    imageDialogVisible.value = true
  }
}

// 关闭图片对话框
const closeImageDialog = () => {
  imageDialogVisible.value = false
  previewImageUrl.value = ''
}

// 打开 AI 分类并直接请求
const handleChatWithDeepSeek = async (item) => {
  currentChatGoods.value = item
  chatDialogVisible.value = true
  chatLoading.value = true
  classificationData.value = null
  chatError.value = ''

  try {
    const goodsName = item.nxDgGoodsName || ''
    const res = await chatWithDeepSeek({
      goodsName: goodsName // 只传 goodsName，符合 API 文档要求
    })

    if (res.result.code === 0) {
      // 解析返回结果：后端已处理 SSE 响应，data.payload.content 是 JSON 字符串
      const result = res.result.data
      console.log('AI 分类返回数据:', result) // 调试日志
      
      let contentStr = ''
      let parsed = null
      
      // 尝试多种方式获取 content 字符串
      // 1. 从 payload.content 获取（主要路径）
      if (result?.payload?.content) {
        contentStr = result.payload.content
      }
      // 2. 从工作流 output 中获取（备用路径）
      else if (result?.workflow_output?.Content) {
        contentStr = result.workflow_output.Content
      }
      // 3. 直接从 content 字段获取
      else if (result?.content) {
        contentStr = result.content
      }
      // 4. 如果 data 本身就是字符串
      else if (typeof result === 'string') {
        contentStr = result
      }
      // 5. 如果 data 直接就是对象，尝试直接使用
      else if (result && typeof result === 'object') {
        parsed = result
      }
      
      // 解析 JSON 字符串
      if (contentStr) {
        try {
          // 先尝试直接解析
          if (typeof contentStr === 'string') {
            parsed = JSON.parse(contentStr)
          } else {
            parsed = contentStr
          }
        } catch (parseError) {
          console.error('解析 contentStr 失败:', parseError, '原始数据:', contentStr)
          chatError.value = '解析返回数据失败：' + parseError.message
          return
        }
      }
      
      // 如果 parsed 为空，说明没有找到数据
      if (!parsed) {
        console.error('未找到分类数据，完整响应:', res.result)
        chatError.value = '未获取到分类数据，请检查后端返回格式。响应数据：' + JSON.stringify(res.result).substring(0, 200)
        return
      }
      
      try {
        // 如果解析后的对象有 Content 字段（工作流返回格式），再次解析
        if (parsed?.Content && typeof parsed.Content === 'string') {
          try {
            parsed = JSON.parse(parsed.Content)
          } catch (e) {
            console.warn('解析 Content 字段失败:', e)
          }
        }
        
        // 支持新格式：data.classification 结构
        let classification = null
        if (parsed?.data?.classification) {
          classification = parsed.data.classification
        } else if (parsed?.classification) {
          classification = parsed.classification
        } else {
          classification = parsed
        }
        
        console.log('提取的分类数据:', classification) // 调试日志
        
        // 提取分类数据（兼容新旧格式）
        classificationData.value = {
          level0: classification.level0 || '',
          level1: classification.level1 || '',
          level2: classification.level2 || '',
          l2_id: classification.l2_id || classification.level2_id || '',
          level3: classification.level3 || classification.level3_name || '',
          level3_id: classification.level3_id || '',
          level3_name: classification.level3_name || '',
          confidence: classification.confidence || 0,
          reason: classification.reason || '',
          full_path: classification.full_path || ''
        }
        
        // 如果没有获取到任何分类数据，显示提示
        if (!classificationData.value.level0 && !classificationData.value.level1 && !classificationData.value.level3) {
          chatError.value = '未找到匹配的分类，请手动分类。返回数据：' + JSON.stringify(classification).substring(0, 200)
        }
      } catch (parseError) {
        console.error('解析分类数据失败:', parseError, '原始数据:', parsed)
        chatError.value = '返回数据格式错误，无法解析分类结果。错误：' + parseError.message
      }
    } else {
      chatError.value = res.result.msg || '分类失败'
    }
  } catch (error) {
    console.error('AI 分类请求失败:', error)
    chatError.value = error.response?.data?.msg || error.message || '请求失败，请稍后重试'
  } finally {
    chatLoading.value = false
  }
}

// 关闭对话框
const closeChatDialog = () => {
  chatDialogVisible.value = false
  // 延迟清空，避免关闭动画时内容消失
  setTimeout(() => {
    classificationData.value = null
    chatError.value = ''
    currentChatGoods.value = null
  }, 300)
}
</script>

<style scoped>
.temp-goods-drawer-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.search-bar {
  padding: 10px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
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

.add-btn {
  color: #67c23a;
}

.add-btn:hover {
  color: #85ce61;
}

.chat-btn {
  color: #9c27b0;
}

.chat-btn:hover {
  color: #ba68c8;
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

.recommend-list {
  margin-top: 8px;
  padding: 8px 0 0 25px;
  border-top: 1px dashed #e4e7ed;
}

.recommend-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}

.recommend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 14px;
  color: #606266;
}

.recommend-btn {
  color: #e6a23c;
}

.goods-replace-action {
  padding-left: 25px;
  margin-top: 4px;
}

.action-btn {
  padding: 5px 8px;
  font-size: 14px;
}

/* DeepSeek 对话对话框样式 */
.chat-container {
  display: flex;
  flex-direction: column;
  min-height: 300px;
}

.chat-goods-info {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.chat-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  min-height: 200px;
}

/* AI 分类结果样式 */
.classification-result {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;
  min-height: 200px;
}

.classification-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 15px;
  font-weight: 500;
}

.breadcrumb-path {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
  padding: 15px;
  background: #fff;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.path-tag {
  font-size: 14px;
  padding: 8px 12px;
  font-weight: 500;
}

.path-separator {
  color: #c0c4cc;
  font-size: 16px;
  margin: 0 4px;
}

.suggested-name {
  margin-top: 20px;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  color: #fff;
}

.suggested-label {
  font-size: 13px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.suggested-value {
  font-size: 18px;
  font-weight: bold;
  line-height: 1.5;
}

.full-path {
  margin-top: 15px;
  padding: 10px;
  background: #fff;
  border-radius: 4px;
  border: 1px dashed #dcdfe6;
}

.chat-error {
  margin-top: 15px;
}
</style>

