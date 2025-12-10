<template>
  <div class="replace-temp-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <span class="page-title">临时商品</span>
    </div>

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
            <span v-if="item.nxDgGoodsBrand" class="brand">{{ item.nxDgGoodsBrand }}</span>
            <span class="name">{{ item.nxDgGoodsName }}</span>
            <span class="standard">单位:{{ item.nxDgGoodsStandardname }}</span>
            <span v-if="item.nxDgGoodsDetail" class="detail">{{ item.nxDgGoodsDetail }}</span>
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

        <!-- 操作按钮 -->
        <div class="goods-actions">
          <!-- 如果有 goodsId，显示替换按钮 -->
          <el-button
            v-if="goodsId"
            size="small"
            type="primary"
            @click="handleExchange(item)"
          >
            替换
          </el-button>
          <!-- 如果没有 goodsId 且没有订单，显示删除按钮 -->
          <el-button
            v-else-if="!item.nxDepartmentOrdersEntities || item.nxDepartmentOrdersEntities.length === 0"
            size="small"
            type="danger"
            :icon="Delete"
            @click="handleDelete(item)"
          >
            删除
          </el-button>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && goodsList.length === 0" description="没有数据啦！" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDisLinshiGoods, exchangeDisGoods, delNxDisGoods } from '@/api/distributer'

const route = useRoute()
const router = useRouter()

const goodsId = ref(null)
const disId = ref(null)
const goodsList = ref([])
const loading = ref(false)

onMounted(() => {
  goodsId.value = route.query.goodsId
  disId.value = route.query.disId
  
  if (!disId.value) {
    ElMessage.error('缺少分销商ID')
    router.back()
    return
  }
  
  loadGoodsList()
})

// 加载临时商品列表
const loadGoodsList = async () => {
  if (!disId.value) return
  
  loading.value = true
  try {
    const res = await getDisLinshiGoods(disId.value)
    if (res.result.code === 0) {
      goodsList.value = res.result.data || []
    } else {
      ElMessage.error(res.result.msg || '获取商品失败')
      goodsList.value = []
    }
  } catch (error) {
    console.error('获取临时商品列表失败:', error)
    ElMessage.error('获取商品失败')
    goodsList.value = []
  } finally {
    loading.value = false
  }
}

// 替换商品
const handleExchange = async (item) => {
  if (!goodsId.value || !disId.value) {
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
      nxGoodsId: goodsId.value,
      lsGoodsId: item.nxDistributerGoodsId,
      disId: disId.value
    }

    const res = await exchangeDisGoods(data)
    if (res.result.code === 0) {
      ElMessage.success('替换成功')
      // 返回上一页并刷新商品列表
      window.dispatchEvent(new Event('refresh-goods-list'))
      router.back()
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
      loadGoodsList()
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

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.replace-temp-page {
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

.page-title {
  flex: 1;
  margin-left: 20px;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.goods-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.goods-item {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.goods-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.goods-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.goods-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 16px;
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
  margin-top: 8px;
  padding-left: 25px;
  display: flex;
  flex-direction: column;
  gap: 5px;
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

.goods-actions {
  display: flex;
  align-items: center;
  margin-left: 10px;
}
</style>
