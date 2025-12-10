# Vue 组件结构示例

## 1. 主页面 - IbookLayout/index.vue

```vue
<template>
  <div class="ibook-layout">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" icon="ArrowLeft">返回</el-button>
      <span class="distributor-name">{{ disInfo?.nxDistributerName || gbDisInfo?.gbDistributerName }}</span>
      <el-button type="primary" @click="addGoods">添加商品</el-button>
    </div>

    <!-- 三栏布局 -->
    <div class="three-column-layout">
      <!-- 左侧：树结构 -->
      <div class="left-column">
        <IbookTree 
          :tree-data="treeData"
          :expanded-keys="expandedKeys"
          @node-click="handleTreeClick"
        />
      </div>

      <!-- 中间：三级列表 -->
      <div class="middle-column">
        <IbookCatalogue 
          :list="catalogueList"
          :selected-id="selectedFatherId"
          @item-click="handleCatalogueClick"
          @search="handleCatalogueSearch"
        />
      </div>

      <!-- 右侧：商品列表 -->
      <div class="right-column">
        <IbookGoodsList 
          :goods-list="goodsList"
          :current-page="currentPage"
          :total-page="totalPage"
          @page-change="handlePageChange"
          @search="handleGoodsSearch"
          @download="handleDownload"
          @cancel-download="handleCancelDownload"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useIbookStore } from '@/stores/ibook'
import IbookTree from '@/components/IbookTree/index.vue'
import IbookCatalogue from '@/components/IbookCatalogue/index.vue'
import IbookGoodsList from '@/components/IbookGoodsList/index.vue'

const ibookStore = useIbookStore()

const treeData = computed(() => ibookStore.treeData)
const expandedKeys = computed(() => ibookStore.expandedKeys)
const catalogueList = computed(() => ibookStore.catalogueList)
const selectedFatherId = computed(() => ibookStore.selectedFatherId)
const goodsList = computed(() => ibookStore.goodsList)
const currentPage = computed(() => ibookStore.currentPage)
const totalPage = computed(() => ibookStore.totalPage)
const disInfo = computed(() => ibookStore.disInfo)
const gbDisInfo = computed(() => ibookStore.gbDisInfo)

onMounted(() => {
  ibookStore.initTreeData()
})

const handleTreeClick = (node) => {
  ibookStore.selectGrand(node.id, node.name)
  ibookStore.loadCatalogueList(node.id)
}

const handleCatalogueClick = (item) => {
  ibookStore.selectFather(item.nxGoodsId, item.nxGoodsName)
  ibookStore.loadGoodsList(item.nxGoodsId)
}

const handleCatalogueSearch = (searchStr, type) => {
  ibookStore.searchCatalogue(searchStr, type)
}

const handleGoodsSearch = (searchStr) => {
  ibookStore.searchGoods(searchStr)
}

const handlePageChange = (page) => {
  ibookStore.loadGoodsList(ibookStore.selectedFatherId, page)
}

const handleDownload = (goods) => {
  ibookStore.downloadGoods(goods)
}

const handleCancelDownload = (goods) => {
  ibookStore.cancelDownloadGoods(goods)
}

const addGoods = () => {
  // 跳转到添加商品页面
}

const goBack = () => {
  // 返回上一页
}
</script>

<style scoped>
.ibook-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.top-bar {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
}

.three-column-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-column {
  width: 250px;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  background: #f5f7fa;
}

.middle-column {
  width: 300px;
  border-right: 1px solid #e4e7ed;
  overflow-y: auto;
  background: #fff;
}

.right-column {
  flex: 1;
  overflow-y: auto;
  background: #fff;
}
</style>
```

## 2. 左侧树结构 - IbookTree/index.vue

```vue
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
}

.tree-header {
  font-weight: bold;
  padding: 10px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 10px;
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
}
</style>
```

## 3. 中间三级列表 - IbookCatalogue/index.vue

```vue
<template>
  <div class="ibook-catalogue">
    <!-- 搜索框1：搜索三级商品 -->
    <div class="search-bar">
      <el-input
        v-model="searchStr"
        placeholder="搜索三级商品"
        clearable
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button size="small" type="primary" @click="addCatalogue">新增</el-button>
      <el-button size="small" @click="moveCatalogue">移动</el-button>
      <el-button size="small" @click="deleteCatalogue">删除</el-button>
      <el-button size="small" @click="sortCatalogue">排序</el-button>
    </div>

    <!-- 三级列表 -->
    <div class="catalogue-list">
      <div
        v-for="(item, index) in displayList"
        :key="item.nxGoodsId"
        class="catalogue-item"
        :class="{ 'is-selected': item.nxGoodsId === selectedId }"
        @click="handleItemClick(item)"
        @contextmenu.prevent="handleRightClick($event, item)"
      >
        <span class="item-sort">{{ item.nxGoodsSort }}</span>
        <span class="item-name">{{ item.nxGoodsName }}</span>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination" v-if="total > pageSize">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'

const props = defineProps({
  list: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [String, Number],
    default: null
  }
})

const emit = defineEmits(['item-click', 'search', 'add', 'move', 'delete', 'sort'])

const searchStr = ref('')
const currentPage = ref(1)
const pageSize = ref(50)

const displayList = computed(() => {
  let result = props.list
  if (searchStr.value) {
    result = result.filter(item => 
      item.nxGoodsName.includes(searchStr.value)
    )
  }
  return result
})

const total = computed(() => displayList.value.length)

const handleItemClick = (item) => {
  emit('item-click', item)
}

const handleSearch = () => {
  emit('search', searchStr.value, 0)
}

const handlePageChange = (page) => {
  currentPage.value = page
}

const handleRightClick = (e, item) => {
  // 显示右键菜单
}

const addCatalogue = () => emit('add')
const moveCatalogue = () => emit('move')
const deleteCatalogue = () => emit('delete')
const sortCatalogue = () => emit('sort')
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
}

.action-bar {
  padding: 10px;
  display: flex;
  gap: 5px;
  border-bottom: 1px solid #e4e7ed;
}

.catalogue-list {
  flex: 1;
  overflow-y: auto;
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
}

.catalogue-item:hover {
  background: #f5f7fa;
}

.catalogue-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
}

.item-sort {
  margin-right: 10px;
  color: #909399;
}

.item-name {
  flex: 1;
}

.pagination {
  padding: 10px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
}
</style>
```

## 4. 右侧商品列表 - IbookGoodsList/index.vue

```vue
<template>
  <div class="ibook-goods-list">
    <!-- 搜索框2：搜索四级商品 -->
    <div class="search-bar">
      <el-input
        v-model="searchStr"
        placeholder="搜索四级商品"
        clearable
        @input="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="addGoods">添加商品</el-button>
    </div>

    <!-- 商品列表 -->
    <div class="goods-list">
      <GoodsCard
        v-for="(item, index) in displayList"
        :key="item.nxGoodsId"
        :goods="item"
        :index="index"
        @download="handleDownload"
        @cancel-download="handleCancelDownload"
        @edit="handleEdit"
        @edit-picture="handleEditPicture"
        @move-grand="handleMoveGrand"
        @move-father="handleMoveFather"
        @exchange="handleExchange"
        @replace-temp="handleReplaceTemp"
      />
    </div>

    <!-- 分页 -->
    <div class="pagination" v-if="totalPage > 1">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="limit"
        :total="totalCount"
        layout="total, prev, pager, next, jumper"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import GoodsCard from './GoodsCard.vue'

const props = defineProps({
  goodsList: {
    type: Array,
    default: () => []
  },
  currentPage: {
    type: Number,
    default: 1
  },
  totalPage: {
    type: Number,
    default: 0
  },
  totalCount: {
    type: Number,
    default: 0
  },
  limit: {
    type: Number,
    default: 60
  }
})

const emit = defineEmits([
  'search',
  'page-change',
  'download',
  'cancel-download',
  'edit',
  'edit-picture',
  'move-grand',
  'move-father',
  'exchange',
  'replace-temp',
  'add'
])

const searchStr = ref('')

const displayList = computed(() => {
  if (!searchStr.value) {
    return props.goodsList
  }
  return props.goodsList.filter(item =>
    item.nxGoodsName.includes(searchStr.value) ||
    (item.nxGoodsBrand && item.nxGoodsBrand.includes(searchStr.value))
  )
})

const handleSearch = () => {
  emit('search', searchStr.value)
}

const handlePageChange = (page) => {
  emit('page-change', page)
}

const handleDownload = (goods) => emit('download', goods)
const handleCancelDownload = (goods) => emit('cancel-download', goods)
const handleEdit = (goods) => emit('edit', goods)
const handleEditPicture = (goods) => emit('edit-picture', goods)
const handleMoveGrand = (goods) => emit('move-grand', goods)
const handleMoveFather = (goods) => emit('move-father', goods)
const handleExchange = (goods) => emit('exchange', goods)
const handleReplaceTemp = (goods) => emit('replace-temp', goods)
const addGoods = () => emit('add')
</script>

<style scoped>
.ibook-goods-list {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.search-bar {
  padding: 10px;
  display: flex;
  gap: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.goods-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.pagination {
  padding: 10px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
}
</style>
```

## 5. 商品卡片 - IbookGoodsList/GoodsCard.vue

```vue
<template>
  <div class="goods-card">
    <div class="goods-header">
      <span class="goods-index">{{ index + 1 }}.</span>
      <img :src="goodsImage" class="goods-image" />
      <div class="goods-info">
        <div class="goods-name-row">
          <span class="brand" v-if="goods.nxGoodsBrand">{{ goods.nxGoodsBrand }}</span>
          <span class="name">{{ goods.nxGoodsName }}</span>
          <img v-if="goods.nxGoodsIsOldestSon == '1'" src="/images/25yanzhengma-2.png" class="icon" />
          <img v-if="goods.nxGoodsIsHidden == '1'" src="/images/xiuxi-2.png" class="icon" />
        </div>
        <div class="goods-spec">
          <span class="label">规格:</span>
          <span v-if="goods.nxGoodsStandardWeight">{{ goods.nxGoodsStandardWeight }}/</span>
          <span>{{ goods.nxGoodsStandardname }}</span>
          <span v-if="goods.nxGoodsDetail" class="detail">{{ goods.nxGoodsDetail }}</span>
          <span v-if="goods.nxGoodsPlace" class="place">产地: {{ goods.nxGoodsPlace }}</span>
        </div>
        <div class="goods-standard">
          <span class="label">订货单位:</span>
          <span class="standard-item">{{ goods.nxGoodsStandardname }}</span>
          <span
            v-for="standard in goods.nxGoodsStandardEntities"
            :key="standard.nxStandardId"
            class="standard-item"
            @click="$emit('edit-standard', standard)"
          >
            {{ standard.nxStandardName }}
          </span>
          <span class="standard-add" @click="$emit('add-standard')">+</span>
        </div>
        <div class="goods-alias">
          <span class="label">别名:</span>
          <span
            v-for="alias in goods.nxAliasEntities"
            :key="alias.nxAliasId"
            class="alias-item"
            @click="$emit('edit-alias', alias)"
          >
            {{ alias.nxAliasName }}
          </span>
          <span class="alias-add" @click="$emit('add-alias')">+</span>
        </div>
      </div>
      <div class="download-btn">
        <el-icon
          v-if="goods.isDownload == 1"
          class="icon-check"
          @click="$emit('cancel-download', goods)"
        >
          <Check />
        </el-icon>
        <el-icon
          v-else
          class="icon-download"
          @click="$emit('download', goods)"
        >
          <Download />
        </el-icon>
      </div>
    </div>

    <!-- 操作按钮区（始终显示） -->
    <div class="goods-actions">
      <el-button size="small" @click="$emit('edit', goods)">详细</el-button>
      <el-button size="small" @click="$emit('edit-picture', goods)">修图</el-button>
      <el-button size="small" @click="$emit('move-grand', goods)">父移</el-button>
      <el-button size="small" @click="$emit('move-father', goods)">品移</el-button>
      <el-button size="small" @click="$emit('exchange', goods)">找替代</el-button>
      <el-button
        v-if="goods.isDownload == 1"
        size="small"
        @click="$emit('replace-temp', goods)"
      >
        替换临时
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Check, Download } from '@element-plus/icons-vue'

const props = defineProps({
  goods: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    default: 0
  },
  imageBaseUrl: {
    type: String,
    default: ''
  }
})

const goodsImage = computed(() => {
  return props.imageBaseUrl + props.goods.nxGoodsFile
})
</script>

<style scoped>
.goods-card {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 10px;
  padding: 15px;
  background: #fff;
}

.goods-header {
  display: flex;
  gap: 15px;
  margin-bottom: 10px;
}

.goods-index {
  color: #909399;
}

.goods-image {
  width: 160px;
  height: 160px;
  object-fit: cover;
  border-radius: 4px;
}

.goods-info {
  flex: 1;
}

.goods-name-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 8px;
}

.brand {
  color: #409eff;
  font-weight: bold;
}

.name {
  font-size: 16px;
  font-weight: 500;
}

.icon {
  width: 20px;
  height: 20px;
}

.goods-spec {
  margin-bottom: 8px;
  color: #606266;
  font-size: 14px;
}

.label {
  color: #909399;
  margin-right: 5px;
}

.goods-standard,
.goods-alias {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 5px;
  font-size: 14px;
}

.standard-item,
.alias-item {
  padding: 2px 8px;
  background: #f0f2f5;
  border-radius: 3px;
  cursor: pointer;
}

.standard-add,
.alias-add {
  padding: 2px 8px;
  background: #ecf5ff;
  color: #409eff;
  border-radius: 3px;
  cursor: pointer;
}

.download-btn {
  display: flex;
  align-items: center;
}

.icon-check {
  color: #67c23a;
  font-size: 24px;
  cursor: pointer;
}

.icon-download {
  color: #909399;
  font-size: 24px;
  cursor: pointer;
}

.goods-actions {
  display: flex;
  gap: 5px;
  padding-top: 10px;
  border-top: 1px solid #e4e7ed;
}
</style>
```

