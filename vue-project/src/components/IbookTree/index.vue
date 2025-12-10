<template>
  <div class="ibook-tree">
    <div class="tree-header">分类</div>
    <el-tree
      :data="treeData"
      :props="treeProps"
      :default-expand-all="false"
      :expand-on-click-node="false"
      node-key="id"
      :default-expanded-keys="expandedKeys"
      :highlight-current="true"
      :current-node-key="selectedId"
      @node-click="handleNodeClick"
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
import { computed } from 'vue'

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

const emit = defineEmits(['node-click'])

const treeProps = {
  children: 'children',
  label: 'label'
}

const handleNodeClick = (data) => {
  emit('node-click', data)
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
}

.tree-node.is-selected {
  color: #409eff;
  font-weight: bold;
}

.node-label {
  cursor: pointer;
  font-size: 16px;
}

:deep(.el-tree-node__content) {
  height: 36px;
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

/* 一级节点（根节点）颜色稍浅 */
:deep(.el-tree > .el-tree-node > .el-tree-node__content) {
  color: #606266;
  font-weight: 500;
}

/* 二级节点颜色更深 */
:deep(.el-tree > .el-tree-node > .el-tree-node__children > .el-tree-node > .el-tree-node__content) {
  color: #1a1a1a;
  font-weight: 500;
}
</style>

