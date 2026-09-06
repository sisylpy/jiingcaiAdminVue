<template>
  <div class="goods-list-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">{{ fatherName || '四级商品' }}</h2>
      <el-button type="primary" @click="handleAddGoods">添加商品</el-button>
    </div>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input
        v-model="searchStr"
        placeholder="搜索四级商品名称或拼音"
        clearable
        @input="handleSearch"
        @clear="handleClearSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 被替换商品信息（找替代模式） -->
    <div v-if="isExchangeMode && exchangeGoods" class="exchange-goods-info">
      <div class="exchange-label">被替换商品：</div>
      <div class="exchange-goods-name">
        {{ exchangeGoods.nxGoodsName }} - 
        <span v-if="exchangeGoods.nxGoodsStandardWeight">{{ exchangeGoods.nxGoodsStandardWeight }}</span>
        {{ exchangeGoods.nxGoodsStandardname }}
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="goods-list-container" v-loading="loading">
      <div
        v-for="(goods, index) in displayGoodsList"
        :key="goods.nxGoodsId"
        class="goods-item-wrapper"
      >
        <GoodsCard
          :goods="goods"
          :index="index"
          :image-base-url="imageBaseUrl"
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
        />
        <!-- 找替代模式：显示"换这个"按钮 -->
        <div v-if="isExchangeMode" class="exchange-action">
          <el-button type="primary" size="small" @click="handleExchangeGoods(goods)">
            换这个
          </el-button>
        </div>
      </div>
      <div v-if="displayGoodsList.length === 0 && !loading" class="empty-tip">
        暂无商品
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination-bar">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="limit"
        :total="totalCount"
        layout="prev, pager, next, jumper, total"
        @current-change="handlePageChange"
      />
    </div>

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
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { disGetIbookGoods, exchangeNewGoods } from '@/api/ibook'
import { useIbookStore } from '@/stores/ibook'
import GoodsCard from '@/components/IbookGoodsList/GoodsCard.vue'
import StandardDialog from '@/components/StandardDialog/index.vue'
import apiConfig from '@/api/config'

const router = useRouter()
const route = useRoute()
const ibookStore = useIbookStore()

const loading = ref(false)
const searchStr = ref('')
const currentPage = ref(1)
const totalPage = ref(0)
const totalCount = ref(0)
const limit = ref(60)
const goodsList = ref([])
const fatherId = ref(null)
const fatherName = ref('')
const imageBaseUrl = apiConfig.imageBaseURL
const isExchangeMode = ref(false) // 是否为找替代模式
const exchangeGoods = ref(null) // 被替换的商品信息
const changeId = ref(null) // 被替换商品的ID

// 订货单位弹窗
const standardDialogVisible = ref(false)
const currentGoods = ref(null)
const currentStandard = ref(null)

onMounted(() => {
  // 从路由参数获取信息
  fatherId.value = route.query.fatherId || route.query.id
  fatherName.value = route.query.fatherName || route.query.name || ''
  
  // 检查是否为找替代模式
  isExchangeMode.value = route.query.exchangeMode === 'true'
  changeId.value = route.query.changeId
  
  if (isExchangeMode.value) {
    // 从 localStorage 获取被替换的商品信息
    const storedGoods = localStorage.getItem('exchangeGoods')
    if (storedGoods) {
      exchangeGoods.value = JSON.parse(storedGoods)
    }
  }
  
  if (fatherId.value) {
    loadGoodsList()
  } else {
    ElMessage.error('三级分类ID不能为空')
    router.back()
  }
})

const loadGoodsList = async (page = 1) => {
  loading.value = true
  try {
    const disId = ibookStore.disInfo?.nxDistributerId || ibookStore.gbDisInfo?.gbDistributerId
    if (!disId) {
      ElMessage.warning('请先选择分销商')
      return
    }

    const data = {
      limit: limit.value,
      page: page,
      fatherId: fatherId.value,
      disId: disId
    }

    const res = await disGetIbookGoods(data)
    if (res.result.code === 0) {
      const rawList = res.result.page?.list || []
      goodsList.value = rawList.map(item => ({
        ...item,
        isDownload: item.isDownload ?? (item.nxDistributerGoodsEntity ? 1 : 0)
      }))
      currentPage.value = res.result.page?.currentPage || page
      totalPage.value = res.result.page?.totalPage || 0
      totalCount.value = res.result.page?.totalCount || 0
    } else {
      goodsList.value = []
      ElMessage.error(res.result.msg || '获取商品列表失败')
    }
  } catch (error) {
    console.error('加载商品列表失败:', error)
    ElMessage.error('加载商品列表失败')
  } finally {
    loading.value = false
  }
}

// 本地过滤：按名称、品牌、拼音、规格、别名匹配
const filterGoodsByKeyword = (list, keyword) => {
  if (!keyword || !keyword.trim()) return list
  const k = keyword.trim().toLowerCase()
  return list.filter(g => {
    const name = (g.nxGoodsName || '').toLowerCase()
    const brand = (g.nxGoodsBrand || '').toLowerCase()
    const pinyin = ((g.nxGoodsPinyin || '') + (g.nxGoodsPy || '')).toLowerCase()
    const standard = (g.nxGoodsStandardname || '').toLowerCase()
    const aliases = (g.nxAliasEntities || []).map(a => (a.nxAliasName || '').toLowerCase()).join(' ')
    return name.includes(k) || brand.includes(k) || pinyin.includes(k) || standard.includes(k) || aliases.includes(k)
  })
}

const displayGoodsList = computed(() => {
  return filterGoodsByKeyword(goodsList.value, searchStr.value)
})

const handleSearch = () => {
  // 本地过滤，v-model 更新 searchStr 后 displayGoodsList 自动响应
}

const handleClearSearch = () => {
  searchStr.value = ''
}

const handlePageChange = (page) => {
  currentPage.value = page
  loadGoodsList(page)
}

const handleDownload = (goods) => {
  ibookStore.downloadGoods(goods).then(() => {
    loadGoodsList(currentPage.value)
  })
}

const handleCancelDownload = (goods) => {
  ibookStore.cancelDownloadGoods(goods).then(() => {
    loadGoodsList(currentPage.value)
  })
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
  router.push({
    name: 'MoveGoods',
    query: {
      type: 'moveToNewFather',
      changeId: goods.nxGoodsId,
      grandId: ibookStore.selectedGrandId
    }
  })
}

const handleExchange = (goods) => {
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
  router.push({
    path: '/ibook/replace-temp',
    query: {
      goodsId: goods.nxGoodsId,
      disId: disId
    }
  })
}

const handleAddAlias = (goods) => {
  // TODO: 实现添加别名弹窗
  console.log('Add alias for', goods)
}

const handleEditAlias = (alias, goods) => {
  // TODO: 实现编辑别名弹窗
  console.log('Edit alias', alias)
}

const handleDeleteAlias = (aliasId) => {
  ibookStore.removeAlias(aliasId).then(() => {
    loadGoodsList(currentPage.value)
  })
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
  loadGoodsList(currentPage.value)
}

// 删除订货单位（从弹窗中删除）
const handleStandardDelete = async (data) => {
  await ibookStore.removeStandard(data.standardId)
  loadGoodsList(currentPage.value)
}

const handleDeleteStandard = (standardId) => {
  ibookStore.removeStandard(standardId).then(() => {
    loadGoodsList(currentPage.value)
  })
}

const handleAddGoods = () => {
  if (!fatherId.value) {
    ElMessage.warning('缺少三级分类信息')
    return
  }

  // 计算排序号（当前商品列表长度 + 1）
  const size = goodsList.value.length + 1

  router.push({
    name: 'AddGoods',
    query: {
      fatherId: fatherId.value,
      fatherName: fatherName.value,
      grandId: route.query.grandId || '',
      grandName: route.query.grandName || '',
      greatGrandId: route.query.greatGrandId || '',
      sort: route.query.sort || 1,
      size: size
    }
  })
}

const handleExchangeGoods = async (goods) => {
  if (!exchangeGoods.value && !changeId.value) {
    ElMessage.error('被替换商品信息不存在')
    return
  }

  loading.value = true
  try {
    const deleteId = changeId.value || exchangeGoods.value.nxGoodsId
    const data = {
      deleteId: deleteId,
      toGoodsId: goods.nxGoodsId
    }

    const res = await exchangeNewGoods(data)
    if (res.result.code === 0) {
      ElMessage.success('替换成功')
      // 触发刷新商品列表事件
      window.dispatchEvent(new CustomEvent('refresh-goods-list'))
      // 返回上一页
      setTimeout(() => {
        router.back()
      }, 1000)
    } else {
      ElMessage.error(res.result.msg || '替换失败')
    }
  } catch (error) {
    console.error('替换商品失败:', error)
    ElMessage.error('替换失败')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.goods-list-page {
  height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 100;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.search-bar {
  padding: 15px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.goods-list-container {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 0; /* 重要：允许 flex 子元素缩小 */
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 16px;
}

.pagination-bar {
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
}

.exchange-goods-info {
  background: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 4px;
  padding: 15px 20px;
  margin: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.exchange-label {
  font-weight: 500;
  color: #856404;
}

.exchange-goods-name {
  color: #856404;
  font-size: 17px;
}

.goods-item-wrapper {
  position: relative;
  margin-bottom: 10px;
}

.exchange-action {
  position: absolute;
  top: 15px;
  right: 15px;
  z-index: 10;
}
</style>

