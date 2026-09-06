<template>
  <div class="goods-card">
    <div class="goods-header">
      <span class="goods-index">
        <span class="sort-value" v-if="getGoodsSortValue(goods) != null">[{{ getGoodsSortValue(goods) }}]</span>
        {{ index + 1 }}.
      </span>
      <img :src="goodsImage" class="goods-image" alt="商品图片" />
      <div class="goods-info">
        <div class="goods-name-row">
          <span class="brand" v-if="goods.nxGoodsBrand">{{ goods.nxGoodsBrand }}</span>
          <span class="name">{{ goods.nxGoodsName }}</span>
          <el-button
            text
            size="small"
            class="search-btn"
            @click="searchBaidu"
            title="百度搜索"
          >
            <el-icon><Search /></el-icon>
          </el-button>
          <el-button
            text
            size="small"
            class="search-btn taobao-btn"
            @click="searchTaobao"
            title="淘宝搜索"
          >
            <el-icon><ShoppingBag /></el-icon>
          </el-button>
          <el-tag v-if="goods.nxGoodsIsOldestSon == '1'" type="success" size="small" class="main-goods-tag">
            主商品
          </el-tag>
          <el-icon v-if="goods.nxGoodsIsHidden == '1'" class="icon" color="#909399">
            <Hide />
          </el-icon>
        </div>
        <div class="goods-spec">
          <span class="label">规格:</span>
          <span v-if="goods.nxGoodsStandardWeight">{{ goods.nxGoodsStandardWeight }}/</span>
          <span>{{ goods.nxGoodsStandardname }}</span>
          <span v-if="goods.nxGoodsDetail" class="detail">{{ goods.nxGoodsDetail }}</span>
          <span v-if="goods.nxGoodsPlace" class="place">产地: {{ goods.nxGoodsPlace }}</span>
        </div>
        <div class="goods-spec">
          <span class="label">包装:</span>
          <span v-if="goods.nxGoodsItemsPerCarton">{{ goods.nxGoodsItemsPerCarton }}{{ goods.nxGoodsStandardname }}/</span>
          <span v-if="goods.nxGoodsCartonUnit">{{ goods.nxGoodsCartonUnit }}</span>

        </div>

        <div class="goods-standard">
          <span class="label">订货单位:</span>
          <span class="standard-item">{{ goods.nxGoodsStandardname }}</span>
          <span
            v-for="standard in goods.nxGoodsStandardEntities"
            :key="standard.nxStandardId"
            class="standard-item clickable"
            @click="$emit('edit-standard', standard, goods)"
          >
            {{ standard.nxStandardName }}
          </span>
          <span class="standard-add" @click="$emit('add-standard', goods)">+</span>
        </div>
        <div class="goods-alias">
          <span class="label">别名:</span>
          <span
            v-for="alias in goods.nxAliasEntities"
            :key="alias.nxAliasId"
            class="alias-item clickable"
            @click="$emit('edit-alias', alias, goods)"
          >
            {{ alias.nxAliasName }}
          </span>
          <span class="alias-add" @click="$emit('add-alias', goods)">+</span>
        </div>
      </div>
      <div class="download-btn">
        <el-icon
          v-if="(goods.isDownload == 1) || goods.nxDistributerGoodsEntity"
          class="icon-check"
          size="24"
          @click="$emit('cancel-download', goods)"
        >
          <Check />
        </el-icon>
        <el-icon
          v-else
          class="icon-download"
          size="24"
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
        v-if="(goods.isDownload == 1) || goods.nxDistributerGoodsEntity"
        size="small"
        @click="$emit('replace-temp', goods)"
      >
        替换临时
      </el-button>
      <el-button
        v-if="isAddingRecommend"
        size="small"
        type="success"
        @click="$emit('add-recommend', goods)"
      >
        添加推荐商品
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Check, Download, Hide, Search, ShoppingBag } from '@element-plus/icons-vue'
import { buildImageUrl } from '@/api/config'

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
  },
  // 是否处于添加推荐状态
  isAddingRecommend: {
    type: Boolean,
    default: false
  }
})

const goodsImage = computed(() => {
  return buildImageUrl(props.goods.nxGoodsFile, props.imageBaseUrl)
})

// 获取商品排序值：优先使用配送商品的排序字段 nxDgGoodsSonsSort，如果没有则使用商品本身的排序字段 nxGoodsSonsSort
const getGoodsSortValue = (goods) => {
  // 优先使用配送商品的排序字段
  if (goods.nxDistributerGoodsEntity?.nxDgGoodsSonsSort != null) {
    return goods.nxDistributerGoodsEntity.nxDgGoodsSonsSort
  }
  // 如果没有配送商品排序字段，使用商品本身的排序字段
  return goods.nxGoodsSonsSort
}

// 构建搜索关键词：品牌 + 商品名称 + 规格
const buildSearchKeyword = () => {
  let keyword = ''
  if (props.goods.nxGoodsBrand) {
    keyword += props.goods.nxGoodsBrand + ' '
  }
  keyword += props.goods.nxGoodsName
  if (props.goods.nxGoodsStandardname) {
    keyword += ' ' + props.goods.nxGoodsStandardname
  }
  return keyword
}

const searchBaidu = () => {
  const keyword = buildSearchKeyword()
  // 打开百度图片搜索页面（新标签页）
  // 参考：https://image.baidu.com/search/index?tn=baiduimage&word=关键词
  const searchUrl = 'https://image.baidu.com/search/index?tn=baiduimage&word=' + encodeURIComponent(keyword)
  window.open(searchUrl, '_blank')
}

const searchTaobao = () => {
  const keyword = buildSearchKeyword()
  // 打开淘宝搜索页面（新标签页）
  // 参考：https://s.taobao.com/search?q=关键词
  const searchUrl = 'https://s.taobao.com/search?q=' + encodeURIComponent(keyword)
  window.open(searchUrl, '_blank')
}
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
  min-width: 30px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.sort-value {
  color: #409eff;
  font-weight: 500;
  font-size: 14px;
}

.goods-image {
  width: 107px;
  height: 107px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.goods-info {
  flex: 1;
}

.goods-name-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.main-goods-tag {
  margin-left: 5px;
  font-size: 14px;
}

.search-btn {
  padding: 2px 4px;
  margin-left: 5px;
  color: #409eff;
  font-size: 16px;
}

.search-btn:hover {
  color: #66b1ff;
}

.taobao-btn {
  color: #ff5000;
}

.taobao-btn:hover {
  color: #ff6b33;
}

.brand {
  color: #409eff;
  font-weight: bold;
  font-size: 16px;
}

.name {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.icon {
  width: 20px;
  height: 20px;
}

.goods-spec {
  margin-bottom: 8px;
  color: #606266;
  font-size: 16px;
  line-height: 1.5;
}

.label {
  color: #909399;
  margin-right: 5px;
}

.detail,
.place {
  margin-left: 10px;
  color: #909399;
}

.goods-standard,
.goods-alias {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 5px;
  font-size: 16px;
  line-height: 1.8;
}

.standard-item,
.alias-item {
  padding: 2px 8px;
  background: #f0f2f5;
  border-radius: 3px;
  color: #606266;
}

.standard-item.clickable,
.alias-item.clickable {
  cursor: pointer;
}

.standard-item.clickable:hover,
.alias-item.clickable:hover {
  background: #e4e7ed;
}

.standard-add,
.alias-add {
  padding: 2px 8px;
  background: #ecf5ff;
  color: #409eff;
  border-radius: 3px;
  cursor: pointer;
  font-weight: bold;
}

.standard-add:hover,
.alias-add:hover {
  background: #b3d8ff;
}

.download-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
}

.icon-check {
  color: #67c23a;
  cursor: pointer;
}

.icon-download {
  color: #909399;
  cursor: pointer;
}

.icon-download:hover {
  color: #409eff;
}

.goods-actions {
  display: flex;
  gap: 5px;
  padding-top: 10px;
  border-top: 1px solid #e4e7ed;
  flex-wrap: wrap;
}
</style>

