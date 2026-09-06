<template>
  <div class="add-goods-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <el-button @click="goBack" :icon="ArrowLeft" text>返回</el-button>
      <h2 class="page-title">新商品</h2>
      <div></div>
    </div>

    <!-- 表单内容 -->
    <div class="form-container">
      <el-form :model="form" label-width="120px" label-position="left">
        <!-- 类别（只读） -->
        <el-form-item label="类别">
          <el-input :value="categoryName" disabled />
        </el-form-item>

        <!-- 商品名称（必填） -->
        <el-form-item label="商品名称" required>
          <el-input
            v-model="form.nxGoodsName"
            placeholder="请输入商品名称"
            @input="checkCanSave"
          />
        </el-form-item>

        <!-- 规格和规格重量 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格" required>
              <el-input
                v-model="form.nxGoodsStandardname"
                placeholder="请输入规格"
                @input="checkCanSave"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格重量">
              <el-input
                v-model="form.nxGoodsStandardWeight"
                placeholder="请输入规格重量"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 外包装数量和外包装名称 -->
        <el-form-item label="外包装数量">
          <el-input
            v-model="form.nxGoodsItemsPerCarton"
            type="number"
            placeholder="请输入外包装数量"
          />
        </el-form-item>

        <el-form-item label="外包装名称">
          <el-input
            v-model="form.nxGoodsCartonUnit"
            placeholder="请输入外包装名称（如：箱）"
          />
        </el-form-item>

        <!-- 品牌 -->
        <el-form-item label="品牌">
          <el-input
            v-model="form.nxGoodsBrand"
            placeholder="请输入品牌"
          />
        </el-form-item>

        <!-- 排序和隐藏 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input
                v-model="form.nxGoodsSonsSort"
                type="number"
                placeholder="排序号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隐藏">
              <el-switch v-model="form.nxGoodsIsHidden" :active-value="1" :inactive-value="0" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 底部按钮 -->
    <div class="bottom-bar">
      <el-button type="primary" :disabled="!canSave" @click="handleSave" :loading="saving">
        添加
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveNxGoods, downDisGoods } from '@/api/ibook'
import { exchangeDisGoods } from '@/api/distributer'
import { useIbookStore } from '@/stores/ibook'

const router = useRouter()
const route = useRoute()
const ibookStore = useIbookStore()

const form = ref({
  nxGoodsName: '',
  nxGoodsStandardname: '',
  nxGoodsStandardWeight: '',
  nxGoodsBrand: '',
  nxGoodsItemsPerCarton: '',
  nxGoodsCartonUnit: '',
  nxGoodsSonsSort: 1,
  nxGoodsIsHidden: 0
})

const canSave = ref(false)
const saving = ref(false)
const grandName = ref('')
const fatherName = ref('')
const fatherId = ref(null)
const grandId = ref(null)
const greatGrandId = ref(null)
const sort = ref(1)
const tempGoodsId = ref(null) // 临时商品ID，用于替换
const tempDisId = ref(null) // 分销商ID，用于下载和替换

// 计算类别名称：优先显示三级分类名称，如果没有则显示二级分类名称
const categoryName = computed(() => {
  if (fatherName.value) {
    return fatherName.value
  }
  if (grandName.value) {
    return grandName.value
  }
  return ''
})

onMounted(() => {
  // 从路由参数获取信息
  fatherId.value = route.query.fatherId
  fatherName.value = route.query.fatherName || ''
  // 如果 grandId 是 'null' 字符串、空字符串或 undefined，转换为 null
  grandId.value = (route.query.grandId && route.query.grandId !== 'null' && route.query.grandId !== '') ? route.query.grandId : null
  greatGrandId.value = (route.query.greatGrandId && route.query.greatGrandId !== 'null' && route.query.greatGrandId !== '') ? route.query.greatGrandId : null
  grandName.value = route.query.grandName || ''
  sort.value = parseInt(route.query.sort) || 1

  // 计算排序号（默认是当前商品列表长度 + 1）
  const size = parseInt(route.query.size) || 1
  form.value.nxGoodsSonsSort = size

  // 如果是从临时商品跳转过来的，预填充表单数据
  if (route.query.tempGoodsName) {
    form.value.nxGoodsName = route.query.tempGoodsName || ''
    form.value.nxGoodsStandardname = route.query.tempStandardname || ''
    form.value.nxGoodsStandardWeight = route.query.tempStandardWeight || ''
    form.value.nxGoodsBrand = route.query.tempBrand || ''
    form.value.nxGoodsItemsPerCarton = route.query.tempItemsPerCarton || ''
    form.value.nxGoodsCartonUnit = route.query.tempCartonUnit || ''
    // 保存临时商品ID和分销商ID，用于添加成功后替换
    tempGoodsId.value = route.query.tempGoodsId || null
    tempDisId.value = route.query.tempDisId || null
    // 检查必填项是否已填充
    checkCanSave()
  }

  if (!fatherId.value) {
    ElMessage.error('缺少必要参数')
    router.back()
  }
})

const checkCanSave = () => {
  // 商品名称和规格是必填项
  canSave.value = !!(form.value.nxGoodsName && form.value.nxGoodsStandardname)
}

const handleSave = async () => {
  if (!canSave.value) {
    ElMessage.warning('请填写必填项（商品名称和规格）')
    return
  }

  saving.value = true
  try {
    const data = {
      nxGoodsFatherId: fatherId.value,
      nxGoodsName: form.value.nxGoodsName,
      nxGoodsStandardname: form.value.nxGoodsStandardname,
      nxGoodsStandardWeight: form.value.nxGoodsStandardWeight || null,
      nxGoodsBrand: form.value.nxGoodsBrand || null,
      nxGoodsPlace: null,
      nxGoodsDetail: null,
      nxGoodsGrandId: grandId.value || null, // 如果为空字符串，转换为 null
      nxGoodsIsOldestSon: 0, // 四级商品
      nxGoodsSort: sort.value,
      nxGoodsSonsSort: form.value.nxGoodsSonsSort || 1,
      nxGoodsIsHidden: form.value.nxGoodsIsHidden || 0,
      nxGoodsGreatGrandId: (greatGrandId.value && greatGrandId.value !== '') ? greatGrandId.value : null, // 如果为空字符串，转换为 null
      nxGoodsQuantityDays: null,
      nxGoodsCartonUnit: form.value.nxGoodsCartonUnit || null,
      nxGoodsItemsPerCarton: form.value.nxGoodsItemsPerCarton || null
    }

    console.log('添加商品 - 请求数据:', data)
    const res = await saveNxGoods(data)
    console.log('添加商品 - 响应结果:', res)
    if (res.result.code === 0) {
      // 检查是否有相同商品
      if (res.result.data && res.result.data.haveSame > 0) {
        // TODO: 显示相同商品提示弹窗
        ElMessage.warning('存在相同商品，请检查')
        console.log('相同商品列表:', res.result.data.arr)
      } else {
        ElMessage.success('添加成功')
        
        // 如果是从临时商品添加的，询问是否替换临时商品
        if (tempGoodsId.value && tempDisId.value) {
          try {
            await ElMessageBox.confirm(
              '是否要用新添加的商品替换临时商品？',
              '替换临时商品',
              {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }
            )
            
            // 用户确认替换，先下载商品到配送商
            await handleDownloadAndReplace(res.result.data.arr || res.result.data)
          } catch (error) {
            // 用户取消替换，直接返回
            if (error !== 'cancel') {
              console.error('替换临时商品失败:', error)
            }
          }
        }
        
        // 使用 localStorage 传递刷新信息，确保返回后能刷新
        console.log('添加4级商品成功，保存刷新标志，fatherId:', fatherId.value)
        localStorage.setItem('refresh-goods-list', JSON.stringify({ fatherId: fatherId.value }))
        // 同时触发事件（以防万一）
        const refreshEvent = new CustomEvent('refresh-goods-list', {
          detail: { fatherId: fatherId.value }
        })
        window.dispatchEvent(refreshEvent)
        console.log('刷新事件已触发')
        // 使用 nextTick 确保事件处理完成后再返回
        await nextTick()
        setTimeout(() => {
          router.back()
        }, 200)
      }
    } else {
      ElMessage.error(res.result.msg || '添加失败')
    }
  } catch (error) {
    console.error('添加商品失败:', error)
    ElMessage.error('添加失败')
  } finally {
    saving.value = false
  }
}

// 下载商品并替换临时商品
const handleDownloadAndReplace = async (newGoods) => {
  if (!tempDisId.value || !newGoods) {
    ElMessage.warning('缺少必要参数')
    return
  }

  try {
    // 1. 先下载商品到配送商
    const disId = tempDisId.value
    const dg = {
      nxDgDistributerId: disId,
      nxDgNxGoodsId: newGoods.nxGoodsId,
      nxDgGoodsName: newGoods.nxGoodsName || form.value.nxGoodsName,
      nxDgNxFatherId: fatherId.value,
      nxDgNxFatherImg: '', // 需要从父级获取
      nxDgNxFatherName: fatherName.value,
      nxDgGoodsDetail: newGoods.nxGoodsDetail || null,
      nxDgGoodsPlace: newGoods.nxGoodsPlace || null,
      nxDgGoodsBrand: newGoods.nxGoodsBrand || form.value.nxGoodsBrand || null,
      nxDgGoodsStandardname: newGoods.nxGoodsStandardname || form.value.nxGoodsStandardname || null,
      nxDgGoodsStandardWeight: newGoods.nxGoodsStandardWeight || form.value.nxGoodsStandardWeight || null,
      nxDgGoodsPinyin: newGoods.nxGoodsPinyin || null,
      nxDgGoodsPy: newGoods.nxGoodsPy || null,
      nxDgPullOff: 0,
      nxDgGoodsStatus: 0,
      nxDgNxGoodsFatherColor: '', // 需要从树节点获取
      nxStandardEntities: newGoods.nxGoodsStandardEntities || [],
      nxAliasEntities: newGoods.nxAliasEntities || [],
      nxDgPurchaseAuto: -1,
    }

    console.log('下载商品 - 请求数据:', dg)
    const downloadRes = await downDisGoods(dg)
    console.log('下载商品 - 响应结果:', downloadRes)
    console.log('下载商品 - 响应数据详情:', JSON.stringify(downloadRes.result.data, null, 2))
    if (downloadRes.result.code === 0) {
      // 2. 下载成功，显示提示
      ElMessage.success('商品下载成功')
      
      // 获取配送商品ID - 尝试多种可能的字段名
      const disGoodsId = downloadRes.result.data?.nxDistributerGoodsId 
        || downloadRes.result.data?.nxDgDistributerGoodsId
        || downloadRes.result.data?.id
        || downloadRes.result.data?.nxDistributerGoodsEntity?.nxDistributerGoodsId
      
      console.log('提取的配送商品ID:', disGoodsId)
      console.log('完整响应数据结构:', {
        data: downloadRes.result.data,
        dataKeys: downloadRes.result.data ? Object.keys(downloadRes.result.data) : []
      })
      
      if (!disGoodsId) {
        console.error('下载成功，但未获取到配送商品ID，完整响应:', downloadRes)
        ElMessage.error('下载成功，但未获取到配送商品ID，请查看控制台日志')
        return
      }

      // 3. 用商品ID替换临时商品
      // 注意：根据其他地方的调用（TempGoodsDrawer、ReplaceTemp），nxGoodsId 应该是商品ID（nxGoodsId）
      // 后端会用商品ID和分销商ID查询配送商品，然后进行替换
      const exchangeData = {
        nxGoodsId: newGoods.nxGoodsId, // 商品ID（nxGoodsId），后端会用这个ID和分销商ID查询配送商品
        lsGoodsId: tempGoodsId.value, // 临时商品ID（配送商品ID）
        disId: disId // 分销商ID
      }
      
      console.log('替换商品 - 参数说明:', {
        'nxGoodsId (商品ID)': newGoods.nxGoodsId,
        'disGoodsId (配送商品ID，已下载)': disGoodsId,
        'lsGoodsId (临时商品ID)': tempGoodsId.value,
        'disId (分销商ID)': disId
      })

      console.log('替换商品 - 请求数据:', exchangeData)
      const exchangeRes = await exchangeDisGoods(exchangeData)
      console.log('替换商品 - 响应结果:', exchangeRes)
      if (exchangeRes.result.code === 0) {
        ElMessage.success('替换临时商品成功')
      } else {
        ElMessage.error(exchangeRes.result.msg || '替换临时商品失败')
      }
    } else {
      ElMessage.error(downloadRes.result.msg || '下载商品失败')
    }
  } catch (error) {
    console.error('下载并替换临时商品失败:', error)
    ElMessage.error('操作失败')
  }
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.add-goods-page {
  min-height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
}

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  position: sticky;
  top: 0;
  z-index: 100;
}

.page-title {
  font-size: 20px;
  font-weight: 500;
  color: #303133;
  margin: 0;
}

.form-container {
  flex: 1;
  padding: 20px;
  background: #fff;
  margin: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.bottom-bar {
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  display: flex;
  justify-content: flex-end;
}

.bottom-bar .el-button {
  min-width: 120px;
}
</style>
