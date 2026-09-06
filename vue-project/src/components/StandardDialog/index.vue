<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑订货单位' : '添加订货单位'"
    width="500px"
    :before-close="handleClose"
  >
    <div class="standard-dialog-content">
      <div class="goods-info">
        <span class="label">商品名称：</span>
        <span class="value">{{ goodsName }}</span>
      </div>
      
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="订货单位" prop="standardName">
          <el-input
            v-model="form.standardName"
            placeholder="请输入订货单位"
            maxlength="50"
            show-word-limit
            clearable
            @keyup.enter="handleConfirm"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button v-if="isEdit" type="danger" @click="handleDelete" :loading="deleting">
          删除
        </el-button>
        <div style="flex: 1;"></div>
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  goods: {
    type: Object,
    default: null
  },
  standard: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success', 'delete'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.standard)
const goodsName = computed(() => props.goods?.nxGoodsName || '')

const form = ref({
  standardName: ''
})

const formRef = ref(null)
const loading = ref(false)
const deleting = ref(false)

const rules = {
  standardName: [
    { required: true, message: '请输入订货单位', trigger: 'blur' },
    { min: 1, max: 50, message: '订货单位长度在 1 到 50 个字符', trigger: 'blur' }
  ]
}

// 监听弹窗打开，初始化表单
watch(dialogVisible, (newVal) => {
  if (newVal) {
    if (props.standard) {
      // 编辑模式
      form.value.standardName = props.standard.nxStandardName || ''
    } else {
      // 添加模式
      form.value.standardName = ''
    }
    // 清空验证状态
    nextTick(() => {
      formRef.value?.clearValidate()
    })
  }
})

const handleConfirm = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    
    if (!props.goods) {
      ElMessage.warning('缺少商品信息')
      return
    }

    loading.value = true
    
    // 触发成功事件，让父组件处理保存逻辑
    emit('success', {
      goodsId: props.goods.nxGoodsId,
      standardName: form.value.standardName.trim(),
      standard: props.standard // 如果是编辑，传递原订货单位对象
    })
    
    // 关闭弹窗
    dialogVisible.value = false
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
}

const handleDelete = async () => {
  if (!props.standard) {
    ElMessage.warning('缺少订货单位信息')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除订货单位"${props.standard.nxStandardName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    deleting.value = true
    
    // 触发删除事件，让父组件处理删除逻辑
    emit('delete', {
      standardId: props.standard.nxStandardId,
      standard: props.standard
    })
    
    // 关闭弹窗
    dialogVisible.value = false
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  } finally {
    deleting.value = false
  }
}
</script>

<style scoped>
.standard-dialog-content {
  padding: 10px 0;
}

.goods-info {
  margin-bottom: 20px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.goods-info .label {
  color: #606266;
  font-size: 16px;
}

.goods-info .value {
  color: #303133;
  font-size: 16px;
  font-weight: 500;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
</style>

