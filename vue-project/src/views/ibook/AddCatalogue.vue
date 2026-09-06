<template>
  <div class="add-catalogue-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">新增三级分类</h2>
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
            placeholder="请输入三级分类名称"
            @input="checkCanSave"
          />
        </el-form-item>

        <!-- 规格（必填） -->
        <el-form-item label="规格" required>
          <el-input
            v-model="form.nxGoodsStandardname"
            placeholder="请输入规格"
            @input="checkCanSave"
          />
        </el-form-item>

        <!-- 规格重量 -->
        <el-form-item label="规格重量">
          <el-input
            v-model="form.nxGoodsStandardWeight"
            placeholder="请输入规格重量"
          />
        </el-form-item>

        <!-- 品牌 -->
        <el-form-item label="品牌">
          <el-input
            v-model="form.nxGoodsBrand"
            placeholder="请输入品牌"
          />
        </el-form-item>

        <!-- 说明/详情 -->
        <el-form-item label="说明">
          <el-input
            v-model="form.nxGoodsDetail"
            type="textarea"
            :rows="3"
            placeholder="请输入商品说明"
          />
        </el-form-item>

        <!-- 产地 -->
        <el-form-item label="产地">
          <el-input
            v-model="form.nxGoodsPlace"
            placeholder="请输入产地"
          />
        </el-form-item>

        <!-- 外包装数量和外包装名称 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="外包装数量">
              <el-input
                v-model.number="form.nxGoodsItemsPerCarton"
                type="number"
                placeholder="请输入外包装数量"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="外包装名称">
              <el-input
                v-model="form.nxGoodsCartonUnit"
                placeholder="请输入外包装名称"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 排序 -->
        <el-form-item label="排序">
          <el-input
            v-model.number="form.nxGoodsSonsSort"
            type="number"
            placeholder="请输入排序"
          />
        </el-form-item>
      </el-form>

      <!-- 保存按钮 -->
      <div class="button-container">
        <el-button type="primary" :disabled="!canSave" :loading="saving" @click="handleSave">
          保存
        </el-button>
        <el-button @click="goBack">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { saveNxGoodsWithFather } from '@/api/ibook'

const router = useRouter()
const route = useRoute()

const grandId = ref(null)
const grandName = ref('')
const greatGrandId = ref(null)
const sort = ref(1)

const form = ref({
  nxGoodsName: '',
  nxGoodsStandardname: '',
  nxGoodsStandardWeight: '',
  nxGoodsBrand: '',
  nxGoodsPlace: '',
  nxGoodsDetail: '',
  nxGoodsItemsPerCarton: '',
  nxGoodsCartonUnit: '',
  nxGoodsSonsSort: ''
})

const canSave = ref(false)
const saving = ref(false)

onMounted(() => {
  // 从路由参数获取信息
  grandId.value = route.query.grandId
  grandName.value = route.query.grandName || ''
  greatGrandId.value = route.query.greatGrandId || null
  sort.value = Number(route.query.sort) || 1
  
  // 设置默认排序
  form.value.nxGoodsSonsSort = route.query.size || sort.value
})

const checkCanSave = () => {
  canSave.value = form.value.nxGoodsName.trim() !== '' && form.value.nxGoodsStandardname.trim() !== ''
}

const handleSave = async () => {
  if (!canSave.value) {
    ElMessage.warning('请填写必填项（商品名称和规格）')
    return
  }

  if (!grandId.value) {
    ElMessage.error('分类信息不完整')
    return
  }

  saving.value = true
  try {
    const data = {
      nxGoodsName: form.value.nxGoodsName,
      nxGoodsStandardname: form.value.nxGoodsStandardname,
      nxGoodsStandardWeight: form.value.nxGoodsStandardWeight || null,
      nxGoodsBrand: form.value.nxGoodsBrand || null,
      nxGoodsPlace: form.value.nxGoodsPlace || null,
      nxGoodsDetail: form.value.nxGoodsDetail || null,
      nxGoodsGrandId: grandId.value,
      nxGoodsIsOldestSon: 1, // 三级分类
      nxGoodsSort: sort.value,
      nxGoodsSonsSort: form.value.nxGoodsSonsSort || sort.value,
      nxGoodsGreatGrandId: greatGrandId.value || null,
      nxGoodsIsHidden: 0,
      nxGoodsQuantityDays: null,
      nxGoodsCartonUnit: form.value.nxGoodsCartonUnit || null,
      nxGoodsItemsPerCarton: form.value.nxGoodsItemsPerCarton || null
    }

    const res = await saveNxGoodsWithFather(data)
    if (res.result.code === 0 || res.result.code > -1) {
      // 检查是否有相同商品
      if (res.result.data && res.result.data.haveSame > 0) {
        ElMessage.warning('存在相同商品，请检查')
        console.log('相同商品列表:', res.result.data.arr)
      } else {
        ElMessage.success('添加成功')
        // 使用 localStorage 传递刷新信息，确保返回后能刷新
        console.log('添加三级分类成功，保存刷新标志，grandId:', grandId.value)
        // 保存新添加的三级分类信息，用于刷新后自动选中
        const refreshData = {
          grandId: grandId.value,
          newCatalogue: {
            nxGoodsName: form.value.nxGoodsName,
            nxGoodsStandardname: form.value.nxGoodsStandardname
          }
        }
        localStorage.setItem('refresh-catalogue-list', JSON.stringify(refreshData))
        // 同时触发事件（以防万一）
        const refreshEvent = new CustomEvent('refresh-catalogue-list', {
          detail: refreshData
        })
        window.dispatchEvent(refreshEvent)
        console.log('刷新事件已触发')
        // 使用 nextTick 确保事件处理完成后再返回
        await nextTick()
        setTimeout(() => {
          router.back()
        }, 200)
      }
    } else {
      ElMessage.error(res.result.msg || '添加失败')
    }
  } catch (error) {
    console.error('添加三级分类失败:', error)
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
.add-catalogue-page {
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
  margin: 0;
}

.form-container {
  flex: 1;
  padding: 20px;
  background: #fff;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.button-container {
  margin-top: 30px;
  display: flex;
  justify-content: center;
  gap: 15px;
}
</style>

