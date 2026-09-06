<template>
  <div class="prompt-manage-page">
    <!-- 左侧：Prompt 列表 -->
    <div class="left-panel">
      <div class="panel-header">
        <el-button type="primary" @click="handleAddPrompt">
          <el-icon><Plus /></el-icon>
          添加 Prompt
        </el-button>
      </div>
      <div class="prompt-list">
        <div
          v-for="item in promptList"
          :key="item.nxPromptId"
          class="prompt-item"
          :class="{ active: selectedPrompt?.nxPromptId === item.nxPromptId }"
          @click="selectPrompt(item)"
        >
          <div class="prompt-name">{{ item.nxPromptName || item.nxPromptKey }}</div>
        </div>
        <div v-if="promptList.length === 0" class="empty-tip">暂无 Prompt</div>
      </div>
    </div>

    <!-- 右侧：Prompt 内容编辑 -->
    <div class="right-panel">
      <div v-if="!selectedPrompt" class="empty-content">
        <el-empty description="请从左侧选择一个 Prompt" />
      </div>
      <div v-else class="content-editor">
        <div class="editor-header">
          <div class="header-left">
            <h3>{{ selectedPrompt.nxPromptName || selectedPrompt.nxPromptKey }}</h3>
            <el-tag :type="selectedPrompt.nxPromptStatus === 1 ? 'success' : 'info'" size="default">
              {{ selectedPrompt.nxPromptStatus === 1 ? '启用' : '禁用' }}
            </el-tag>
          </div>
          <div class="editor-actions">
            <el-switch
              v-model="currentStatus"
              active-text="启用"
              inactive-text="禁用"
              @change="handleStatusChange"
            />
            <el-button type="primary" @click="handleSave" :loading="saving">
              保存
            </el-button>
          </div>
        </div>
        <div class="editor-form">
          <el-form :model="formData" label-width="120px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="Prompt Key">
                  <el-input v-model="formData.nxPromptKey" placeholder="如：OCR_IMAGE" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="Prompt 名称">
                  <el-input v-model="formData.nxPromptName" placeholder="显示名称" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="分类">
                  <el-input v-model="formData.nxPromptCategory" placeholder="如：OCR" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="API 路径">
                  <el-input v-model="formData.nxPromptApiPath" placeholder="如：/api/ocr/recognizeOrder" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="描述">
              <el-input
                v-model="formData.nxPromptDescription"
                type="textarea"
                :rows="3"
                placeholder="描述说明"
              />
            </el-form-item>
            <el-form-item label="Prompt 内容">
              <el-input
                v-model="formData.nxPromptContent"
                type="textarea"
                :rows="20"
                placeholder="请输入 Prompt 内容"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 添加 Prompt 对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="添加 Prompt"
      width="600px"
      @close="resetAddForm"
    >
      <el-form :model="addFormData" label-width="120px">
        <el-form-item label="Prompt Key" required>
          <el-input v-model="addFormData.nxPromptKey" placeholder="如：OCR_IMAGE" />
        </el-form-item>
        <el-form-item label="Prompt 名称">
          <el-input v-model="addFormData.nxPromptName" placeholder="显示名称" />
        </el-form-item>
        <el-form-item label="Prompt 内容" required>
          <el-input
            v-model="addFormData.nxPromptContent"
            type="textarea"
            :rows="10"
            placeholder="请输入 Prompt 内容"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="addFormData.nxPromptCategory" placeholder="如：OCR" />
        </el-form-item>
        <el-form-item label="API 路径">
          <el-input v-model="addFormData.nxPromptApiPath" placeholder="如：/api/ocr/recognizeOrder" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="addFormData.nxPromptDescription"
            type="textarea"
            :rows="3"
            placeholder="描述说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmAdd" :loading="adding">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getOcrPrompts, addPrompt, setPromptStatus } from '@/api/prompt'

const promptList = ref([])
const selectedPrompt = ref(null)
const currentStatus = ref(true)
const saving = ref(false)
const addDialogVisible = ref(false)
const adding = ref(false)

const formData = ref({
  nxPromptId: null,
  nxPromptKey: '',
  nxPromptName: '',
  nxPromptContent: '',
  nxPromptCategory: '',
  nxPromptApiPath: '',
  nxPromptDescription: ''
})

const addFormData = ref({
  nxPromptKey: '',
  nxPromptName: '',
  nxPromptContent: '',
  nxPromptCategory: 'OCR',
  nxPromptApiPath: '',
  nxPromptDescription: ''
})

// 加载 Prompt 列表
const loadPrompts = async () => {
  try {
    const res = await getOcrPrompts()
    console.log('getOcrPrompts 响应:', res) // 调试日志
    if (res.result.code === 0) {
      // 尝试多种可能的数据结构
      let list = []
      if (res.result.data && res.result.data.list) {
        // 数据在 data.list 下
        list = res.result.data.list
      } else if (res.result.list) {
        // 数据直接在 result.list 下
        list = res.result.list
      } else if (res.result.data && Array.isArray(res.result.data)) {
        // data 本身就是数组
        list = res.result.data
      } else if (Array.isArray(res.result)) {
        // result 本身就是数组（不太可能，但兼容一下）
        list = res.result
      }
      promptList.value = list
      // 如果有选中的 prompt，更新选中状态
      if (selectedPrompt.value) {
        const updated = promptList.value.find(
          item => item.nxPromptId === selectedPrompt.value.nxPromptId
        )
        if (updated) {
          selectedPrompt.value = updated
          currentStatus.value = updated.nxPromptStatus === 1
          updateFormData(updated)
        }
      }
    } else {
      ElMessage.error(res.result.msg || '获取 Prompt 列表失败')
    }
  } catch (error) {
    console.error('加载 Prompt 列表失败:', error)
    ElMessage.error('获取 Prompt 列表失败')
  }
}

// 选择 Prompt
const selectPrompt = (item) => {
  selectedPrompt.value = item
  // 确保状态正确更新（转换为布尔值）
  currentStatus.value = item.nxPromptStatus === 1
  updateFormData(item)
}

// 更新表单数据
const updateFormData = (item) => {
  formData.value = {
    nxPromptId: item.nxPromptId,
    nxPromptKey: item.nxPromptKey || '',
    nxPromptName: item.nxPromptName || '',
    nxPromptContent: item.nxPromptContent || '',
    nxPromptCategory: item.nxPromptCategory || '',
    nxPromptApiPath: item.nxPromptApiPath || '',
    nxPromptDescription: item.nxPromptDescription || ''
  }
}

// 状态改变
const handleStatusChange = async (value) => {
  if (!selectedPrompt.value) return
  
  const oldStatus = currentStatus.value
  const newStatus = value ? 1 : 0
  
  try {
    const res = await setPromptStatus(selectedPrompt.value.nxPromptId, newStatus)
    if (res.result.code === 0) {
      ElMessage.success('状态更新成功')
      // 更新本地状态
      selectedPrompt.value.nxPromptStatus = newStatus
      await loadPrompts()
      // 重新选中当前项，确保状态同步
      const updated = promptList.value.find(
        item => item.nxPromptId === selectedPrompt.value.nxPromptId
      )
      if (updated) {
        selectedPrompt.value = updated
        currentStatus.value = updated.nxPromptStatus === 1
      }
    } else {
      ElMessage.error(res.result.msg || '状态更新失败')
      // 回退到原来的状态
      currentStatus.value = oldStatus
    }
  } catch (error) {
    console.error('状态更新失败:', error)
    ElMessage.error('状态更新失败')
    // 回退到原来的状态
    currentStatus.value = oldStatus
  }
}

// 保存 Prompt（通过添加新版本的方式）
const handleSave = async () => {
  if (!formData.value.nxPromptKey || !formData.value.nxPromptContent) {
    ElMessage.warning('Prompt Key 和 Prompt 内容不能为空')
    return
  }

  saving.value = true
  try {
    const promptData = {
      nxPromptKey: formData.value.nxPromptKey,
      nxPromptName: formData.value.nxPromptName || '',
      nxPromptContent: formData.value.nxPromptContent,
      nxPromptCategory: formData.value.nxPromptCategory || 'OCR',
      nxPromptApiPath: formData.value.nxPromptApiPath || '',
      nxPromptDescription: formData.value.nxPromptDescription || '',
      nxPromptStatus: currentStatus.value
    }

    const res = await addPrompt(promptData)
    console.log('addPrompt 响应:', res) // 调试日志
    if (res.result.code === 0) {
      ElMessage.success('保存成功')
      await loadPrompts()
      // 选中新添加的 prompt（尝试多种数据结构）
      let newPrompt = null
      if (res.result.data && res.result.data.prompt) {
        newPrompt = res.result.data.prompt
      } else if (res.result.prompt) {
        newPrompt = res.result.prompt
      } else if (res.result.data) {
        newPrompt = res.result.data
      }
      if (newPrompt) {
        selectPrompt(newPrompt)
      }
    } else {
      ElMessage.error(res.result.msg || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

// 打开添加对话框
const handleAddPrompt = () => {
  addDialogVisible.value = true
}

// 重置添加表单
const resetAddForm = () => {
  addFormData.value = {
    nxPromptKey: '',
    nxPromptName: '',
    nxPromptContent: '',
    nxPromptCategory: 'OCR',
    nxPromptApiPath: '',
    nxPromptDescription: ''
  }
}

// 确认添加
const handleConfirmAdd = async () => {
  if (!addFormData.value.nxPromptKey || !addFormData.value.nxPromptContent) {
    ElMessage.warning('Prompt Key 和 Prompt 内容不能为空')
    return
  }

  adding.value = true
  try {
    const res = await addPrompt({
      ...addFormData.value,
      nxPromptStatus: 1
    })
    console.log('addPrompt 响应:', res) // 调试日志
    if (res.result.code === 0) {
      ElMessage.success('添加成功')
      addDialogVisible.value = false
      await loadPrompts()
      // 选中新添加的 prompt（尝试多种数据结构）
      let newPrompt = null
      if (res.result.data && res.result.data.prompt) {
        newPrompt = res.result.data.prompt
      } else if (res.result.prompt) {
        newPrompt = res.result.prompt
      } else if (res.result.data) {
        newPrompt = res.result.data
      }
      if (newPrompt) {
        selectPrompt(newPrompt)
      }
    } else {
      ElMessage.error(res.result.msg || '添加失败')
    }
  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error('添加失败')
  } finally {
    adding.value = false
  }
}

onMounted(() => {
  loadPrompts()
})
</script>

<style scoped>
.prompt-manage-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧面板 */
.left-panel {
  width: 300px;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.panel-header {
  padding: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.prompt-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.prompt-item {
  padding: 12px 15px;
  margin-bottom: 8px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.prompt-item:hover {
  background: #ecf5ff;
  border-color: #409eff;
}

.prompt-item.active {
  background: #ecf5ff;
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.prompt-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  flex: 1;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

/* 右侧面板 */
.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
}

.empty-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.content-editor {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.editor-header {
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.editor-header h3 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.editor-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}

.editor-form {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>

