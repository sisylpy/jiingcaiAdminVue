<template>
  <div class="ibook-layout">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <span class="distributor-name">
        {{ disInfo?.nxDistributerName || gbDisInfo?.gbDistributerName || '请选择分销商' }}
      </span>
      <div class="top-actions">
        <el-button @click="handleSwitchDistributer">切换分销商</el-button>
        <el-button type="success" @click="handleOpenTempGoods(0)">未处理</el-button>
        <el-button type="success" @click="handleOpenTempGoods(1)">推荐</el-button>
        <el-button type="success" @click="handleOpenTempGoods(2)">申请添加</el-button>
        <el-button type="success" @click="handleUploadExcel">上传excel模板</el-button>
      </div>
    </div>

    <!-- 主内容区域（包含三栏布局和临时商品侧边栏） -->
    <div class="main-content-wrapper">
      <!-- 三栏布局 -->
      <div class="three-column-layout" :class="{ 'with-sidebar': tempGoodsDrawerVisible }">
        <!-- 左侧：树结构 -->
        <div class="left-column">
          <IbookTree 
            :tree-data="treeData"
            v-model:expanded-keys="expandedKeys"
            :selected-id="selectedGrandId"
            @node-click="handleTreeClick"
          />
        </div>

        <!-- 中间：三级列表 -->
        <div class="middle-column">
          <IbookCatalogue 
            :list="catalogueList"
            :selected-id="selectedFatherId"
            :is-search-mode="isSearchingCatalogue"
            :search-results="catalogueSearchResults"
            :search-type="catalogueSearchType"
            @item-click="handleCatalogueClick"
            @search="handleCatalogueSearch"
            @add="handleAddCatalogue"
            @delete="handleDeleteCatalogue"
            @sort="handleSortCatalogue"
            @sort-change="handleSortChange"
          />
        </div>

        <!-- 右侧：商品列表 -->
        <div class="right-column">
          <IbookGoodsList 
            :goods-list="displayGoodsList"
            :current-page="currentPage"
            :total-page="totalPage"
            :total-count="totalCount"
            :limit="limit"
            :image-base-url="imageBaseUrl"
            :is-adding-recommend="!!recommendLsGoodsId"
            :recommend-ls-goods-id="recommendLsGoodsId"
            @page-change="handlePageChange"
            @add-recommend="handleAddRecommend"
            @search="handleGoodsSearch"
            @download="handleDownload"
            @cancel-download="handleCancelDownload"
            @edit="handleEditGoods"
            @edit-picture="handleEditPicture"
            @move-grand="handleMoveGrand"
            @move-father="handleMoveFather"
            @exchange="handleExchange"
            @replace-temp="handleReplaceTemp"
            @add-alias="handleAddAlias"
            @edit-alias="handleEditAlias"
            @delete-alias="handleDeleteAlias"
            @add-standard="handleAddStandard"
            @edit-standard="handleEditStandard"
            @delete-standard="handleDeleteStandard"
            @add="handleAddNewGoods"
            @refresh="handleRefreshGoodsList"
          />
        </div>
      </div>

      <!-- 临时商品侧边栏（固定右侧） -->
      <div v-if="tempGoodsDrawerVisible" class="temp-goods-sidebar">
        <div class="sidebar-header">
          <span class="sidebar-title">
            {{ tempGoodsSidebarTitle }}
            <span v-if="tempGoodsCount !== null" class="goods-count">({{ tempGoodsCount }})</span>
          </span>
          <el-button
            text
            size="small"
            @click="closeTempGoodsSidebar"
            title="关闭"
          >
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
        <div class="sidebar-content">
          <TempGoodsDrawer
            :model-value="true"
            :dis-id="tempGoodsDisId"
            :goods-id="tempGoodsId"
            :active-status="tempGoodsStatus"
            :recommend-ls-goods-id="recommendLsGoodsId"
            :father-id="selectedFatherId"
            :father-name="selectedFatherName"
            :grand-id="selectedGrandId"
            :grand-name="selectedGrandName"
            :great-grand-id="greatGrandId"
            :is-searching-catalogue="isSearchingCatalogue"
            :search-type="catalogueSearchType"
            :search-results="catalogueSearchResults"
            :search-str="catalogueSearchStr"
            @exchange-success="handleTempGoodsExchangeSuccess"
            @goods-count-change="handleTempGoodsCountChange"
            @start-add-recommend="handleStartAddRecommend"
            @cancel-add-recommend="handleCancelAddRecommend"
          />
        </div>
      </div>
    </div>

    <!-- 添加/编辑别名弹窗 -->
    <AliasDialog
      v-model="aliasDialogVisible"
      :goods="currentGoods"
      :alias="currentAlias"
      @success="handleAliasSuccess"
      @delete="handleAliasDelete"
    />

    <!-- 添加/编辑订货单位弹窗 -->
    <StandardDialog
      v-model="standardDialogVisible"
      :goods="currentGoods"
      :standard="currentStandard"
      @success="handleStandardSuccess"
      @delete="handleStandardDelete"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Close } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useIbookStore } from '@/stores/ibook'
import IbookTree from '@/components/IbookTree/index.vue'
import IbookCatalogue from '@/components/IbookCatalogue/index.vue'
import IbookGoodsList from '@/components/IbookGoodsList/index.vue'
import TempGoodsDrawer from '@/components/TempGoodsDrawer/index.vue'
import AliasDialog from '@/components/AliasDialog/index.vue'
import StandardDialog from '@/components/StandardDialog/index.vue'
import apiConfig from '@/api/config'
import { addRecommendGoods } from '@/api/distributer'

const router = useRouter()
const ibookStore = useIbookStore()

// 从 store 获取数据
const treeData = computed(() => ibookStore.treeData)
const expandedKeys = computed({
  get: () => {
    console.log('index.vue - expandedKeys get 被调用，值:', ibookStore.expandedKeys)
    return ibookStore.expandedKeys
  },
  set: (value) => {
    console.log('index.vue - expandedKeys set 被调用，新值:', value)
    ibookStore.expandedKeys = value
  }
})
const selectedGrandId = computed(() => ibookStore.selectedGrandId)
const selectedGrandName = computed(() => ibookStore.selectedGrandName)
const catalogueList = computed(() => ibookStore.catalogueList)
const catalogueSearchResults = computed(() => ibookStore.catalogueSearchResults)
const catalogueSearchType = computed(() => ibookStore.catalogueSearchType)
const catalogueSearchStr = computed(() => ibookStore.catalogueSearchStr)
const selectedFatherId = computed(() => ibookStore.selectedFatherId)
const selectedFatherName = computed(() => ibookStore.selectedFatherName)
const displayGoodsList = computed(() => ibookStore.displayGoodsList)
const currentPage = computed(() => ibookStore.currentPage)
const totalPage = computed(() => ibookStore.totalPage)
const totalCount = computed(() => ibookStore.totalCount)
const limit = computed(() => ibookStore.limit)
const disInfo = computed(() => ibookStore.disInfo)
const gbDisInfo = computed(() => ibookStore.gbDisInfo)
const isSearchingCatalogue = computed(() => ibookStore.isSearchingCatalogue)

// 计算一级分类ID（greatGrandId）
const greatGrandId = computed(() => {
  if (!selectedGrandId.value || !treeData.value.length) {
    return null
  }
  for (const greatGrand of treeData.value) {
    // treeData 已经转换格式，使用 originalData 获取原始数据
    if (greatGrand.originalData?.nxGoodsEntityList) {
      const found = greatGrand.originalData.nxGoodsEntityList.find(
        grand => grand.nxGoodsId === selectedGrandId.value
      )
      if (found) {
        return greatGrand.originalData.nxGoodsId
      }
    }
  }
  return null
})

// 临时商品侧边栏
const tempGoodsDrawerVisible = ref(false)
const tempGoodsDisId = ref(null)
const tempGoodsId = ref(null)
const tempGoodsCount = ref(null)
const tempGoodsStatus = ref(0) // 0=未处理, 1=推荐, 2=申请添加
const recommendLsGoodsId = ref(null) // 添加推荐状态：当前正在为哪个临时商品添加推荐

// 临时商品侧边栏标题
const tempGoodsSidebarTitle = computed(() => {
  const titles = { 0: '未处理', 1: '推荐', 2: '申请添加' }
  return titles[tempGoodsStatus.value] ?? '临时商品'
})

// 监听分销商变化，自动打开临时商品侧边栏
watch([disInfo, gbDisInfo], ([newDisInfo, newGbDisInfo]) => {
  if (newDisInfo || newGbDisInfo) {
    const disId = newDisInfo?.nxDistributerId || newGbDisInfo?.gbDistributerId
    if (disId) {
      tempGoodsDisId.value = disId
      tempGoodsId.value = null
      tempGoodsDrawerVisible.value = true
    }
  }
}, { immediate: true })

// 关闭临时商品侧边栏
const closeTempGoodsSidebar = () => {
  tempGoodsDrawerVisible.value = false
}

// 别名弹窗
const aliasDialogVisible = ref(false)
const currentGoods = ref(null)
const currentAlias = ref(null)

// 订货单位弹窗
const standardDialogVisible = ref(false)
const currentStandard = ref(null)


// 图片基础URL
const imageBaseUrl = computed(() => {
  return apiConfig.imageBaseURL
})

onMounted(() => {
  ibookStore.initDistributerInfo()
  ibookStore.initTreeData()
  
  // 监听刷新商品列表事件（从修图页面返回时触发）
  window.addEventListener('refresh-goods-list', handleRefreshGoodsList)
  
  // 监听刷新三级分类列表事件（从新增三级分类页面返回时触发）
  console.log('注册 refresh-catalogue-list 事件监听器')
  window.addEventListener('refresh-catalogue-list', handleRefreshCatalogueList)
  console.log('refresh-catalogue-list 事件监听器已注册')
  
  // 检查是否有待处理的刷新请求（从 localStorage）
  const refreshCatalogueFlag = localStorage.getItem('refresh-catalogue-list')
  if (refreshCatalogueFlag) {
    try {
      const refreshData = JSON.parse(refreshCatalogueFlag)
      console.log('检测到待处理的三级分类刷新请求:', refreshData)
      localStorage.removeItem('refresh-catalogue-list')
      // 延迟执行，确保页面完全加载
      setTimeout(() => {
        handleRefreshCatalogueList({ detail: refreshData })
      }, 300)
    } catch (error) {
      console.error('解析三级分类刷新标志失败:', error)
      localStorage.removeItem('refresh-catalogue-list')
    }
  }
  
  // 检查是否有待处理的商品列表刷新请求（从 localStorage）
  const refreshGoodsFlag = localStorage.getItem('refresh-goods-list')
  if (refreshGoodsFlag) {
    try {
      const refreshData = JSON.parse(refreshGoodsFlag)
      console.log('检测到待处理的商品列表刷新请求:', refreshData)
      localStorage.removeItem('refresh-goods-list')
      // 延迟执行，确保页面完全加载
      setTimeout(() => {
        handleRefreshGoodsList({ detail: refreshData })
      }, 300)
    } catch (error) {
      console.error('解析商品列表刷新标志失败:', error)
      localStorage.removeItem('refresh-goods-list')
    }
  }
})

onUnmounted(() => {
  // 移除事件监听
  window.removeEventListener('refresh-goods-list', handleRefreshGoodsList)
  window.removeEventListener('refresh-catalogue-list', handleRefreshCatalogueList)
})

const handleRefreshCatalogueList = async (event) => {
  // 刷新当前三级分类列表 - 直接刷新列表，不改变树节点的展开状态
  console.log('handleRefreshCatalogueList 被调用，selectedGrandId:', selectedGrandId.value)
  const refreshData = event?.detail || {}
  const grandId = refreshData.grandId || selectedGrandId.value
  const newCatalogue = refreshData.newCatalogue // 新添加的三级分类信息
  console.log('刷新使用的 grandId:', grandId, '新添加的三级分类:', newCatalogue)
  
  if (grandId) {
    console.log('开始刷新三级分类列表，grandId:', grandId)
    // 直接刷新列表，不改变展开状态
    // 保存当前的展开状态，确保不会关闭一级、二级展开菜单
    const currentExpandedKeys = [...ibookStore.expandedKeys]
    console.log('保存当前展开状态:', currentExpandedKeys)
    
    // 刷新三级分类列表
    await ibookStore.loadCatalogueList(grandId)
    
    // 确保展开状态保持不变
    await nextTick()
    ibookStore.expandedKeys = currentExpandedKeys
    console.log('恢复展开状态:', ibookStore.expandedKeys)
    
      // 如果有新添加的三级分类信息，自动选中它（只通过名称匹配）
      if (newCatalogue && newCatalogue.nxGoodsName) {
        console.log('查找新添加的三级分类:', newCatalogue)
        // 直接使用 store 中的列表，确保获取最新数据
        const list = ibookStore.catalogueList
        console.log('当前三级分类列表数量:', list.length)
        console.log('查找条件 - 名称:', newCatalogue.nxGoodsName)
        
        // 只通过名称匹配，选择第一个匹配的项
        const matchedItem = list.find(item => item.nxGoodsName === newCatalogue.nxGoodsName)
        
        if (matchedItem) {
          console.log('找到匹配的三级分类，自动选中:', matchedItem)
          ibookStore.selectFather(matchedItem.nxGoodsId, matchedItem.nxGoodsName)
          // 加载该三级分类的商品列表
          ibookStore.loadGoodsList(matchedItem.nxGoodsId)
        } else {
          console.warn('未找到匹配的三级分类，可能已被删除或修改')
        }
      }
  } else {
    console.warn('无法刷新三级分类列表：未提供 grandId 且未选中二级分类')
  }
}

const handleRefreshGoodsList = (event) => {
  // 刷新当前商品列表
  console.log('handleRefreshGoodsList 被调用，selectedFatherId:', selectedFatherId.value)
  const refreshFatherId = event?.detail?.fatherId || selectedFatherId.value
  console.log('刷新使用的 fatherId:', refreshFatherId)
  
  if (refreshFatherId) {
    console.log('开始刷新商品列表，fatherId:', refreshFatherId)
    ibookStore.loadGoodsList(refreshFatherId, currentPage.value)
  } else {
    console.warn('无法刷新商品列表：未提供 fatherId 且未选中三级分类')
  }
}

const handleTreeClick = async (node) => {
  console.log('=== handleTreeClick 被调用 ===')
  console.log('节点信息:', node)
  console.log('节点 level:', node.level)
  console.log('节点 id:', node.id)
  console.log('节点 label:', node.label)
  console.log('当前 expandedKeys:', ibookStore.expandedKeys)
  
  // 如果是一级节点（level === 1），只展开/收起，不加载三级分类列表
  if (node.level === 1) {
    console.log('检测到一级节点，执行展开/收起操作')
    // 切换展开状态 - 创建新数组以触发响应式更新
    const currentKeys = [...ibookStore.expandedKeys]
    const index = currentKeys.indexOf(node.id)
    console.log('节点在 expandedKeys 中的索引:', index)
    if (index > -1) {
      console.log('节点已展开，执行收起操作')
      currentKeys.splice(index, 1)
    } else {
      console.log('节点未展开，执行展开操作')
      currentKeys.push(node.id)
    }
    // 使用新数组更新，确保响应式生效
    ibookStore.expandedKeys = currentKeys
    console.log('操作后的 expandedKeys:', ibookStore.expandedKeys)
    console.log('操作后的 expandedKeys 类型:', Array.isArray(ibookStore.expandedKeys))
    // 使用 nextTick 确保 DOM 更新
    await nextTick()
    console.log('nextTick 后的 expandedKeys:', ibookStore.expandedKeys)
    // 清空选择状态和中间列表
    ibookStore.selectGrand(null, null, null)
    console.log('已清空选择状态')
    return
  }
  
  // 如果是二级节点（level === 2），才加载三级分类列表
  if (node.level === 2) {
    console.log('检测到二级节点，加载三级分类列表')
    ibookStore.selectGrand(node.id, node.label, node.color)
    ibookStore.loadCatalogueList(node.id)
    return
  }
  
  console.log('未匹配到任何节点级别，node.level:', node.level)
}

const handleCatalogueClick = async (item, searchType) => {
  console.log('handleCatalogueClick - item:', item, 'searchType:', searchType, 'isSearchingCatalogue:', ibookStore.isSearchingCatalogue)
  
  // 如果是在搜索模式下点击
  if (ibookStore.isSearchingCatalogue) {
    // 如果是四级商品搜索结果（searchType === 1），需要展开并选中一级、二级、三级分类
    if (searchType === 1 && item.fatherGoods && item.grandGoods) {
      // 获取各级分类信息
      const fatherId = item.fatherGoods.nxGoodsId
      const fatherName = item.fatherGoods.nxGoodsName
      const grandId = item.grandGoods.nxGoodsId
      const grandName = item.grandGoods.nxGoodsName
      const grandColor = item.grandGoods.color || null
      
      // 获取一级分类ID（通过 grandGoods.fatherGoods）
      const greatGrandId = item.grandGoods.fatherGoods?.nxGoodsId
      
      console.log('搜索模式 - 四级商品，分类信息:', {
        greatGrandId,
        grandId,
        grandName,
        fatherId,
        fatherName
      })
      
      // 1. 展开一级分类（如果有一级分类信息）
      if (greatGrandId) {
        const currentExpandedKeys = [...ibookStore.expandedKeys]
        if (!currentExpandedKeys.includes(greatGrandId)) {
          currentExpandedKeys.push(greatGrandId)
          ibookStore.expandedKeys = currentExpandedKeys
          console.log('展开一级分类:', greatGrandId)
        }
      }
      
      // 2. 退出搜索模式并选中二级分类（这会清空搜索状态并加载三级分类列表）
      ibookStore.selectGrand(grandId, grandName, grandColor)
      console.log('选中二级分类:', grandId, grandName)
      
      // 3. 等待三级分类列表加载完成
      await ibookStore.loadCatalogueList(grandId)
      
      // 4. 选中三级分类
      ibookStore.selectFather(fatherId, fatherName)
      console.log('选中三级分类:', fatherId, fatherName)
      
      // 5. 加载商品列表
      await ibookStore.loadGoodsList(fatherId)
    } else {
      // 三级商品，选择三级分类并加载商品列表（但不显示三级分类列表，保持搜索状态）
      const fatherId = item.nxGoodsId
      const fatherName = item.nxGoodsName
      
      console.log('搜索模式 - 三级商品，信息:', { fatherId, fatherName })
      
      // 如果有二级分类信息，设置 selectedGrandId（用于临时商品添加功能）
      // 注意：不调用 selectGrand，因为它会清空搜索状态
      if (item.grandGoods) {
        ibookStore.selectedGrandId = item.grandGoods.nxGoodsId
        ibookStore.selectedGrandName = item.grandGoods.nxGoodsName
        console.log('设置 selectedGrandId:', item.grandGoods.nxGoodsId)
      }
      
      ibookStore.selectFather(fatherId, fatherName)
      console.log('调用 selectFather 后，selectedFatherId:', ibookStore.selectedFatherId, 'selectedFatherName:', ibookStore.selectedFatherName)
      // 等待响应式更新
      await nextTick()
      console.log('nextTick 后，selectedFatherId:', ibookStore.selectedFatherId, 'selectedFatherName:', ibookStore.selectedFatherName)
      await ibookStore.loadGoodsList(fatherId)
      // 不清空搜索状态，继续保持搜索状态
    }
  } else {
    // 非搜索模式下的正常处理
    // 如果是四级商品搜索结果（searchType === 1），打开其父级分类
    if (searchType === 1 && item.fatherGoods) {
      // 获取父级（三级分类）信息
      const fatherId = item.fatherGoods.nxGoodsId
      const fatherName = item.fatherGoods.nxGoodsName
      
      // 如果有二级分类信息，需要加载对应的三级分类列表（但不改变一级/二级选择状态）
      if (item.grandGoods) {
        const grandId = item.grandGoods.nxGoodsId
        // 只加载三级分类列表，不调用 selectGrand（保持一级/二级选择不变）
        await ibookStore.loadCatalogueList(grandId)
        // 确保树节点展开（但不改变选择状态）
        if (!ibookStore.expandedKeys.includes(grandId)) {
          ibookStore.expandedKeys.push(grandId)
        }
      }
      
      // 选择三级分类并加载商品列表
      ibookStore.selectFather(fatherId, fatherName)
      await ibookStore.loadGoodsList(fatherId)
    } else {
      // 三级商品，正常处理
      // 如果有二级分类信息，需要加载对应的三级分类列表（但不改变一级/二级选择状态）
      if (item.grandGoods) {
        const grandId = item.grandGoods.nxGoodsId
        // 只加载三级分类列表，不调用 selectGrand（保持一级/二级选择不变）
        await ibookStore.loadCatalogueList(grandId)
        // 确保树节点展开（但不改变选择状态）
        if (!ibookStore.expandedKeys.includes(grandId)) {
          ibookStore.expandedKeys.push(grandId)
        }
      }
      
      ibookStore.selectFather(item.nxGoodsId, item.nxGoodsName)
      await ibookStore.loadGoodsList(item.nxGoodsId)
    }
  }
}

const handleCatalogueSearch = (searchStr, type) => {
  ibookStore.searchCatalogue(searchStr, type)
}

const handleGoodsSearch = (searchStr) => {
  ibookStore.searchGoods(searchStr)
}

const handlePageChange = (page) => {
  ibookStore.loadGoodsList(ibookStore.selectedFatherId, page)
}

const handleDownload = (goods) => {
  ibookStore.downloadGoods(goods)
}

const handleCancelDownload = (goods) => {
  ibookStore.cancelDownloadGoods(goods)
}

const handleEditGoods = (goods) => {
  router.push({
    name: 'EditGoods',
    query: {
      id: goods.nxGoodsId || goods.id,
      goodsId: goods.nxGoodsId || goods.id
    }
  })
}

const handleEditPicture = (goods) => {
  router.push({
    name: 'EditPicture',
    query: {
      goods: encodeURIComponent(JSON.stringify(goods)),
      id: goods.nxGoodsId || goods.id,
      goodsName: goods.nxGoodsName || goods.name
    }
  })
}

const handleMoveGrand = (goods) => {
  // 保存商品信息到 localStorage（用于父移页面）
  localStorage.setItem('exchangeGoods', JSON.stringify(goods))
  
  router.push({
    name: 'MoveGoods',
    query: {
      type: 'moveToNewGrand',
      goods: encodeURIComponent(JSON.stringify(goods))
    }
  })
}

const handleMoveFather = (goods) => {
  // 保存商品信息到 localStorage（用于品移页面）
  localStorage.setItem('exchangeGoods', JSON.stringify(goods))
  
  router.push({
    name: 'MoveGoods',
    query: {
      type: 'moveToNewFather',
      changeId: goods.nxGoodsId,
      grandId: ibookStore.selectedGrandId,
      goods: encodeURIComponent(JSON.stringify(goods))
    }
  })
}

const handleExchange = (goods) => {
  // 保存商品信息到 localStorage（用于找替代页面）
  localStorage.setItem('exchangeGoods', JSON.stringify(goods))
  
  router.push({
    name: 'ExchangeGoods',
    query: {
      type: 'replace',
      goods: encodeURIComponent(JSON.stringify(goods))
    }
  })
}

const handleReplaceTemp = (goods) => {
  const disId = ibookStore.disInfo?.nxDistributerId || ibookStore.gbDisInfo?.gbDistributerId
  if (!disId) {
    ElMessage.warning('请先选择分销商')
    return
  }
  
  // 打开侧边栏，带 goodsId（用于替换）
  // 使用商品ID（nxGoodsId）
  if (!goods.nxGoodsId) {
    ElMessage.warning('商品信息不完整，无法替换')
    return
  }
  tempGoodsId.value = goods.nxGoodsId
  tempGoodsDisId.value = disId
  tempGoodsStatus.value = 0 // 替换时默认显示未处理
  tempGoodsDrawerVisible.value = true
}

const handleAddAlias = (goods) => {
  // 打开添加别名弹窗
  currentGoods.value = goods
  currentAlias.value = null
  aliasDialogVisible.value = true
}

const handleEditAlias = (alias, goods) => {
  // 打开编辑别名弹窗
  currentGoods.value = goods
  currentAlias.value = alias
  aliasDialogVisible.value = true
}

const handleDeleteAlias = (aliasId) => {
  ibookStore.removeAlias(aliasId)
}

const handleAddStandard = (goods) => {
  currentGoods.value = goods
  currentStandard.value = null
  standardDialogVisible.value = true
}

const handleEditStandard = (standard, goods) => {
  currentGoods.value = goods
  currentStandard.value = standard
  standardDialogVisible.value = true
}

const handleDeleteStandard = (standardId) => {
  ibookStore.removeStandard(standardId)
}

const handleAddCatalogue = () => {
  // 添加三级分类
  if (!ibookStore.selectedGrandId) {
    ElMessage.warning('请先选择二级分类')
    return
  }

  // 从树数据中查找当前选中的二级分类，获取一级分类ID
  let greatGrandId = ''
  if (ibookStore.selectedGrandId && treeData.value.length > 0) {
    for (const greatGrand of treeData.value) {
      if (greatGrand.nxGoodsEntityList) {
        const found = greatGrand.nxGoodsEntityList.find(grand => grand.nxGoodsId === ibookStore.selectedGrandId)
        if (found) {
          greatGrandId = greatGrand.nxGoodsId
          break
        }
      }
    }
  }

  // 计算排序号（当前三级分类列表长度 + 1）
  const sort = ibookStore.catalogueList.length + 1

  router.push({
    name: 'AddCatalogue',
    query: {
      grandId: ibookStore.selectedGrandId,
      grandName: ibookStore.selectedGrandName,
      greatGrandId: greatGrandId,
      sort: sort,
      size: sort
    }
  })
}

const handleMoveCatalogue = () => {
  // 移动三级分类
  // TODO: 实现
}

const handleDeleteCatalogue = () => {
  // 删除三级分类
  // TODO: 实现
}

const handleSortCatalogue = () => {
  // 排序三级分类（由组件内部处理，这里不需要实现）
}

const handleSortChange = (sortedItems) => {
  // 处理排序变化，更新到服务器
  ibookStore.updateCatalogueSort(sortedItems)
}

// 添加新商品（跳转到添加商品页面）
const handleAddNewGoods = () => {
  if (!ibookStore.selectedFatherId) {
    ElMessage.warning('请先选择三级分类')
    return
  }

  // 计算排序号（当前商品列表长度 + 1）
  const size = ibookStore.goodsList.length + 1

  // 从树数据中查找当前选中的三级分类，获取一级分类ID
  let greatGrandId = ''
  if (ibookStore.selectedGrandId && treeData.value.length > 0) {
    for (const greatGrand of treeData.value) {
      if (greatGrand.nxGoodsEntityList) {
        const found = greatGrand.nxGoodsEntityList.find(grand => grand.nxGoodsId === ibookStore.selectedGrandId)
        if (found) {
          greatGrandId = greatGrand.nxGoodsId
          break
        }
      }
    }
  }

  router.push({
    name: 'AddGoods',
    query: {
      fatherId: ibookStore.selectedFatherId,
      fatherName: ibookStore.selectedFatherName,
      grandId: ibookStore.selectedGrandId || null,
      grandName: ibookStore.selectedGrandName || '',
      greatGrandId: greatGrandId || null,
      sort: 1,
      size: size
    }
  })
}

// 打开临时商品侧边栏（按状态：0=未处理, 1=推荐, 2=申请添加）
const handleOpenTempGoods = (status) => {
  const disId = ibookStore.disInfo?.nxDistributerId || ibookStore.gbDisInfo?.gbDistributerId
  if (!disId) {
    ElMessage.warning('请先选择分销商')
    return
  }
  tempGoodsId.value = null
  tempGoodsDisId.value = disId
  tempGoodsStatus.value = status
  recommendLsGoodsId.value = null
  tempGoodsDrawerVisible.value = true
}

// 开始为临时商品添加推荐（从 TempGoodsDrawer 触发）
const handleStartAddRecommend = (lsGoodsId) => {
  recommendLsGoodsId.value = lsGoodsId
}

// 取消添加推荐
const handleCancelAddRecommend = () => {
  recommendLsGoodsId.value = null
}

// 添加推荐商品（从 IbookGoodsList 四级商品点击触发）
const handleAddRecommend = async (goods) => {
  if (!recommendLsGoodsId.value || !goods?.nxGoodsId) return
  try {
    const res = await addRecommendGoods(recommendLsGoodsId.value, goods.nxGoodsId)
    if (res.result?.code === 0) {
      ElMessage.success('添加推荐成功')
      recommendLsGoodsId.value = null
      // 通知 TempGoodsDrawer 刷新列表（通过 goods-count-change 或单独事件）
      window.dispatchEvent(new CustomEvent('temp-goods-reload'))
    } else {
      ElMessage.error(res.result?.msg || '添加推荐失败')
    }
  } catch (error) {
    console.error('添加推荐失败:', error)
    ElMessage.error('添加推荐失败')
  }
}

// 临时商品替换成功后的回调
const handleTempGoodsExchangeSuccess = () => {
  // 刷新商品列表
  handleRefreshGoodsList()
}

// 临时商品数量变化回调
const handleTempGoodsCountChange = (count) => {
  tempGoodsCount.value = count
}

// 订货单位操作成功后的回调
const handleStandardSuccess = async (data) => {
  if (data.standard) {
    // 编辑模式：更新订货单位
    const updateData = {
      nxStandardId: data.standard.nxStandardId,
      nxStandardName: data.standardName
    }
    await ibookStore.updateStandardName(updateData)
  } else {
    // 添加模式：添加订货单位
    await ibookStore.addStandard(data.goodsId, data.standardName)
  }
  // 刷新商品列表
  handleRefreshGoodsList()
}

// 删除订货单位
const handleStandardDelete = async (data) => {
  await ibookStore.removeStandard(data.standardId)
  // 刷新商品列表
  handleRefreshGoodsList()
}

// 别名操作成功后的回调
const handleAliasSuccess = async (data) => {
  if (data.alias) {
    // 编辑别名
    await ibookStore.updateAliasName(data.alias.nxAliasId, data.aliasName)
  } else {
    // 添加别名
    await ibookStore.addAlias(data.goodsId, data.aliasName)
  }
  // 刷新商品列表
  handleRefreshGoodsList()
}

// 删除别名
const handleAliasDelete = async (data) => {
  await ibookStore.removeAlias(data.aliasId)
  // 刷新商品列表
  handleRefreshGoodsList()
}

const handleSwitchDistributer = () => {
  router.push({ name: 'Admin' })
}

const goBack = () => {
  router.back()
}

// Excel上传相关
const handleUploadExcel = () => {
  const disId = disInfo.value?.nxDistributerId || gbDisInfo.value?.gbDistributerId
  if (!disId) {
    ElMessage.warning('请先选择分销商')
    return
  }
  router.push({
    name: 'ExcelUpload',
    query: {
      disId: disId
    }
  })
}


</script>

<style scoped>
.ibook-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.top-bar {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.distributor-name {
  flex: 1;
  margin-left: 20px;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.top-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.main-content-wrapper {
  display: flex;
  height: calc(100vh - 60px);
  position: relative;
}

.three-column-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
  transition: margin-right 0.3s;
}

.three-column-layout.with-sidebar {
  margin-right: 300px;
}

.temp-goods-sidebar {
  position: fixed;
  right: 0;
  top: 60px;
  width: 300px;
  height: calc(100vh - 60px);
  background: #fff;
  border-left: 1px solid #e4e7ed;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  z-index: 1000;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.sidebar-title {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.goods-count {
  color: #909399;
  font-size: 16px;
  font-weight: normal;
  margin-left: 5px;
}

.sidebar-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.left-column {
  width: 250px;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  background: #fff;
}

.middle-column {
  width: 350px;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  background: #fff;
}

.right-column {
  flex: 1;
  overflow-y: auto;
  background: #f5f7fa;
}
</style>

