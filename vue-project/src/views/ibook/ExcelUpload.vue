<template>
  <div class="excel-upload-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">上传Excel模板</h2>
      <div></div>
    </div>

    <!-- 主内容区域：左右分栏 -->
    <div class="main-content">
      <!-- 左侧：上传区域 -->
      <div class="left-panel">
        <div class="panel-header">
          <h3>上传Excel文件</h3>
        </div>
        <div class="panel-content">
          <!-- 上传区域 -->
          <div class="upload-section" v-if="!goodsList.length && !uploading">
            <el-upload
              ref="uploadRef"
              :auto-upload="false"
              :on-change="handleFileChange"
              :file-list="fileList"
              :limit="1"
              accept=".xls,.xlsx"
              drag
            >
              <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
              <div class="el-upload__text">
                将文件拖到此处，或<em>点击上传</em>
              </div>
              <template #tip>
                <div class="el-upload__tip">
                  只能上传 .xls 或 .xlsx 文件，Excel格式：不是固定列，但保证一行是一个商品
                </div>
              </template>
            </el-upload>
            <div class="upload-actions">
              <el-button
                type="primary"
                @click="handleUpload"
                :disabled="!selectedFile"
                :loading="uploading"
                size="large"
              >
                上传并处理
              </el-button>
            </div>
          </div>

          <!-- 上传中状态 -->
          <div v-if="uploading" class="uploading-section">
            <el-progress :percentage="uploadProgress" :status="uploadStatus" />
            <p class="upload-text">{{ uploadText }}</p>
          </div>

          <!-- Excel原始数据显示 -->
          <div v-if="excelRawData.length > 0 && !uploading" class="excel-display-section">
            <div class="file-info-header">
              <h3>Excel原始数据</h3>
              <el-button type="primary" size="small" @click="handleExport">导出JSON</el-button>
            </div>
<!--            <div class="file-info-content">-->
<!--              <p><strong>文件名：</strong>{{ selectedFileName }}</p>-->
<!--              <p><strong>原始行数：</strong>{{ excelRawData.length }} 行</p>-->
<!--              <p><strong>处理结果：</strong>共 {{ goodsList.length }} 条商品</p>-->
<!--            </div>-->
            <div class="excel-table-wrapper">
              <el-table
                :data="excelRawData"
                stripe
                border
                max-height="400"
                style="width: 100%"
                size="small"
              >
                <el-table-column
                  v-for="(value, key) in excelColumns"
                  :key="key"
                  :prop="key"
                  :label="key"
                  min-width="120"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    {{ row[key] || '-' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="file-actions">
              <el-button type="success" @click="handleReset">重新上传</el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：商品列表 -->
      <div class="right-panel">
        <div class="panel-header">
          <h3>商品列表（{{ goodsList.length }}）</h3>
        </div>
        <div class="panel-content">
          <el-table
            :data="goodsList"
            stripe
            border
            height="100%"
            style="width: 100%"
            row-key="__rowIndex"
            :expand-row-keys="expandedRows"
            @expand-change="handleExpandChange"
          >
            <el-table-column type="expand" width="150">
              <template #default="{ row, $index }">
                <div class="recommend-goods-expand-content">
                  {{ logExpandRender(row, $index) }}
                  <div v-if="row.goodsList && row.goodsList.length > 0">
                    <div class="recommend-goods-list">
                      <div
                        v-for="(goods, goodsIndex) in row.goodsList"
                        :key="goods.nxGoodsId || goodsIndex"
                        class="recommend-goods-item"
                      >
                        <div class="goods-info-wrapper">
                          <!-- 第一个商品信息：原始商品信息 -->
                          <div class="goods-info">
                            <div class="goods-info-title">商品信息</div>
                            <div class="goods-name-row">
                              <span class="name">{{ goods.nxGoodsName }}</span>
                            </div>
                          
                            <div class="goods-spec">
                              <span class="label">规格:</span>
                              <span v-if="goods.nxGoodsStandardname">{{ goods.nxGoodsStandardname }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">规格重量:</span>
                              <span v-if="goods.nxGoodsStandardWeight">{{ goods.nxGoodsStandardWeight }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">大包装数量:</span>
                              <span v-if="goods.nxGoodsCartonUnit">{{ goods.nxGoodsCartonUnit }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">大包装名称:</span>
                              <span v-if="goods.nxGoodsItemsPerCarton">{{ goods.nxGoodsItemsPerCarton }}</span>
                            </div>
                          </div>

                          <!-- 第二个商品信息：分销商商品信息 -->
                          <div class="goods-info" v-if="goods.nxDistributerGoodsEntity != null">
                            <div class="goods-info-title">分销商商品</div>
                            <div class="goods-name-row">
                              <span class="name">{{ goods.nxDistributerGoodsEntity.nxDgGoodsName }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">品牌:</span>
                              <span class="brand" v-if="goods.nxDistributerGoodsEntity.nxDgGoodsBrand">{{ goods.nxDistributerGoodsEntity.nxDgGoodsBrand }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">规格:</span>
                              <span v-if="goods.nxDistributerGoodsEntity.nxDgGoodsStandardname">{{ goods.nxDistributerGoodsEntity.nxDgGoodsStandardname }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">规格重量:</span>
                              <span v-if="goods.nxDistributerGoodsEntity.nxDgGoodsStandardWeight">{{ goods.nxDistributerGoodsEntity.nxDgGoodsStandardWeight }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">大包装数量:</span>
                              <span v-if="goods.nxDistributerGoodsEntity.nxDgItemsPerCarton">{{ goods.nxDistributerGoodsEntity.nxDgItemsPerCarton }}</span>
                            </div>
                            <div class="goods-spec">
                              <span class="label">大包装名称:</span>
                              <span v-if="goods.nxDistributerGoodsEntity.nxDgCartonUnit">{{ goods.nxDistributerGoodsEntity.nxDgCartonUnit }}</span>
                            </div>
                          </div>
                        </div>
                        <div class="goods-actions">
                          <el-button
                            type="primary"

                            size="small"
                            @click="handleUseRecommendGoods($index, goods)"
                            :loading="usingGoodsIndex === $index && usingGoodsId === goods.nxGoodsId"
                          >
                            使用此商品
                          </el-button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-else class="no-recommend-goods">
                    暂无推荐商品
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column type="index" label="序号" width="60" fixed="left" />
            <template v-for="(value, key) in tableColumns" :key="key">
              <el-table-column
                :prop="key"
                :label="key"
                min-width="150"
                show-overflow-tooltip
              >
                <template #default="{ row, $index }">
                  <!-- 商品名称列特殊处理：显示推荐商品按钮 -->
                  <template v-if="key === '商品名称'">
                    <div class="goods-name-cell">
                      <el-input
                        v-if="editingIndex === $index && editableFields.includes(key)"
                        v-model="row[key]"
                        size="small"
                        @blur="handleCellBlur($index)"
                        @keyup.enter="handleCellBlur($index)"
                      />
                      <span
                        v-else
                        @dblclick="handleCellEdit($index)"
                        :class="{ 'editable-cell': editableFields.includes(key) }"
                      >
                        {{ row[key] || '-' }}
                      </span>
                      <!-- 推荐商品按钮 -->
                      <div
                        v-if="row.goodsList && row.goodsList.length > 0"
                        class="recommend-goods-wrapper"
                      >
                        <el-button
                          text
                          size="small"
                          type="primary"
                          class="recommend-btn"
                          :title="expandedRows.includes(String($index)) ? '收起推荐商品' : '展开推荐商品'"
                          @click.stop="handleRecommendClick($index, row)"
                        >
                          <el-icon>
                            <ArrowDown v-if="expandedRows.includes(String($index))" />
                            <ArrowRight v-else />
                          </el-icon>
                          <span class="recommend-count">({{ row.goodsList.length }})</span>
                        </el-button>
                      </div>
                    </div>
                  </template>
                  <!-- 其他列 -->
                  <template v-else>
                    <el-input
                      v-if="editingIndex === $index && editableFields.includes(key)"
                      v-model="row[key]"
                      size="small"
                      @blur="handleCellBlur($index)"
                      @keyup.enter="handleCellBlur($index)"
                    />
                    <span
                      v-else
                      @dblclick="handleCellEdit($index)"
                      :class="{ 'editable-cell': editableFields.includes(key) }"
                    >
                      {{ row[key] || '-' }}
                    </span>
                  </template>
                </template>
              </el-table-column>
            </template>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row, $index }">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleAddGoods(row, $index)"
                  :loading="addingIndex === $index"
                >
                  添加
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, ArrowRight, ArrowDown, UploadFilled } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import { enrichGoodsFromExcel, downDisGoods } from '@/api/ibook'
import { saveNxDisLinshiGoods } from '@/api/distributer'

const router = useRouter()
const route = useRoute()

// 从路由参数获取分销商ID
const disId = computed(() => {
  return route.query.disId || null
})

const uploadRef = ref(null)
const fileList = ref([])
const selectedFile = ref(null)
const selectedFileName = ref('')
const uploading = ref(false)
const uploadProgress = ref(0)
const uploadStatus = ref('')
const uploadText = ref('')
const goodsList = ref([])
const excelRawData = ref([]) // Excel原始数据
const editingIndex = ref(-1)
const addingIndex = ref(-1)
const expandedRows = ref([]) // 展开的行索引数组
const usingGoodsIndex = ref(-1) // 正在使用推荐商品的行索引
const usingGoodsId = ref(null) // 正在使用的商品ID
// 可编辑的字段列表（根据实际需求调整）
const editableFields = ref(['商品名称', '品牌', '规格', '规格单位', '规格重量', '大包装名称', '大包装数量'])

// 计算Excel原始数据的列
const excelColumns = computed(() => {
  if (!excelRawData.value || excelRawData.value.length === 0) {
    return {}
  }
  const firstRow = excelRawData.value[0]
  const columns = {}
  for (const key in firstRow) {
    columns[key] = firstRow[key]
  }
  return columns
})

// 计算表格列（排除 goodsList 字段）
const tableColumns = computed(() => {
  if (!goodsList.value || goodsList.value.length === 0) {
    return {}
  }
  const firstRow = goodsList.value[0]
  const columns = {}
  for (const key in firstRow) {
    if (key !== 'goodsList' && key !== '__rowIndex') {
      columns[key] = firstRow[key]
    }
  }
  return columns
})

// 返回上一页
const goBack = () => {
  router.back()
}

// 重置状态
const resetState = () => {
  fileList.value = []
  selectedFile.value = null
  selectedFileName.value = ''
  uploading.value = false
  uploadProgress.value = 0
  uploadStatus.value = ''
  uploadText.value = ''
  goodsList.value = []
  excelRawData.value = []
  editingIndex.value = -1
  addingIndex.value = -1
  expandedRows.value = []
  usingGoodsIndex.value = -1
  usingGoodsId.value = null
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

const handleFileChange = async (file) => {
  // 验证文件类型
  const fileName = file.name
  const fileExtension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase()
  
  if (fileExtension !== 'xls' && fileExtension !== 'xlsx') {
    ElMessage.error('只能上传 .xls 或 .xlsx 文件')
    uploadRef.value?.handleRemove(file)
    return
  }
  
  selectedFile.value = file.raw || file
  selectedFileName.value = fileName
  fileList.value = [file]
  
  // 读取Excel文件内容
  await readExcelFile(file.raw || file)
}

// 读取Excel文件内容
const readExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        
        // 读取第一个工作表
        const firstSheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[firstSheetName]
        
        // 将工作表转换为JSON数组
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' })
        
        // 存储原始数据
        excelRawData.value = jsonData
        
        console.log('Excel原始数据读取成功，共', jsonData.length, '行')
        resolve(jsonData)
      } catch (error) {
        console.error('读取Excel文件失败:', error)
        ElMessage.warning('读取Excel文件内容失败，但可以继续上传处理')
        resolve([])
      }
    }
    
    reader.onerror = (error) => {
      console.error('读取文件失败:', error)
      ElMessage.warning('读取Excel文件内容失败，但可以继续上传处理')
      resolve([])
    }
    
    reader.readAsArrayBuffer(file)
  })
}

const handleUpload = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请先选择文件')
    return
  }

  if (!disId.value) {
    ElMessage.error('分销商ID不能为空')
    return
  }

  uploading.value = true
  uploadProgress.value = 0
  uploadStatus.value = ''
  uploadText.value = '正在上传文件并处理中，请耐心等待...'

  let progressInterval = null
  try {
    // 模拟上传进度（更慢的进度更新，因为处理时间较长）
    progressInterval = setInterval(() => {
      if (uploadProgress.value < 85) {
        uploadProgress.value += Math.random() * 5 // 随机增加，模拟真实进度
      }
    }, 1000) // 每秒更新一次

    // 调用API上传文件
    const response = await enrichGoodsFromExcel(selectedFile.value, disId.value)
    
    if (progressInterval) {
      clearInterval(progressInterval)
    }
    uploadProgress.value = 100
    uploadProgress.value = 100
    uploadStatus.value = 'success'
    uploadText.value = '处理完成！'

    // 处理返回的商品信息
    if (response && response.result) {
      const result = response.result
      let parsedGoodsList = []
      
      // 如果返回的是数组，直接使用
      if (Array.isArray(result)) {
        parsedGoodsList = result
      } 
      // 如果返回的是对象，尝试获取data字段
      else if (result.data && Array.isArray(result.data)) {
        parsedGoodsList = result.data
      }
      // 如果返回的是对象，尝试获取goodsList字段
      else if (result.goodsList && Array.isArray(result.goodsList)) {
        parsedGoodsList = result.goodsList
      }
      // 如果返回的是对象，尝试获取goods字段
      else if (result.goods && Array.isArray(result.goods)) {
        parsedGoodsList = result.goods
      }
      // 如果返回的是DeepSeek API格式，尝试从choices[0].message.content解析
      else if (result.choices && Array.isArray(result.choices) && result.choices.length > 0) {
        const content = result.choices[0]?.message?.content
        if (content) {
          try {
            // content可能是JSON字符串，尝试解析
            const parsedContent = typeof content === 'string' ? JSON.parse(content) : content
            if (Array.isArray(parsedContent)) {
              parsedGoodsList = parsedContent
            } else if (parsedContent && Array.isArray(parsedContent.data)) {
              parsedGoodsList = parsedContent.data
            }
          } catch (e) {
            console.error('解析DeepSeek响应内容失败:', e)
          }
        }
      }
      // 如果返回的是对象，尝试将其转换为数组
      else if (typeof result === 'object') {
        // 如果对象只有一个键，且值是数组，使用该数组
        const keys = Object.keys(result)
        if (keys.length === 1 && Array.isArray(result[keys[0]])) {
          parsedGoodsList = result[keys[0]]
        } else {
          // 否则将对象本身作为数组的第一个元素
          parsedGoodsList = [result]
        }
      }

      // 为每个商品添加唯一标识（用于表格的 row-key）
      goodsList.value = parsedGoodsList.map((item, index) => {
        return {
          ...item,
          __rowIndex: String(index) // 添加行索引作为唯一标识
        }
      })

      if (goodsList.value.length === 0) {
        ElMessage.warning('未返回商品信息，请检查接口返回格式')
        console.warn('接口返回数据:', result)
      } else {
        ElMessage.success(`成功处理 ${goodsList.value.length} 条商品信息`)
        console.log('Excel上传成功，返回的商品信息:', goodsList.value)
        // 打印每个商品的 goodsList 字段
        goodsList.value.forEach((item, index) => {
          if (item.goodsList) {
            console.log(`商品 ${index} (${item['商品名称'] || '未知'}):`, item.goodsList)
            console.log(`商品 ${index} goodsList 长度:`, item.goodsList.length)
          }
        })
      }
    } else {
      ElMessage.warning('接口返回数据格式异常')
      console.warn('接口返回数据:', response)
      goodsList.value = []
    }
  } catch (error) {
    console.error('上传失败:', error)
    if (progressInterval) {
      clearInterval(progressInterval)
    }
    uploadProgress.value = 100
    uploadStatus.value = 'exception'
    
    // 根据错误类型显示不同的提示信息
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      uploadText.value = '请求超时，文件处理时间较长，请稍后重试'
      ElMessage.error('处理超时，Excel文件较大或处理时间较长，请稍后重试或联系管理员')
    } else {
      uploadText.value = '上传失败：' + (error.message || '未知错误')
      ElMessage.error(error.message || '上传失败，请检查网络连接')
    }
  } finally {
    uploading.value = false
  }
}

const handleReset = () => {
  resetState()
}

const handleExport = () => {
  if (goodsList.value.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }

  try {
    const dataStr = JSON.stringify(goodsList.value, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `商品信息_${new Date().getTime()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 处理单元格编辑
const handleCellEdit = (index) => {
  editingIndex.value = index
}

const handleCellBlur = (index) => {
  editingIndex.value = -1
}

// 处理表格展开变化
const handleExpandChange = (row, expandedRowsArray) => {
  console.log('=== handleExpandChange ===')
  console.log('row:', row)
  console.log('expandedRowsArray:', expandedRowsArray)
  console.log('current expandedRows:', expandedRows.value)
  console.log('row.goodsList:', row?.goodsList)
  console.log('row.goodsList length:', row?.goodsList?.length)
}

// 打印展开行渲染日志
const logExpandRender = (row, index) => {
  // 从 goodsList 数组中查找当前行的索引
  const actualIndex = goodsList.value.findIndex(item => item === row)
  const indexStr = String(actualIndex >= 0 ? actualIndex : index)
  const rowKey = row?.__rowIndex || indexStr
  
  console.log('=== expand column render ===')
  console.log('template index:', index, 'actual index:', actualIndex)
  console.log('row:', row)
  console.log('row.__rowIndex:', row?.__rowIndex)
  console.log('row.goodsList:', row?.goodsList)
  console.log('row.goodsList length:', row?.goodsList?.length)
  console.log('expandedRows:', expandedRows.value)
  console.log('expandedRows type:', expandedRows.value.map(v => typeof v))
  console.log('is expanded:', expandedRows.value.includes(rowKey))
  console.log('row key:', rowKey)
  
  return '' // 不返回任何内容，只用于打印日志
}

// 获取当前日期字符串（格式：YYYY-MM-DD）
const getCurrentDate = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 将Excel商品信息映射为临时商品数据结构
const mapGoodsToTempGoods = (goods) => {
  // 处理规格重量：保留原始字符串（如 "250ml"），如果是数字则转换为字符串
  let standardWeight = goods['规格重量']
  if (standardWeight !== null && standardWeight !== undefined) {
    if (typeof standardWeight === 'string') {
      // 保留原始字符串，不提取数字（如 "250ml" 保留为 "250ml"）
      standardWeight = standardWeight.trim() || null
    } else {
      // 如果是数字，转换为字符串
      standardWeight = String(standardWeight) || null
    }
  }

  // 处理大包装数量：如果是字符串，尝试转换为数字
  let itemsPerCarton = goods['大包装数量']
  if (itemsPerCarton !== null && itemsPerCarton !== undefined) {
    if (typeof itemsPerCarton === 'string') {
      const match = itemsPerCarton.match(/\d+/)
      itemsPerCarton = match ? parseInt(match[0]) : null
    } else {
      itemsPerCarton = Number(itemsPerCarton) || null
    }
  }

  return {
    nxDgGoodsId: "-1",
    nxDgPullOff: 0,
    nxDgGoodsStatus: 0,
    nxDgBuyingPriceIsGrade: 0,
    nxDgBuyingPrice: "1",
    nxDgBuyingPriceUpdate: getCurrentDate(),
    nxDgDistributerId: disId.value,
    nxDgGoodsName: goods['商品名称'] || '',
    nxDgGoodsStandardname: goods['规格'] || '',
    nxDgGoodsStandardWeight: standardWeight,
    nxDgGoodsBrand: goods['品牌'] || "-1",
    nxDgGoodsPlace: "-1",
    nxDgGoodsInventoryType: 1,
    nxDgNxGoodsFatherColor: "#20afb8",
    nxDgGoodsFile: 'goodsImage/logo.jpg',
    nxDistributerStandardEntities: [],
    nxDgCartonUnit: goods['大包装名称'] || goods['规格单位'] || null,
    nxDgItemsPerCarton: itemsPerCarton
  }
}

// 点击推荐商品按钮
const handleRecommendClick = async (index, row) => {
  console.log('handleRecommendClick - index:', index)
  console.log('handleRecommendClick - row:', row)
  console.log('handleRecommendClick - row.goodsList:', row.goodsList)
  console.log('handleRecommendClick - row.goodsList length:', row.goodsList?.length)
  console.log('handleRecommendClick - current expandedRows:', expandedRows.value)
  
  // 切换展开/收起（使用字符串类型的索引）
  const indexStr = String(index)
  const idx = expandedRows.value.indexOf(indexStr)
  
  if (idx > -1) {
    // 如果当前行已展开，则收起
    expandedRows.value = []
    console.log('handleRecommendClick - hiding expand')
  } else {
    // 如果当前行未展开，则展开（同时关闭其他已展开的行，确保只有一个展开）
    expandedRows.value = [indexStr]
    console.log('handleRecommendClick - showing expand, expandedRows:', expandedRows.value)
    console.log('handleRecommendClick - goodsList content:', row.goodsList)
    console.log('handleRecommendClick - goodsList[0]:', row.goodsList[0])
  }
  
  // 等待DOM更新
  await nextTick()
  console.log('handleRecommendClick - after nextTick, expandedRows:', expandedRows.value)
}

// 使用推荐商品（下载商品到分销商）
const handleUseRecommendGoods = async (rowIndex, recommendGoods) => {
  if (!disId.value) {
    ElMessage.error('分销商ID不能为空')
    return
  }

  if (!recommendGoods.nxGoodsId) {
    ElMessage.error('商品ID不能为空')
    return
  }

  try {
    usingGoodsIndex.value = rowIndex
    usingGoodsId.value = recommendGoods.nxGoodsId

    const data = {
      nxDgDistributerId: disId.value,
      nxDgNxGoodsId: recommendGoods.nxGoodsId
    }

    const response = await downDisGoods(data)

    if (response && response.result) {
      if (response.result.code === 0) {
        ElMessage.success('商品已成功添加到分销商')
        
        // 更新 expandedRows（如果该行是展开的，需要移除）
        const rowIndexStr = String(rowIndex)
        const expandedIdx = expandedRows.value.indexOf(rowIndexStr)
        if (expandedIdx > -1) {
          // 如果删除的行是展开的，直接关闭
          expandedRows.value = []
        } else {
          // 更新后续行的 expandedRows 索引（因为删除了一个元素，索引会变化）
          expandedRows.value = expandedRows.value.map(v => {
            const num = parseInt(v)
            if (num > rowIndex) {
              return String(num - 1)
            }
            return v
          })
        }
        
        // 从列表中删除该商品
        goodsList.value.splice(rowIndex, 1)
      } else {
        ElMessage.error(response.result.msg || '添加商品失败')
      }
    } else {
      ElMessage.error('添加商品失败，请检查网络连接')
    }
  } catch (error) {
    console.error('使用推荐商品失败:', error)
    ElMessage.error(error.message || '添加商品失败，请检查网络连接')
  } finally {
    usingGoodsIndex.value = -1
    usingGoodsId.value = null
  }
}

// 添加临时商品
const handleAddGoods = async (goods, index) => {
  if (!disId.value) {
    ElMessage.error('分销商ID不能为空')
    return
  }

  // 验证必填字段
  const goodsName = goods['商品名称'] || goods['商品名称']
  if (!goodsName || goodsName.trim() === '') {
    ElMessage.warning('商品名称不能为空')
    return
  }

  try {
    addingIndex.value = index
    
    // 映射商品数据
    const tempGoodsData = mapGoodsToTempGoods(goods)
    
    // 调用API保存临时商品
    const response = await saveNxDisLinshiGoods(tempGoodsData)
    
    if (response && response.result) {
      if (response.result.code === 0) {
        ElMessage.success('添加临时商品成功')
        
        // 更新 expandedRows（如果该行是展开的，需要移除）
        const indexStr = String(index)
        const expandedIdx = expandedRows.value.indexOf(indexStr)
        if (expandedIdx > -1) {
          // 如果删除的行是展开的，直接关闭
          expandedRows.value = []
        } else {
          // 更新后续行的 expandedRows 索引（因为删除了一个元素，索引会变化）
          expandedRows.value = expandedRows.value.map(v => {
            const num = parseInt(v)
            if (num > index) {
              return String(num - 1)
            }
            return v
          })
        }
        
        // 从列表中删除该商品
        goodsList.value.splice(index, 1)
      } else {
        ElMessage.error(response.result.msg || '添加失败')
      }
    } else {
      ElMessage.error('添加失败，请检查网络连接')
    }
  } catch (error) {
    console.error('添加临时商品失败:', error)
    ElMessage.error(error.message || '添加失败，请检查网络连接')
  } finally {
    addingIndex.value = -1
  }
}
</script>

<style scoped>
.excel-upload-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.top-bar {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-title {
  flex: 1;
  margin: 0;
  margin-left: 20px;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  gap: 20px;
  padding: 20px;
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.left-panel {
  width: 400px;
  min-width: 400px;
}

.right-panel {
  flex: 1;
}

.panel-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.panel-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-actions {
  display: flex;
  justify-content: center;
}

.uploading-section {
  padding: 40px 20px;
  text-align: center;
}

.upload-text {
  margin-top: 20px;
  color: #606266;
  font-size: 14px;
}

.excel-display-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
  height: 100%;
}

.file-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.file-info-content {
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.file-info-content p {
  margin: 5px 0;
  color: #606266;
  font-size: 14px;
}

.excel-table-wrapper {
  flex: 1;
  overflow: hidden;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.file-actions {
  display: flex;
  justify-content: center;
}

.recommend-goods-expand-content {
  padding: 15px;
  background: #f9f9f9;
  width: 100%;
  box-sizing: border-box;
  overflow-x: visible;
}

.recommend-goods-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.recommend-goods-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.2s;
  gap: 12px;
  flex: 0 0 auto;
  width: 500px;
  /*max-width: 100%;*/
  box-sizing: border-box;
}

.recommend-goods-item:hover {
  background: #f5f7fa;
  border-color: #409eff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.goods-info-wrapper {
  display: flex;
  gap: 12px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.recommend-goods-item .goods-info {
  flex: 0 0 auto;
  width: 200px;
  min-width: 180px;
  max-width: 220px;
  padding: 8px;
  background: #fafafa;
  border-radius: 4px;
  overflow: hidden;
}

.goods-info-title {
  font-size: 12px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #e4e7ed;
}

.recommend-goods-item .goods-name-row {
  margin-bottom: 5px;
}

.recommend-goods-item .brand {
  color: #909399;
  font-size: 13px;
  margin-right: 5px;
}

.recommend-goods-item .name {
  color: #303133;
  font-size: 14px;
  font-weight: 500;
}

.recommend-goods-item .goods-spec {
  color: #606266;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recommend-goods-item .goods-spec .label {
  color: #909399;
  margin-right: 5px;
  display: inline-block;
}

.recommend-goods-item .goods-actions {
  flex-shrink: 0;
  flex-grow: 0;
  width: auto;
  min-width: 100px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  white-space: nowrap;
}

.no-recommend-goods {
  padding: 20px;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.editable-cell {
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 2px;
  transition: background-color 0.2s;
}

.editable-cell:hover {
  background-color: #f5f7fa;
}

.goods-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.recommend-goods-wrapper {
  display: inline-block;
}

.recommend-btn {
  margin-left: 8px;
  padding: 0 4px;
  min-height: auto;
}

.recommend-count {
  margin-left: 2px;
  font-size: 12px;
}
</style>
