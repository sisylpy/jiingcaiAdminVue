<template>
  <div class="move-goods-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">{{ pageTitle }}</h2>
      <div></div>
    </div>

    <!-- 商品信息 -->
    <div class="goods-info" v-if="goodsInfo">
      <div class="goods-name">{{ goodsInfo.nxGoodsName }}</div>
    </div>

    <!-- 第一步：选择一级和二级分类 -->
    <div v-if="step === 1" class="step-container">
      <div class="step-title">选择一级分类</div>
      <div class="category-list">
        <div
          v-for="(greatGrand, greatGrandIndex) in treeData"
          :key="greatGrand.nxGoodsId"
          class="category-item"
        >
          <!-- 一级分类 -->
          <div
            class="category-level-1"
            @click="toggleGreatGrand(greatGrandIndex)"
          >
            <span class="category-index">{{ greatGrandIndex + 1 }}</span>
            <span class="category-name">{{ greatGrand.nxGoodsName }}</span>
            <el-icon class="expand-icon" :class="{ 'is-expanded': openGreatGrandIndex === greatGrandIndex }">
              <ArrowDown />
            </el-icon>
          </div>

          <!-- 二级分类列表 -->
          <div
            v-if="openGreatGrandIndex === greatGrandIndex"
            class="category-level-2-list"
          >
            <div
              v-for="(grand, grandIndex) in greatGrand.nxGoodsEntityList"
              :key="grand.nxGoodsId"
              class="category-level-2"
              @click="selectGrand(grand)"
            >
              <span class="category-index">{{ grandIndex + 1 }}.</span>
              <span class="category-name">{{ grand.nxGoodsName }}</span>
              <el-icon class="arrow-icon"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 第二步：选择三级分类 -->
    <div v-if="step === 2" class="step-container">
      <div class="step-title">选择三级分类</div>
      
      <!-- 搜索框 -->
      <div class="search-bar">
        <el-input
          v-model="searchStr"
          placeholder="搜索：商品名称、品牌或规格重量"
          clearable
          @clear="handleClearSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
      
      <div class="category-list" v-loading="loading">
        <div
          v-for="(father, index) in filteredFatherList"
          :key="father.nxGoodsId"
          class="category-item category-level-3"
          @click="selectFather(father)"
        >
          <span class="category-index">{{ index + 1 }}</span>
          <span class="category-name">{{ father.nxGoodsName }}</span>
          <el-icon class="select-icon"><Check /></el-icon>
        </div>
        <div v-if="filteredFatherList.length === 0 && !loading" class="empty-tip">
          {{ searchStr ? '未找到匹配的三级分类' : '暂无三级分类' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, ArrowDown, ArrowRight, Check, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getiBook } from '@/api/ibook'
import { getiBookFatherGoodsAndInitPage } from '@/api/distributer'
import { exchangeNxGoodsToGrandId } from '@/api/ibook'

const router = useRouter()
const route = useRoute()

const step = ref(1) // 1: 选择一级分类, 2: 选择三级分类
const goodsInfo = ref(null)
const treeData = ref([])
const openGreatGrandIndex = ref(-1)
const selectedGrand = ref(null)
const fatherList = ref([])
const loading = ref(false)
const moveType = ref('moveToNewGrand') // moveToNewGrand: 父移, moveToNewFather: 品移
const changeId = ref(null) // 要移动的商品ID（用于品移）
const searchStr = ref('') // 搜索关键词

const pageTitle = computed(() => {
  return moveType.value === 'moveToNewFather' ? '品移' : '父移'
})

// 过滤后的三级分类列表
const filteredFatherList = computed(() => {
  if (!searchStr.value || !searchStr.value.trim()) {
    return fatherList.value
  }
  
  const keyword = searchStr.value.trim().toLowerCase()
  return fatherList.value.filter(father => {
    // 搜索商品名称
    const nameMatch = father.nxGoodsName && father.nxGoodsName.toLowerCase().includes(keyword)
    // 搜索品牌（如果有）
    const brandMatch = father.nxGoodsBrand && father.nxGoodsBrand.toLowerCase().includes(keyword)
    // 搜索规格重量（如果有）
    const standardWeightMatch = father.nxGoodsStandardWeight && 
      String(father.nxGoodsStandardWeight).toLowerCase().includes(keyword)
    
    return nameMatch || brandMatch || standardWeightMatch
  })
})

onMounted(() => {
  // 获取移动类型
  moveType.value = route.query.type || 'moveToNewGrand'
  changeId.value = route.query.changeId || null

  // 从路由参数或 localStorage 获取商品信息
  const goods = route.query.goods ? JSON.parse(decodeURIComponent(route.query.goods)) : null
  if (goods) {
    goodsInfo.value = goods
  } else {
    // 尝试从 localStorage 获取
    const storedGoods = localStorage.getItem('exchangeGoods')
    if (storedGoods) {
      goodsInfo.value = JSON.parse(storedGoods)
    }
  }

  // 如果是品移模式，必须有商品信息
  if (moveType.value === 'moveToNewFather' && !goodsInfo.value) {
    ElMessage.error('商品信息不存在')
    router.back()
    return
  }

  // 父移模式必须有商品信息
  if (moveType.value === 'moveToNewGrand' && !goodsInfo.value) {
    ElMessage.error('商品信息不存在')
    router.back()
    return
  }

  loadTreeData()
})

const loadTreeData = async () => {
  loading.value = true
  try {
    const res = await getiBook()
    if (res.result.code === 0) {
      treeData.value = res.result.data || []
    } else {
      ElMessage.error(res.result.msg || '加载分类数据失败')
    }
  } catch (error) {
    console.error('加载分类数据失败:', error)
    ElMessage.error('加载分类数据失败')
  } finally {
    loading.value = false
  }
}

const toggleGreatGrand = (index) => {
  if (openGreatGrandIndex.value === index) {
    openGreatGrandIndex.value = -1
  } else {
    openGreatGrandIndex.value = index
  }
}

const selectGrand = (grand) => {
  selectedGrand.value = grand
  loadFatherList(grand.nxGoodsId)
}

const loadFatherList = async (grandId) => {
  loading.value = true
  try {
    const res = await getiBookFatherGoodsAndInitPage(grandId)
    if (res.result.code === 0) {
      fatherList.value = res.result.data.fatherList || []
      step.value = 2
    } else {
      ElMessage.error(res.result.msg || '加载三级分类失败')
    }
  } catch (error) {
    console.error('加载三级分类失败:', error)
    ElMessage.error('加载三级分类失败')
  } finally {
    loading.value = false
  }
}

const selectFather = async (father) => {
  if (!selectedGrand.value) {
    ElMessage.error('数据不完整')
    return
  }

  // 如果是品移模式，跳转到商品列表页面
  if (moveType.value === 'moveToNewFather') {
    if (!goodsInfo.value || !changeId.value) {
      ElMessage.error('商品信息不完整')
      return
    }
    
    // 跳转到目标三级分类的商品列表页面
    router.push({
      name: 'MoveGoodsList',
      query: {
        fatherId: father.nxGoodsId,
        fatherName: father.nxGoodsName,
        changeId: changeId.value,
        goods: encodeURIComponent(JSON.stringify(goodsInfo.value))
      }
    })
    return
  }

  // 父移模式：直接调用接口
  if (!goodsInfo.value) {
    ElMessage.error('数据不完整')
    return
  }

  loading.value = true
  try {
    const data = {
      changeId: goodsInfo.value.nxGoodsId,
      toGrandId: selectedGrand.value.nxGoodsId,
      sort: father.nxGoodsSort || 0
    }

    const res = await exchangeNxGoodsToGrandId(data)
    if (res.result.code === 0) {
      ElMessage.success('移动成功')
      // 返回上一页
      setTimeout(() => {
        router.back()
      }, 1000)
    } else {
      ElMessage.error(res.result.msg || '移动失败')
    }
  } catch (error) {
    console.error('移动商品失败:', error)
    ElMessage.error('移动失败')
  } finally {
    loading.value = false
  }
}

const handleClearSearch = () => {
  searchStr.value = ''
}

const goBack = () => {
  if (step.value === 2) {
    step.value = 1
    selectedGrand.value = null
    fatherList.value = []
    searchStr.value = ''
  } else {
    router.back()
  }
}
</script>

<style scoped>
.move-goods-page {
  min-height: 100vh;
  height: 100vh;
  background: #f5f7fa;
  padding-bottom: 40px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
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
  padding: 15px 20px;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.goods-name {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  text-align: center;
}

.step-container {
  background: #fff;
  margin: 20px;
  margin-bottom: 40px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  padding-bottom: 30px;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.step-title {
  font-size: 18px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.search-bar {
  margin-bottom: 15px;
}

.category-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow-y: auto;
}

.category-item {
  margin-bottom: 10px;
}

.category-level-1 {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.category-level-1:hover {
  background: #ecf5ff;
}

.category-level-1 .category-index {
  min-width: 30px;
  color: #909399;
  font-weight: 500;
}

.category-level-1 .category-name {
  flex: 1;
  font-size: 18px;
  color: #303133;
}

.expand-icon {
  transition: transform 0.3s;
  color: #909399;
}

.expand-icon.is-expanded {
  transform: rotate(180deg);
}

.category-level-2-list {
  margin-left: 20px;
  margin-top: 10px;
}

.category-level-2 {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.category-level-2:hover {
  background: #f5f7fa;
  border-color: #409eff;
}

.category-level-2 .category-index {
  min-width: 30px;
  color: #909399;
}

.category-level-2 .category-name {
  flex: 1;
  font-size: 16px;
  color: #606266;
}

.arrow-icon {
  color: #c0c4cc;
  font-size: 20px;
}

.category-level-3 {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.category-level-3:hover {
  background: #ecf5ff;
  border-color: #409eff;
}

.category-level-3 .category-index {
  min-width: 30px;
  color: #909399;
  font-weight: 500;
}

.category-level-3 .category-name {
  flex: 1;
  font-size: 17px;
  color: #303133;
}

.select-icon {
  color: #409eff;
  font-size: 22px;
}

.empty-tip {
  text-align: center;
  padding: 40px 20px;
  color: #909399;
  font-size: 16px;
}
</style>
