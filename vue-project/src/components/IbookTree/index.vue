<template>
  <div class="ibook-tree">
    <div class="tree-header">分类</div>
    <el-tree
      ref="treeRef"
      :key="`tree-${treeKey}`"
      :data="treeData"
      :props="treeProps"
      :default-expand-all="false"
      :expand-on-click-node="false"
      node-key="id"
      :default-expanded-keys="internalExpandedKeys"
      :highlight-current="true"
      :current-node-key="selectedId"
      @node-click="handleNodeClick"
      @node-expand="handleNodeExpand"
      @node-collapse="handleNodeCollapse"
    >
      <template #default="{ node, data }">
        <span 
          class="tree-node" 
          :class="{ 'is-selected': data.id === selectedId }"
        >
          <span class="node-label">{{ data.label }}</span>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script setup>
import { computed, ref, watch, nextTick } from 'vue'

const props = defineProps({
  treeData: {
    type: Array,
    default: () => []
  },
  expandedKeys: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [String, Number],
    default: null
  }
})

const emit = defineEmits(['node-click', 'update:expandedKeys'])

const treeRef = ref(null)
const internalExpandedKeys = ref([...props.expandedKeys])
const isUpdatingFromProps = ref(false) // 标志：是否正在从 props 更新
const treeKey = ref(0) // 用于强制重新渲染

const treeProps = {
  children: 'children',
  label: 'label'
}

// 监听 expandedKeys 变化，更新内部状态
watch(() => props.expandedKeys, (newKeys) => {
  console.log('IbookTree - expandedKeys 变化，新值:', newKeys)
  // 确保是数组格式
  const keysArray = Array.isArray(newKeys) ? [...newKeys] : []
  // 比较数组是否相同，避免不必要的更新
  const currentKeys = internalExpandedKeys.value
  const currentKeysStr = JSON.stringify([...currentKeys].sort())
  const newKeysStr = JSON.stringify([...keysArray].sort())
  if (currentKeysStr !== newKeysStr) {
    isUpdatingFromProps.value = true
    internalExpandedKeys.value = keysArray
    console.log('更新 internalExpandedKeys:', internalExpandedKeys.value)
    // 强制重新渲染树组件
    treeKey.value++
    nextTick(() => {
      isUpdatingFromProps.value = false
    })
  }
}, { immediate: true, deep: true })

const handleNodeClick = (data) => {
  console.log('=== IbookTree handleNodeClick 被调用 ===')
  console.log('点击的节点数据:', data)
  console.log('节点 level:', data.level)
  console.log('节点 id:', data.id)
  console.log('节点 label:', data.label)
  emit('node-click', data)
}

// 处理节点展开事件
const handleNodeExpand = (data) => {
  console.log('节点展开事件:', data, '节点 id:', data.id)
  if (!isUpdatingFromProps.value) {
    const nodeId = data.id || data.data?.id
    if (nodeId && !internalExpandedKeys.value.includes(nodeId)) {
      internalExpandedKeys.value.push(nodeId)
      console.log('用户展开节点，同步到父组件:', internalExpandedKeys.value)
      emit('update:expandedKeys', [...internalExpandedKeys.value])
    }
  }
}

// 处理节点收起事件
const handleNodeCollapse = (data) => {
  console.log('节点收起事件:', data, '节点 id:', data.id)
  if (!isUpdatingFromProps.value) {
    const nodeId = data.id || data.data?.id
    if (nodeId) {
      const index = internalExpandedKeys.value.indexOf(nodeId)
      if (index > -1) {
        internalExpandedKeys.value.splice(index, 1)
        console.log('用户收起节点，同步到父组件:', internalExpandedKeys.value)
        emit('update:expandedKeys', [...internalExpandedKeys.value])
      }
    }
  }
}
</script>

<style scoped>
.ibook-tree {
  padding: 10px;
  height: 100%;
}

.tree-header {
  font-weight: bold;
  padding: 10px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 10px;
  font-size: 18px;
  color: #303133;
}

.tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 5px 0;
  width: 100%;
}

.tree-node.is-selected {
  color: #409eff;
  font-weight: bold;
}

.node-label {
  cursor: pointer;
  font-size: 16px;
  flex: 1;
}

:deep(.el-tree-node__content) {
  height: 36px;
  cursor: pointer;
  width: 100%;
}

:deep(.el-tree-node__content:hover) {
  background-color: #f5f7fa;
}

:deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: #ecf5ff;
  color: #409eff;
}

/* 一级和二级节点文字颜色加深 */
:deep(.el-tree-node__content) {
  color: #1a1a1a;
}

:deep(.el-tree-node__content:hover) {
  color: #000000;
}

/* 一级节点（根节点）颜色稍浅，整行可点击 */
:deep(.el-tree > .el-tree-node > .el-tree-node__content) {
  color: #606266;
  font-weight: 500;
  cursor: pointer;
  width: 100%;
  display: flex;
  align-items: center;
}

/* 二级节点颜色更深 */
:deep(.el-tree > .el-tree-node > .el-tree-node__children > .el-tree-node > .el-tree-node__content) {
  color: #1a1a1a;
  font-weight: 500;
}
</style>

