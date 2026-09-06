<template>
  <div class="admin-page">
    <div class="page-header">
      <h2>选择分销商</h2>
      <h3 class="prompt-link" @click="goToPromptManage">打开 prompt 管理</h3>
    </div>

    <!-- NX 分销商列表 -->
    <div class="distributor-section">
      <div class="section-title">NX 分销商</div>
      <div class="distributor-list">
        <div
          v-for="(item, index) in nxArr"
          :key="item.nxDistributerId"
          class="distributor-item"
          @click="selectNxDistributer(item)"
        >
          <div class="item-content">
            <span class="item-index">{{ index + 1 }}.</span>
            <span class="item-name">{{ item.nxDistributerName }}</span>
            <span class="item-id">ID: {{ item.nxDistributerId }}</span>
          </div>
          <div class="item-right">
            <span class="item-count">{{ item.linshiCount || 0 }}</span>
            <el-icon class="arrow-icon"><ArrowRight /></el-icon>
          </div>
        </div>
        <div v-if="nxArr.length === 0" class="empty-tip">暂无 NX 分销商</div>
      </div>
    </div>

    <!-- GB 分销商列表 -->
    <div class="distributor-section">
      <div class="section-title">GB 分销商</div>
      <div class="distributor-list">
        <div
          v-for="(item, index) in gbArr"
          :key="item.gbDistributerId"
          class="distributor-item"
          @click="selectGbDistributer(item)"
        >
          <div class="item-content">
            <span class="item-index">{{ index + 1 }}.</span>
            <span class="item-name">{{ item.gbDistributerName }}</span>
            <span class="item-id">ID: {{ item.gbDistributerId }}</span>
          </div>
          <div class="item-right">
            <span class="item-count">{{ item.linshiCout || 0 }}</span>
            <el-icon class="arrow-icon"><ArrowRight /></el-icon>
          </div>
        </div>
        <div v-if="gbArr.length === 0" class="empty-tip">暂无 GB 分销商</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'
import { getLinshiAll } from '@/api/distributer'
import { useIbookStore } from '@/stores/ibook'
import { ElMessage } from 'element-plus'

const router = useRouter()
const ibookStore = useIbookStore()

const nxArr = ref([])
const gbArr = ref([])

onMounted(() => {
  loadDistributers()
})

const loadDistributers = async () => {
  try {
    const res = await getLinshiAll()
    if (res.result.code === 0) {
      nxArr.value = res.result.data.nxArr || []
      gbArr.value = res.result.data.gbArr || []
    } else {
      ElMessage.error(res.result.msg || '获取分销商列表失败')
    }
  } catch (error) {
    console.error('加载分销商列表失败:', error)
    ElMessage.error('获取分销商列表失败')
  }
}

const selectNxDistributer = (item) => {
  // 清除 GB 分销商信息
  localStorage.removeItem('gbDisInfo')
  // 存储 NX 分销商信息
  localStorage.setItem('disInfo', JSON.stringify(item))
  // 更新 store
  ibookStore.setDisInfo(item)
  // 跳转到 ibook 页面（使用路由名称，自动处理 base path）
  router.push({ name: 'Ibook' })
}

const selectGbDistributer = (item) => {
  // 清除 NX 分销商信息
  localStorage.removeItem('disInfo')
  // 存储 GB 分销商信息
  localStorage.setItem('gbDisInfo', JSON.stringify(item))
  // 更新 store
  ibookStore.setGbDisInfo(item)
  // 跳转到 ibook 页面（使用路由名称，自动处理 base path）
  router.push({ name: 'Ibook' })
}

const goToPromptManage = () => {
  router.push({ name: 'PromptManage' })
}
</script>

<style scoped>
.admin-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  height: 100vh;
  overflow-y: auto;
  box-sizing: border-box;
}

.page-header {
  margin-bottom: 30px;
  text-align: center;
}

.page-header h2 {
  font-size: 26px;
  color: #303133;
  margin: 0;
}

.prompt-link {
  font-size: 18px;
  color: #409eff;
  cursor: pointer;
  margin-top: 10px;
  transition: color 0.3s;
}

.prompt-link:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.distributor-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #409eff;
}

.distributor-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.distributor-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.distributor-item:hover {
  background: #f5f7fa;
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

.item-content {
  display: flex;
  align-items: center;
  gap: 15px;
  flex: 1;
}

.item-index {
  color: #909399;
  min-width: 30px;
}

.item-name {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.item-id {
  color: #909399;
  font-size: 16px;
}

.item-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.item-count {
  color: #409eff;
  font-weight: 500;
}

.arrow-icon {
  color: #c0c4cc;
  font-size: 20px;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 16px;
}
</style>

