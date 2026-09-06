<template>
  <div class="ibook-goods-list">
    <!-- 搜索框2：搜索四级商品 -->
    <div class="search-bar">
      <el-input
        v-model="searchStr"
        placeholder="搜索四级商品"
        clearable
        @input="handleSearch"
        @clear="handleClearSearch"
        style="flex: 1;"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleAdd" style="margin-left: 10px;">添加商品</el-button>
      <el-button type="primary" @click="handleSort" style="margin-left: 10px;">排序四级</el-button>

    </div>

    <!-- 商品列表 -->
    <div class="goods-list">
      <GoodsCard
        v-for="(item, index) in displayList"
        :key="item.nxGoodsId"
        :goods="item"
        :index="index"
        :image-base-url="imageBaseUrl"
        :is-adding-recommend="isAddingRecommend"
        @download="handleDownload"
        @cancel-download="handleCancelDownload"
        @edit="handleEdit"
        @edit-picture="handleEditPicture"
        @move-grand="handleMoveGrand"
        @move-father="handleMoveFather"
        @exchange="handleExchange"
        @replace-temp="handleReplaceTemp"
        @add-alias="handleAddAlias"
        @edit-alias="handleEditAlias"
        @delete-alias="handleDeleteAlias"
        @add-standard="handleAddStandard"
        @edit-standard="handleEditStandard"
        @delete-standard="handleDeleteStandard"
        @add-recommend="handleAddRecommend"
      />
      <div v-if="displayList.length === 0" class="empty-tip">
        暂无商品数据
      </div>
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

    <!-- 排序弹窗 -->
    <SortGoodsDialog
      v-model="sortDialogVisible"
      :goods-list="props.goodsList"
      @success="handleSortSuccess"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import GoodsCard from './GoodsCard.vue'
import SortGoodsDialog from '@/components/SortGoodsDialog/index.vue'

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
  },
  imageBaseUrl: {
    type: String,
    default: ''
  },
  // 是否处于添加推荐状态（临时商品侧边栏点击了推荐）
  isAddingRecommend: {
    type: Boolean,
    default: false
  },
  // 当前正在添加推荐的临时商品ID
  recommendLsGoodsId: {
    type: [Number, String],
    default: null
  }
})

const emit = defineEmits([
  'search',
  'page-change',
  'add-recommend',
  'download',
  'cancel-download',
  'edit',
  'edit-picture',
  'move-grand',
  'move-father',
  'exchange',
  'replace-temp',
  'add-alias',
  'edit-alias',
  'delete-alias',
  'add-standard',
  'edit-standard',
  'delete-standard',
  'add',
  'refresh'
])

const searchStr = ref('')
const currentPage = ref(props.currentPage)
const sortDialogVisible = ref(false)

const displayList = computed(() => {
  return props.goodsList
})

const handleSearch = () => {
  emit('search', searchStr.value)
}

const handleClearSearch = () => {
  searchStr.value = ''
  emit('search', '')
}

const handlePageChange = (page) => {
  currentPage.value = page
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
const handleAddAlias = (goods) => emit('add-alias', goods)
const handleEditAlias = (alias, goods) => emit('edit-alias', alias, goods)
const handleDeleteAlias = (aliasId) => emit('delete-alias', aliasId)
const handleAddStandard = (goods) => emit('add-standard', goods)
const handleEditStandard = (standard, goods) => emit('edit-standard', standard, goods)
const handleDeleteStandard = (standardId) => emit('delete-standard', standardId)
const handleAdd = () => emit('add')
const handleAddRecommend = (goods) => emit('add-recommend', goods)

const handleSort = () => {
  // 打开排序弹窗
  sortDialogVisible.value = true
}

const handleSortSuccess = () => {
  // 排序成功后，触发刷新事件
  emit('refresh')
}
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
  align-items: center;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
}

.goods-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 16px;
}

.pagination {
  padding: 10px;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: center;
  background: #fff;
}
</style>

