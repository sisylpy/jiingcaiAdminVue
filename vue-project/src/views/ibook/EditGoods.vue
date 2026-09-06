<template>
  <div class="edit-goods-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">修改商品</h2>
      <div></div>
    </div>

    <!-- 表单区域 -->
    <div class="form-container" v-loading="loading">
      <el-form :model="form" label-width="120px" label-position="left">
        <!-- 类别（只读） -->
        <el-form-item label="类别">
          <el-input v-model="categoryName" disabled />
        </el-form-item>

        <!-- 商品名称（必填） -->
        <el-form-item label="商品名称" required>
          <el-input
            v-model="form.nxGoodsName"
            placeholder="请输入商品名称"
            @blur="validateForm"
          />
        </el-form-item>

        <!-- 规格和规格重量 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格" required>
              <el-input
                v-model="form.nxGoodsStandardname"
                placeholder="请输入规格"
                @blur="validateForm"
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

        <!-- 外包装数量 -->
        <el-form-item label="外包装数量">
          <el-input
            v-model.number="form.nxGoodsItemsPerCarton"
            type="number"
            placeholder="请输入外包装数量"
          />
        </el-form-item>

        <!-- 外包装名称 -->
        <el-form-item label="外包装名称">
          <el-input
            v-model="form.nxGoodsCartonUnit"
            placeholder="请输入外包装名称"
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

        <!-- 排序、主商品和隐藏 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input
                v-model.number="form.nxGoodsSonsSort"
                type="number"
                placeholder="请输入排序"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="主商品">
              <el-switch
                v-model="form.nxGoodsIsOldestSon"
                :active-value="1"
                :inactive-value="0"
                active-text="是"
                inactive-text="否"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="隐藏">
              <el-switch
                v-model="form.nxGoodsIsHidden"
                :active-value="1"
                :inactive-value="0"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 底部操作按钮 -->
    <div class="action-bar">
      <el-button
        type="danger"
        @click="handleDelete"
        :loading="deleting"
      >
        删除商品
      </el-button>
      <el-button
        type="primary"
        @click="handleSave"
        :loading="saving"
        :disabled="!canSave"
      >
        修改并更新配送商品
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getNxGoodsInfo, editNxGoods, deleteGoodsWithFather } from '@/api/ibook'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const canSave = ref(false)

const categoryName = ref('')
const originalGoods = ref(null) // 保存完整的原始商品数据
const form = ref({
  nxGoodsId: null,
  nxGoodsName: '',
  nxGoodsStandardname: '',
  nxGoodsStandardWeight: '',
  nxGoodsItemsPerCarton: '',
  nxGoodsCartonUnit: '',
  nxGoodsBrand: '',
  nxGoodsDetail: '',
  nxGoodsPlace: '',
  nxGoodsSonsSort: '',
  nxGoodsIsOldestSon: 0,
  nxGoodsIsHidden: 0
})

onMounted(() => {
  const goodsId = route.query.id || route.query.goodsId
  if (goodsId) {
    loadGoodsInfo(goodsId)
  } else {
    ElMessage.error('商品ID不能为空')
    router.back()
  }
})

const loadGoodsInfo = async (goodsId) => {
  loading.value = true
  try {
    const res = await getNxGoodsInfo(goodsId)
    if (res.result.code === 0) {
      const goods = res.result.data
      // 保存完整的原始商品数据
      originalGoods.value = JSON.parse(JSON.stringify(goods))
      
      // 填充表单数据（用于显示和编辑）
      form.value = {
        nxGoodsId: goods.nxGoodsId,
        nxGoodsName: goods.nxGoodsName || '',
        nxGoodsStandardname: goods.nxGoodsStandardname || '',
        nxGoodsStandardWeight: goods.nxGoodsStandardWeight || '',
        nxGoodsItemsPerCarton: goods.nxGoodsItemsPerCarton || '',
        nxGoodsCartonUnit: goods.nxGoodsCartonUnit || '',
        nxGoodsBrand: goods.nxGoodsBrand || '',
        nxGoodsDetail: goods.nxGoodsDetail || '',
        nxGoodsPlace: goods.nxGoodsPlace || '',
        nxGoodsSonsSort: goods.nxGoodsSonsSort || '',
        nxGoodsIsOldestSon: goods.nxGoodsIsOldestSon || 0,
        nxGoodsIsHidden: goods.nxGoodsIsHidden || 0
      }
      // 设置类别名称
      if (goods.grandGoods) {
        categoryName.value = goods.grandGoods.nxGoodsName || ''
      }
      validateForm()
    } else {
      ElMessage.error(res.result.msg || '获取商品信息失败')
    }
  } catch (error) {
    console.error('加载商品信息失败:', error)
    ElMessage.error('获取商品信息失败')
  } finally {
    loading.value = false
  }
}

const validateForm = () => {
  canSave.value = !!(form.value.nxGoodsName && form.value.nxGoodsStandardname)
}

const handleSave = async () => {
  if (!canSave.value) {
    ElMessage.warning('请填写必填项（商品名称和规格）')
    return
  }

  if (!originalGoods.value) {
    ElMessage.error('商品数据未加载，请刷新页面重试')
    return
  }

  saving.value = true
  try {
    const goods = originalGoods.value
    
    // 构建完整的商品数据对象，包含所有必需字段
    // 辅助函数：将空字符串或只包含空格的字符串转换为 null
    const toNullIfEmpty = (value) => {
      if (value === undefined || value === null) {
        return null
      }
      // 如果是字符串，去除首尾空格后检查是否为空
      if (typeof value === 'string') {
        const trimmed = value.trim()
        return trimmed === '' ? null : trimmed
      }
      return value
    }
    
    const goodsData = {
      // 基础字段
      nxGoodsId: goods.nxGoodsId,
      nxGoodsName: form.value.nxGoodsName,
      nxGoodsStandardname: form.value.nxGoodsStandardname,
      nxGoodsStandardWeight: toNullIfEmpty(form.value.nxGoodsStandardWeight),
      nxGoodsBrand: toNullIfEmpty(form.value.nxGoodsBrand),
      nxGoodsPlace: toNullIfEmpty(form.value.nxGoodsPlace),
      nxGoodsDetail: toNullIfEmpty(form.value.nxGoodsDetail),
      
      // 分类相关字段
      nxGoodsFatherId: goods.nxGoodsFatherId,
      nxGoodsGrandId: goods.nxGoodsGrandId,
      nxGoodsGreatGrandId: goods.nxGoodsGreatGrandId || null,
      
      // 排序和状态
      nxGoodsSort: goods.nxGoodsSort || null,
      // 如果表单中有值（包括0），使用表单值；否则使用原始值；如果都没有则为null
      // 注意：需要明确检查，不能使用 || 运算符，因为 0 和 '' 都是 falsy 值
      nxGoodsSonsSort: (form.value.nxGoodsSonsSort !== undefined && form.value.nxGoodsSonsSort !== '') 
        ? Number(form.value.nxGoodsSonsSort)
        : (goods.nxGoodsSonsSort !== undefined && goods.nxGoodsSonsSort !== null && goods.nxGoodsSonsSort !== '') 
          ? Number(goods.nxGoodsSonsSort) 
          : null,
      nxGoodsIsHidden: form.value.nxGoodsIsHidden !== undefined ? form.value.nxGoodsIsHidden : (goods.nxGoodsIsHidden || 0),
      nxGoodsIsOldestSon: form.value.nxGoodsIsOldestSon !== undefined ? form.value.nxGoodsIsOldestSon : (goods.nxGoodsIsOldestSon || 0),
      
      // 包装相关
      nxGoodsItemsPerCarton: form.value.nxGoodsItemsPerCarton || goods.nxGoodsItemsPerCarton || null,
      nxGoodsCartonUnit: form.value.nxGoodsCartonUnit || goods.nxGoodsCartonUnit || null,
      nxGoodsQuantityDays: goods.nxGoodsQuantityDays || null,
      
      // 其他字段（如果有）
      nxGoodsPinyin: goods.nxGoodsPinyin || null,
      nxGoodsPy: goods.nxGoodsPy || null,
      nxGoodsFile: goods.nxGoodsFile || null,
      nxGoodsFileLarge: goods.nxGoodsFileLarge || null
    }

    // 移除嵌套对象（如 grandGoods），只保留商品本身的字段
    const cleanData = {}
    Object.keys(goodsData).forEach(key => {
      // 排除嵌套对象，但保留 null 值（用于删除字段）
      if (key !== 'grandGoods' && key !== 'fatherGoods' && 
          (typeof goodsData[key] !== 'object' || goodsData[key] === null || Array.isArray(goodsData[key]))) {
        cleanData[key] = goodsData[key]
      }
    })

    console.log('发送的商品数据:', cleanData)
    const res = await editNxGoods(cleanData)
    if (res.result.code === 0) {
      ElMessage.success('修改成功')
      // 返回上一页
      setTimeout(() => {
        router.back()
      }, 1000)
    } else {
      ElMessage.error(res.result.msg || '修改失败')
    }
  } catch (error) {
    console.error('修改商品失败:', error)
    ElMessage.error('修改失败')
  } finally {
    saving.value = false
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个商品吗？删除后无法恢复！',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    deleting.value = true
    const res = await deleteGoodsWithFather(form.value.nxGoodsId)
    if (res.result.code === 0) {
      ElMessage.success('删除成功')
      // 返回上一页
      setTimeout(() => {
        router.back()
      }, 1000)
    } else {
      ElMessage.error(res.result.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除商品失败:', error)
      ElMessage.error('删除失败')
    }
  } finally {
    deleting.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.edit-goods-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 80px;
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

.form-container {
  background: #fff;
  margin: 20px;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 15px;
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
}

.action-bar .el-button {
  flex: 1;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-input__inner) {
  font-size: 16px;
}
</style>
