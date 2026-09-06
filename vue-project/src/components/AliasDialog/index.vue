<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑别名' : '添加别名'"
    width="500px"
    :before-close="handleClose"
  >
    <div class="alias-dialog-content">
      <div class="goods-info">
        <span class="label">商品名称：</span>
        <span class="value">{{ goodsName }}</span>
      </div>
      
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="别名" prop="aliasName">
          <el-input
            v-model="form.aliasName"
            placeholder="请输入别名"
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
  alias: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success', 'delete'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.alias)
const goodsName = computed(() => props.goods?.nxGoodsName || '')

const form = ref({
  aliasName: ''
})

const formRef = ref(null)
const loading = ref(false)
const deleting = ref(false)

const rules = {
  aliasName: [
    { required: true, message: '请输入别名', trigger: 'blur' },
    { min: 1, max: 50, message: '别名长度在 1 到 50 个字符', trigger: 'blur' }
  ]
}

// 监听弹窗打开，初始化表单
watch(dialogVisible, (newVal) => {
  if (newVal) {
    if (props.alias) {
      // 编辑模式
      form.value.aliasName = props.alias.nxAliasName || ''
    } else {
      // 添加模式
      form.value.aliasName = ''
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
      aliasName: form.value.aliasName.trim(),
      alias: props.alias // 如果是编辑，传递原别名对象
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
  if (!props.alias) {
    ElMessage.warning('缺少别名信息')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除别名"${props.alias.nxAliasName}"吗？`,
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
      aliasId: props.alias.nxAliasId,
      alias: props.alias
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
.alias-dialog-content {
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

