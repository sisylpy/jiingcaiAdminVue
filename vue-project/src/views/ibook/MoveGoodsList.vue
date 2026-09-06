<template>
  <div class="move-goods-list-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">品移</h2>
      <div></div>
    </div>

    <!-- 要移动的商品信息 -->
    <div class="goods-info" v-if="exchangeGoods">
      <div class="goods-name">要移动的商品: {{ exchangeGoods.nxGoodsName }}</div>
    </div>

    <!-- 目标三级分类信息 -->
    <div class="target-info" v-if="fatherName">
      <div class="target-name">目标分类: {{ fatherName }}</div>
    </div>

    <!-- 商品列表 -->
    <div class="goods-list-container" v-loading="loading">
      <div
        v-for="(item, index) in goodsList"
        :key="item.nxGoodsId"
        class="goods-item"
      >
        <div class="goods-image-container">
          <img
            v-if="item.nxGoodsFile"
            :src="buildImageUrl(item.nxGoodsFile, imageBaseURL)"
            class="goods-image"
            alt="商品图片"
          />
          <div v-else class="goods-image-placeholder">无图片</div>
        </div>
        <div class="goods-content">
          <div class="goods-name-row">
            <span class="goods-index">{{ index + 1 }}.</span>
            <span class="brand" v-if="item.nxGoodsBrand">{{ item.nxGoodsBrand }}</span>
            <span class="name">{{ item.nxGoodsName }}</span>
            <el-icon v-if="item.nxGoodsIsOldestSon == '1'" class="icon" color="#67c23a">
              <Check />
            </el-icon>
            <el-icon v-if="item.nxGoodsIsHidden == '1'" class="icon" color="#909399">
              <Hide />
            </el-icon>
          </div>
          <div class="goods-spec">
            <span class="label">规格:</span>
            <span v-if="item.nxGoodsStandardWeight">{{ item.nxGoodsStandardWeight }}/</span>
            <span>{{ item.nxGoodsStandardname }}</span>
            <span v-if="item.nxGoodsDetail" class="detail">{{ item.nxGoodsDetail }}</span>
            <span v-if="item.nxGoodsPlace" class="place">产地: {{ item.nxGoodsPlace }}</span>
          </div>
        </div>
      </div>
      <div v-if="goodsList.length === 0 && !loading" class="empty-tip">
        暂无商品
      </div>
    </div>

    <!-- 移动按钮 -->
    <div class="move-button-container">
      <el-button
        type="primary"
        size="large"
        :loading="moving"
        @click="handleMove"
        class="move-button"
      >
        移动到这里
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Check, Hide } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { disGetIbookGoods } from '@/api/ibook'
import { exchangeNxGoodsFatherId } from '@/api/ibook'
import { useIbookStore } from '@/stores/ibook'
import apiConfig, { buildImageUrl } from '@/api/config'

const router = useRouter()
const route = useRoute()
const ibookStore = useIbookStore()

const exchangeGoods = ref(null)
const fatherId = ref(null)
const fatherName = ref('')
const goodsList = ref([])
const loading = ref(false)
const moving = ref(false)
const changeId = ref(null)
const imageBaseURL = apiConfig.imageBaseURL

onMounted(() => {
  // 从路由参数获取信息
  fatherId.value = route.query.fatherId
  fatherName.value = route.query.fatherName || ''
  changeId.value = route.query.changeId

  // 从路由参数或 localStorage 获取要移动的商品信息
  const goods = route.query.goods ? JSON.parse(decodeURIComponent(route.query.goods)) : null
  if (goods) {
    exchangeGoods.value = goods
  } else {
    // 尝试从 localStorage 获取
    const storedGoods = localStorage.getItem('exchangeGoods')
    if (storedGoods) {
      exchangeGoods.value = JSON.parse(storedGoods)
    }
  }

  if (!fatherId.value) {
    ElMessage.error('目标分类信息不存在')
    router.back()
    return
  }

  if (!changeId.value) {
    ElMessage.error('商品ID不存在')
    router.back()
    return
  }

  loadGoodsList()
})

const loadGoodsList = async () => {
  if (!fatherId.value) return

  loading.value = true
  try {
    const disId = ibookStore.disInfo?.nxDistributerId || ibookStore.gbDisInfo?.gbDistributerId
    if (!disId) {
      ElMessage.error('分销商信息不存在')
      return
    }

    const data = {
      limit: 100, // 获取更多商品
      page: 1,
      fatherId: fatherId.value,
      disId: disId
    }

    const res = await disGetIbookGoods(data)
    if (res.result.code === 0) {
      goodsList.value = res.result.page?.list || []
    } else {
      ElMessage.error(res.result.msg || '加载商品列表失败')
    }
  } catch (error) {
    console.error('加载商品列表失败:', error)
    ElMessage.error('加载商品列表失败')
  } finally {
    loading.value = false
  }
}

const handleMove = async () => {
  if (!changeId.value || !fatherId.value) {
    ElMessage.error('数据不完整')
    return
  }

  moving.value = true
  try {
    const data = {
      changeId: changeId.value,
      toFatherId: fatherId.value
    }

    const res = await exchangeNxGoodsFatherId(data)
    if (res.result.code === 0) {
      ElMessage.success('移动成功')
      // 返回上一页（可能需要返回多页）
      setTimeout(() => {
        // 返回到主页面（使用路由名称，自动处理 base path）
        router.push({ name: 'Ibook' })
      }, 1000)
    } else {
      ElMessage.error(res.result.msg || '移动失败')
    }
  } catch (error) {
    console.error('移动商品失败:', error)
    ElMessage.error('移动失败')
  } finally {
    moving.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.move-goods-list-page {
  min-height: 100vh;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}

.goods-info,
.target-info {
  padding: 15px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.goods-name,
.target-name {
  font-size: 16px;
  color: #303133;
}

.target-name {
  color: #409eff;
  font-weight: 500;
}

.goods-list-container {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
  padding-bottom: 100px; /* 为底部按钮留出空间 */
}

.goods-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #fff;
  border-radius: 4px;
  margin-bottom: 10px;
  border: 1px solid #e4e7ed;
}

.goods-image-container {
  flex-shrink: 0;
}

.goods-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.goods-image-placeholder {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #909399;
}

.goods-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.goods-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.goods-index {
  color: #909399;
  font-size: 16px;
}

.brand {
  color: #409eff;
  font-size: 16px;
  font-weight: 500;
}

.name {
  font-size: 16px;
  color: #303133;
  font-weight: 500;
}

.icon {
  font-size: 18px;
}

.goods-spec {
  font-size: 15px;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.label {
  color: #909399;
}

.detail {
  color: #909399;
}

.place {
  color: #909399;
}

.empty-tip {
  text-align: center;
  padding: 40px 20px;
  color: #909399;
  font-size: 16px;
}

.move-button-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.move-button {
  width: 100%;
  height: 44px;
}
</style>

