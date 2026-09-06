<template>
  <div class="ibook-catalogue">
    <!-- 搜索框2：接口搜索三级商品（全局搜索） -->
    <div class="search-bar">
      <el-input
        v-model="apiSearchStr"
        placeholder="全局搜索"
        clearable
        @input="handleApiSearchInput"
        @clear="handleClearApiSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <div class="search-type-buttons">
        <el-button 
          size="small" 
          :type="searchType === 0 ? 'primary' : ''"
          @click="handleSearchTypeChange(0)"
        >
          三级
        </el-button>
        <el-button 
          size="small" 
          :type="searchType === 1 ? 'primary' : ''"
          @click="handleSearchTypeChange(1)"
        >
          四级
        </el-button>
      </div>
    </div>

    <!-- 接口搜索结果列表 -->
    <div v-if="isSearchMode && searchResults.length > 0" class="search-results">
      <div class="search-results-title">搜索结果</div>
      <div class="search-results-list">
        <div
          v-for="(item, index) in searchResults"
          :key="item.nxGoodsId || item.id"
          class="catalogue-item search-result-item"
          :class="{ 'is-selected': item.nxGoodsId === selectedId || item.id === selectedId }"
          @click="handleItemClick(item)"
        >
          <span class="item-sort">{{ item.nxGoodsSort || item.sort || index + 1 }}</span>
          <div class="item-content">
            <div class="item-name-row">
              <span class="item-name">{{ item.nxGoodsName || item.name }}</span>
              <span v-if="getStandardInfo(item)" class="item-standard">
                ({{ getStandardInfo(item) }})
              </span>
            </div>
            <div v-if="getParentInfo(item)" class="item-parent">
              所属: {{ getParentInfo(item) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button size="small" type="primary" @click="handleAdd">新增三级</el-button>
      <el-button size="small" @click="handleDelete">删除</el-button>
      <el-button 
        v-if="!isSortMode"
        size="small" 
        @click="handleSort"
      >
        排序
      </el-button>
      <template v-if="isSortMode">
        <el-button 
          size="small" 
          type="success"
          @click="handleSort"
        >
          完成排序
        </el-button>
        <el-button 
          size="small" 
          @click="handleCancelSort"
        >
          取消
        </el-button>
      </template>
    </div>

    <!-- 搜索框1：本地搜索三级商品 -->
    <div class="search-bar">
      <el-input
        v-model="localSearchStr"
        placeholder="本地搜索：商品名称或品牌"
        clearable
        @clear="handleClearLocalSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button
        size="small"
        :icon="displayMode === 'list' ? Grid : List"
        @click="toggleDisplayMode"
        title="切换显示方式"
        style="margin-left: 10px;"
      >
        {{ displayMode === 'list' ? '网格' : '列表' }}
      </el-button>
    </div>

    <!-- 三级列表（全局搜索有结果时隐藏） -->
    <div 
      v-if="!isSearchMode || searchResults.length === 0" 
      :class="['catalogue-list', displayMode === 'grid' ? 'catalogue-grid' : 'catalogue-list-view']"
    >
      <!-- 列表模式 -->
      <template v-if="displayMode === 'list'">
        <div
          v-for="(item, index) in sortedList"
          :key="item.nxGoodsId"
          class="catalogue-item"
          :class="{ 'is-selected': item.nxGoodsId === selectedId }"
          @click="handleItemClick(item)"
          @contextmenu.prevent="handleRightClick($event, item)"
        >
          <span class="item-sort">{{ item.nxGoodsSort }}</span>
          <span class="item-name">{{ item.nxGoodsName }}</span>
          <span v-if="isSortMode" class="sort-input-wrapper">
            <el-input
              v-model.number="sortValues[item.nxGoodsId]"
              size="small"
              type="number"
              placeholder="sort"
              class="sort-input"
              @keyup.enter="handleSortInputEnter(item)"
              @input="handleSortInputChange"
            />
          </span>
        </div>
      </template>
      
      <!-- 网格模式 -->
      <template v-else>
        <div
          v-for="(item, index) in sortedList"
          :key="item.nxGoodsId"
          class="catalogue-grid-item"
          :class="{ 'is-selected': item.nxGoodsId === selectedId }"
          @click="handleItemClick(item)"
          @contextmenu.prevent="handleRightClick($event, item)"
        >
          <div class="grid-item-content">
            <div class="grid-item-sort">{{ item.nxGoodsSort }}</div>
            <div class="grid-item-name" :title="item.nxGoodsName">{{ item.nxGoodsName }}</div>
            <div v-if="isSortMode" class="grid-sort-input">
              <el-input
                v-model.number="sortValues[item.nxGoodsId]"
                size="small"
                type="number"
                placeholder="sort"
                @keyup.enter="handleSortInputEnter(item)"
                @input="handleSortInputChange"
                @click.stop
              />
            </div>
          </div>
        </div>
      </template>
      
      <div v-if="sortedList.length === 0" class="empty-tip">
        {{ localSearchStr && localSearchStr.trim() ? '未找到搜索结果' : '暂无数据' }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Grid, List } from '@element-plus/icons-vue'

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [String, Number],
    default: null
  },
  isSearchMode: {
    type: Boolean,
    default: false
  },
  searchResults: {
    type: Array,
    default: () => []
  },
  searchType: {
    type: Number,
    default: 0 // 0: 三级, 1: 四级
  }
})

const emit = defineEmits(['item-click', 'search', 'add', 'delete', 'sort', 'sort-change'])

const searchType = ref(0)
const localSearchStr = ref('') // 本地搜索关键词
const apiSearchStr = ref('') // 接口搜索关键词
const isSortMode = ref(false) // 排序模式
const sortValues = ref({}) // 存储每个商品的 sort 值
const originalSortValues = ref({}) // 保存原始的 sort 值，用于取消时恢复
const displayMode = ref('list') // 显示模式：'list' 列表模式，'grid' 网格模式

const displayList = computed(() => {
  // 三级商品列表：只受本地搜索影响，不受接口搜索影响
  if (localSearchStr.value && localSearchStr.value.trim()) {
    const keyword = localSearchStr.value.trim().toLowerCase()
    return props.list.filter(item => {
      // 搜索商品名称
      const nameMatch = item.nxGoodsName && item.nxGoodsName.toLowerCase().includes(keyword)
      // 搜索品牌（如果有）
      const brandMatch = item.nxGoodsBrand && item.nxGoodsBrand.toLowerCase().includes(keyword)
      // 搜索规格重量（如果有）
      const standardWeightMatch = item.nxGoodsStandardWeight && 
        String(item.nxGoodsStandardWeight).toLowerCase().includes(keyword)
      // 搜索规格名称（如果有）
      const standardNameMatch = item.nxGoodsStandardname && 
        item.nxGoodsStandardname.toLowerCase().includes(keyword)
      return nameMatch || brandMatch || standardWeightMatch || standardNameMatch
    })
  }
  
  // 默认返回完整列表
  return props.list
})

// 排序后的列表
const sortedList = computed(() => {
  if (!isSortMode.value) {
    return displayList.value
  }
  
  // 创建列表副本并添加 sort 值
  const listWithSort = displayList.value.map(item => {
    const sortValue = sortValues.value[item.nxGoodsId] !== undefined 
      ? Number(sortValues.value[item.nxGoodsId]) 
      : (item.nxGoodsSort || 0)
    return {
      ...item,
      _sortValue: sortValue
    }
  })
  
  // 按照 sort 值排序
  return listWithSort.sort((a, b) => {
    return (a._sortValue || 0) - (b._sortValue || 0)
  })
})

const handleItemClick = (item) => {
  // 如果是搜索模式且是四级商品（type === 1），传递搜索类型信息
  if (props.isSearchMode && props.searchType === 1) {
    emit('item-click', item, props.searchType)
  } else {
    emit('item-click', item)
  }
}

const handleClearLocalSearch = () => {
  localSearchStr.value = ''
}

// 切换显示模式
const toggleDisplayMode = () => {
  displayMode.value = displayMode.value === 'list' ? 'grid' : 'list'
}

const handleApiSearchInput = () => {
  // 接口搜索：输入时触发搜索
  const searchValue = apiSearchStr.value?.trim() || ''
  if (searchValue) {
    emit('search', searchValue, searchType.value)
  } else {
    // 搜索框为空时，立即清空搜索结果
    emit('search', '', searchType.value)
  }
}

const handleClearApiSearch = () => {
  apiSearchStr.value = ''
  emit('search', '', searchType.value)
}

const handleSearchTypeChange = (type) => {
  searchType.value = type
  // 如果当前有接口搜索关键词，切换类型时重新搜索
  if (apiSearchStr.value?.trim()) {
    emit('search', apiSearchStr.value.trim(), type)
  }
}

const handleRightClick = (e, item) => {
  // 显示右键菜单
  // TODO: 实现右键菜单
}

const handleAdd = () => emit('add')
const handleDelete = () => emit('delete')

const handleSort = () => {
  if (isSortMode.value) {
    // 退出排序模式，保存排序结果
    const sortedItems = sortedList.value.map(item => ({
      ...item,
      nxGoodsSort: sortValues.value[item.nxGoodsId] !== undefined 
        ? Number(sortValues.value[item.nxGoodsId]) 
        : (item.nxGoodsSort || 0)
    }))
    emit('sort-change', sortedItems)
    isSortMode.value = false
    // 清空临时数据
    sortValues.value = {}
    originalSortValues.value = {}
  } else {
    // 进入排序模式，初始化 sort 值
    isSortMode.value = true
    sortValues.value = {}
    originalSortValues.value = {}
    displayList.value.forEach(item => {
      const originalSort = item.nxGoodsSort || ''
      originalSortValues.value[item.nxGoodsId] = originalSort
      sortValues.value[item.nxGoodsId] = originalSort
    })
  }
}

// 取消排序
const handleCancelSort = () => {
  // 恢复原始的 sort 值
  sortValues.value = { ...originalSortValues.value }
  // 退出排序模式
  isSortMode.value = false
  // 清空临时数据
  sortValues.value = {}
  originalSortValues.value = {}
}

// 处理 sort 输入框回车事件
const handleSortInputEnter = (item) => {
  // 回车后自动排序（通过 computed 自动触发）
  // 可以添加一些视觉反馈
}

// 处理 sort 输入框值变化
const handleSortInputChange = () => {
  // 输入值变化时，sortedList computed 会自动重新计算并排序
}

// 获取父类信息
const getParentInfo = (item) => {
  // 优先显示 fatherGoods（三级分类）
  if (item.fatherGoods && item.fatherGoods.nxGoodsName && item.grandGoods && item.grandGoods.nxGoodsName ) {
    return item.grandGoods.nxGoodsName + " < "+ item.fatherGoods.nxGoodsName
  }
  if (item.fatherGoods && item.fatherGoods.nxGoodsName) {
    return  item.fatherGoods.nxGoodsName
  }
  // 如果没有 fatherGoods，显示 grandGoods（二级分类）
  if (item.grandGoods && item.grandGoods.nxGoodsName) {
    return   item.grandGoods.nxGoodsName
  }
  return null
}

// 获取规格信息（规格重量/规格名称）
const getStandardInfo = (item) => {
  const parts = []
  if (item.nxGoodsStandardWeight) {
    parts.push(item.nxGoodsStandardWeight)
  }
  if (item.nxGoodsStandardname) {
    parts.push(item.nxGoodsStandardname)
  }
  return parts.length > 0 ? parts.join('/') : null
}
</script>

<style scoped>
.ibook-catalogue {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.search-bar {
  padding: 10px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-type-buttons {
  margin-top: 8px;
  display: flex;
  gap: 5px;
}

.action-bar {
  padding: 10px;
  display: flex;
  gap: 5px;
  border-bottom: 1px solid #e4e7ed;
  flex-wrap: wrap;
}

.catalogue-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.catalogue-list-view {
  /* 列表模式样式 */
}

.catalogue-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
}

.catalogue-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 5px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  background: #fff;
}

.catalogue-item:hover {
  background: #f5f7fa;
  border-color: #c0c4cc;
}

.catalogue-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
  color: #409eff;
}

.item-sort {
  margin-right: 10px;
  color: #909399;
  min-width: 30px;
}

.item-name {
  flex: 1;
  font-size: 16px;
}

.sort-input-wrapper {
  margin-left: 10px;
  width: 100px;
}

.sort-input {
  width: 100%;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 16px;
}

.search-results {
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.search-results-title {
  padding: 10px 15px;
  font-size: 16px;
  font-weight: 500;
  color: #606266;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.search-results-list {
  padding: 5px 10px;
  flex: 1;
  overflow-y: auto;
}

.search-result-item {
  background: #fff;
  margin-bottom: 5px;
}

.search-result-item .item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.search-result-item .item-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.search-result-item .item-standard {
  font-size: 14px;
  color: #909399;
}

.search-result-item .item-parent {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

/* 网格模式样式 */
.catalogue-grid-item {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  padding: 8px;
  height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.catalogue-grid-item:hover {
  background: #f5f7fa;
  border-color: #c0c4cc;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.catalogue-grid-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
  color: #409eff;
}

.grid-item-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
}

.grid-item-sort {
  font-size: 13px;
  color: #909399;
  font-weight: 500;
}

.grid-item-name {
  font-size: 15px;
  color: #303133;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
}

.catalogue-grid-item.is-selected .grid-item-name {
  color: #409eff;
  font-weight: 500;
}

.grid-sort-input {
  width: 100%;
  margin-top: 4px;
}
</style>

