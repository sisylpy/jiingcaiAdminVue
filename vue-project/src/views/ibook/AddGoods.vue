<template>
  <div class="add-goods-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">新商品</h2>
      <div></div>
    </div>

    <!-- 表单内容 -->
    <div class="form-container">
      <el-form :model="form" label-width="120px" label-position="left">
        <!-- 类别（只读） -->
        <el-form-item label="类别">
          <el-input :value="grandName" disabled />
        </el-form-item>

        <!-- 商品名称（必填） -->
        <el-form-item label="商品名称" required>
          <el-input
            v-model="form.nxGoodsName"
            placeholder="请输入商品名称"
            @input="checkCanSave"
          />
        </el-form-item>

        <!-- 规格和规格重量 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格" required>
              <el-input
                v-model="form.nxGoodsStandardname"
                placeholder="请输入规格"
                @input="checkCanSave"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格重量">
              <el-input
                v-model="form.nxGoodsStandardWeight"
                placeholder="请输入规格重量"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 外包装数量和外包装名称 -->
        <el-form-item label="外包装数量">
          <el-input
            v-model="form.nxGoodsItemsPerCarton"
            type="number"
            placeholder="请输入外包装数量"
          />
        </el-form-item>

        <el-form-item label="外包装名称">
          <el-input
            v-model="form.nxGoodsCartonUnit"
            placeholder="请输入外包装名称（如：箱）"
          />
        </el-form-item>

        <!-- 品牌 -->
        <el-form-item label="品牌">
          <el-input
            v-model="form.nxGoodsBrand"
            placeholder="请输入品牌"
          />
        </el-form-item>

        <!-- 排序和隐藏 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input
                v-model="form.nxGoodsSonsSort"
                type="number"
                placeholder="排序号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隐藏">
              <el-switch v-model="form.nxGoodsIsHidden" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 底部按钮 -->
    <div class="bottom-bar">
      <el-button type="primary" :disabled="!canSave" @click="handleSave" :loading="saving">
        添加
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { saveNxGoods } from '@/api/ibook'
import { useIbookStore } from '@/stores/ibook'

const router = useRouter()
const route = useRoute()
const ibookStore = useIbookStore()

const form = ref({
  nxGoodsName: '',
  nxGoodsStandardname: '',
  nxGoodsStandardWeight: '',
  nxGoodsBrand: '',
  nxGoodsItemsPerCarton: '',
  nxGoodsCartonUnit: '',
  nxGoodsSonsSort: 1,
  nxGoodsIsHidden: 0
})

const canSave = ref(false)
const saving = ref(false)
const grandName = ref('')
const fatherId = ref(null)
const grandId = ref(null)
const greatGrandId = ref(null)
const sort = ref(1)

onMounted(() => {
  // 从路由参数获取信息
  fatherId.value = route.query.fatherId
  // 如果 grandId 是 'null' 字符串、空字符串或 undefined，转换为 null
  grandId.value = (route.query.grandId && route.query.grandId !== 'null' && route.query.grandId !== '') ? route.query.grandId : null
  greatGrandId.value = (route.query.greatGrandId && route.query.greatGrandId !== 'null' && route.query.greatGrandId !== '') ? route.query.greatGrandId : null
  grandName.value = route.query.grandName || ''
  sort.value = parseInt(route.query.sort) || 1

  // 计算排序号（默认是当前商品列表长度 + 1）
  const size = parseInt(route.query.size) || 1
  form.value.nxGoodsSonsSort = size

  if (!fatherId.value) {
    ElMessage.error('缺少必要参数')
    router.back()
  }
})

const checkCanSave = () => {
  // 商品名称和规格是必填项
  canSave.value = !!(form.value.nxGoodsName && form.value.nxGoodsStandardname)
}

const handleSave = async () => {
  if (!canSave.value) {
    ElMessage.warning('请填写必填项（商品名称和规格）')
    return
  }

  saving.value = true
  try {
    const data = {
      nxGoodsFatherId: fatherId.value,
      nxGoodsName: form.value.nxGoodsName,
      nxGoodsStandardname: form.value.nxGoodsStandardname,
      nxGoodsStandardWeight: form.value.nxGoodsStandardWeight || null,
      nxGoodsBrand: form.value.nxGoodsBrand || null,
      nxGoodsPlace: null,
      nxGoodsDetail: null,
      nxGoodsGrandId: grandId.value || null, // 如果为空字符串，转换为 null
      nxGoodsIsOldestSon: 0, // 四级商品
      nxGoodsSort: sort.value,
      nxGoodsSonsSort: form.value.nxGoodsSonsSort || 1,
      nxGoodsIsHidden: form.value.nxGoodsIsHidden || 0,
      nxGoodsGreatGrandId: (greatGrandId.value && greatGrandId.value !== '') ? greatGrandId.value : null, // 如果为空字符串，转换为 null
      nxGoodsQuantityDays: null,
      nxGoodsCartonUnit: form.value.nxGoodsCartonUnit || null,
      nxGoodsItemsPerCarton: form.value.nxGoodsItemsPerCarton || null
    }

    const res = await saveNxGoods(data)
    if (res.result.code === 0) {
      // 检查是否有相同商品
      if (res.result.data && res.result.data.haveSame > 0) {
        // TODO: 显示相同商品提示弹窗
        ElMessage.warning('存在相同商品，请检查')
        console.log('相同商品列表:', res.result.data.arr)
      } else {
        ElMessage.success('添加成功')
        // 触发刷新商品列表事件
        window.dispatchEvent(new CustomEvent('refresh-goods-list'))
        setTimeout(() => {
          router.back()
        }, 500)
      }
    } else {
      ElMessage.error(res.result.msg || '添加失败')
    }
  } catch (error) {
    console.error('添加商品失败:', error)
    ElMessage.error('添加失败')
  } finally {
    saving.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.add-goods-page {
  min-height: 100vh;
  background: #f5f7fa;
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

.form-container {
  flex: 1;
  padding: 20px;
  background: #fff;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.bottom-bar {
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: flex-end;
}

.bottom-bar .el-button {
  min-width: 120px;
}
</style>
