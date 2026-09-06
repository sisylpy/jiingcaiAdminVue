<template>
  <el-dialog
    v-model="dialogVisible"
    title="商品排序"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="sort-dialog-content">
      <div class="sort-tip">
        <el-alert
          type="info"
          :closable="false"
          show-icon
        >
          <template #default>
            <div>排序规则：主商品排在第一位，然后按商品名称分组，相同名称的商品按规格重量从小到大排序</div>
          </template>
        </el-alert>
      </div>

      <div class="goods-table">
        <el-table
          :data="sortedGoodsList"
          stripe
          border
          style="width: 100%"
          :row-class-name="getRowClassName"
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="nxGoodsName" label="商品名称" min-width="200" />
          <el-table-column label="规格重量" width="120" align="center">
            <template #default="{ row }">
              <span v-if="row.nxGoodsStandardWeight">{{ row.nxGoodsStandardWeight }}</span>
              <span v-else class="text-gray">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="nxGoodsStandardname" label="规格单位" width="120" align="center">
            <template #default="{ row }">
              <span v-if="row.nxGoodsStandardname">{{ row.nxGoodsStandardname }}</span>
              <span v-else class="text-gray">-</span>
            </template>
          </el-table-column>
          <el-table-column label="主商品" width="80" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.nxGoodsIsOldestSon == '1'" type="success" size="small">主商品</el-tag>
              <span v-else class="text-gray">-</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          提交排序
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { updateSorts } from '@/api/ibook'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  goodsList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const submitting = ref(false)

// 将重量/体积字符串转换为统一的基础单位进行比较
// 返回对象：{ value: 数值, type: 'volume'|'weight'|'unknown' }
const convertToBaseUnit = (weightStr) => {
  if (!weightStr) {
    return null
  }
  
  const str = String(weightStr).trim()
  const numberMatch = str.match(/[\d.]+/)
  if (!numberMatch) {
    return null
  }
  
  const number = parseFloat(numberMatch[0])
  if (isNaN(number)) {
    return null
  }
  
  const unitMatch = str.match(/[a-zA-Z\u4e00-\u9fa5]+/)
  const unit = unitMatch ? unitMatch[0].toLowerCase() : ''
  
  // 体积单位：转换为毫升
  if (unit === 'l' || unit === '升') {
    return { value: number * 1000, type: 'volume' }
  } else if (unit === 'ml' || unit === '毫升') {
    return { value: number, type: 'volume' }
  }
  // 重量单位：转换为克
  else if (unit === 'kg' || unit === '千克' || unit === '公斤') {
    return { value: number * 1000, type: 'weight' }
  } else if (unit === 'g' || unit === '克') {
    return { value: number, type: 'weight' }
  }
  // 没有单位，尝试判断（通常数字小的可能是毫升或克）
  else if (!unit) {
    // 默认假设是体积单位（毫升），如果数字很大可能是重量（克）
    return { value: number, type: 'unknown' }
  } else {
    return null
  }
}

// 排序后的商品列表
const sortedGoodsList = computed(() => {
  if (!props.goodsList || props.goodsList.length === 0) {
    return []
  }

  // 分离主商品和非主商品
  const mainGoods = []
  const otherGoods = []

  props.goodsList.forEach(goods => {
    if (goods.nxGoodsIsOldestSon == '1') {
      mainGoods.push(goods)
    } else {
      otherGoods.push(goods)
    }
  })

  // 对非主商品进行排序：先按商品名称，再按规格重量/体积
  const sortedOtherGoods = [...otherGoods].sort((a, b) => {
    // 首先按商品名称排序（相同的排在一起）
    const nameA = a.nxGoodsName || ''
    const nameB = b.nxGoodsName || ''
    const nameCompare = nameA.localeCompare(nameB, 'zh-CN')
    
    if (nameCompare !== 0) {
      return nameCompare
    }
    
    // 商品名称相同，按规格重量/体积从小到大排序
    const unitA = convertToBaseUnit(a.nxGoodsStandardWeight)
    const unitB = convertToBaseUnit(b.nxGoodsStandardWeight)
    
    if (unitA == null && unitB == null) {
      return 0
    }
    if (unitA == null) {
      return 1
    }
    if (unitB == null) {
      return -1
    }
    
    // 如果类型相同，直接比较数值
    if (unitA.type === unitB.type) {
      return unitA.value - unitB.value
    }
    
    // 如果类型不同，优先按类型排序（体积在前，重量在后）
    if (unitA.type === 'volume' && unitB.type === 'weight') {
      return -1
    }
    if (unitA.type === 'weight' && unitB.type === 'volume') {
      return 1
    }
    
    // 其他情况按数值比较
    return unitA.value - unitB.value
  })

  // 主商品排在第一位，然后是非主商品
  return [...mainGoods, ...sortedOtherGoods]
})

// 获取商品ID数组（按排序后的顺序）
const getGoodsIds = () => {
  return sortedGoodsList.value.map(goods => goods.nxGoodsId).filter(id => id != null)
}

// 表格行样式
const getRowClassName = ({ row, rowIndex }) => {
  if (row.nxGoodsIsOldestSon == '1') {
    return 'main-goods-row'
  }
  return ''
}

// 提交排序
const handleSubmit = async () => {
  const ids = getGoodsIds()
  
  if (ids.length === 0) {
    ElMessage.warning('没有可排序的商品')
    return
  }

  submitting.value = true
  try {
    const response = await updateSorts(ids)
    if (response && response.result && response.result.code === 0) {
      ElMessage.success('排序保存成功')
      emit('success')
      handleClose()
    } else {
      ElMessage.error(response?.result?.msg || '排序保存失败')
    }
  } catch (error) {
    console.error('提交排序失败:', error)
    ElMessage.error('排序保存失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
}
</script>

<style scoped>
.sort-dialog-content {
  padding: 10px 0;
}

.sort-tip {
  margin-bottom: 20px;
}

.goods-table {
  max-height: 500px;
  overflow-y: auto;
}

.text-gray {
  color: #909399;
}

:deep(.main-goods-row) {
  background-color: #f0f9ff;
}

:deep(.main-goods-row:hover > td) {
  background-color: #e0f2fe !important;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
