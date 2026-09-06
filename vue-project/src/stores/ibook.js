import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getiBook,
  getSubNameByFatherId,
  disGetIbookGoods,
  queryAllGoodsWithNxDisByQuickSearch,
  downDisGoods,
  cancleDownDisGoods,
  saveAlias,
  updateAlias,
  deleteAlias,
  saveStandard,
  updateStandard,
  deleteStandard,
  updateNxFatherGoodsSort
} from '@/api/ibook'
import { getLinshiAll } from '@/api/distributer'

export const useIbookStore = defineStore('ibook', () => {
  // ========== 分销商信息 ==========
  const disInfo = ref(null)
  const gbDisInfo = ref(null)

  // ========== 树结构数据 ==========
  const treeData = ref([])
  const expandedKeys = ref([])
  const selectedGrandId = ref(null)
  const selectedGrandName = ref(null)
  const selectedGrandColor = ref(null)

  // ========== 三级列表 ==========
  const catalogueList = ref([])
  const selectedFatherId = ref(null)
  const selectedFatherName = ref(null)
  const catalogueSearchStr = ref('')
  const isSearchingCatalogue = ref(false)
  const catalogueSearchResults = ref([])
  const catalogueSearchType = ref(0) // 0 或 1

  // ========== 四级商品列表 ==========
  const goodsList = ref([])
  const currentPage = ref(1)
  const totalPage = ref(0)
  const totalCount = ref(0)
  const limit = ref(60)
  const goodsSearchStr = ref('')
  const goodsSearchType = ref(0)
  const isSearchingGoods = ref(false)

  // 本地过滤商品：按名称、品牌、拼音、规格、别名匹配
  const filterGoodsByKeyword = (list, keyword) => {
    if (!keyword || !keyword.trim()) return list
    const k = keyword.trim().toLowerCase()
    return list.filter(g => {
      const name = (g.nxGoodsName || '').toLowerCase()
      const brand = (g.nxGoodsBrand || '').toLowerCase()
      const pinyin = ((g.nxGoodsPinyin || '') + (g.nxGoodsPy || '')).toLowerCase()
      const standard = (g.nxGoodsStandardname || '').toLowerCase()
      const aliases = (g.nxAliasEntities || []).map(a => (a.nxAliasName || '').toLowerCase()).join(' ')
      return name.includes(k) || brand.includes(k) || pinyin.includes(k) || standard.includes(k) || aliases.includes(k)
    })
  }

  // ========== 计算属性 ==========
  const displayCatalogueList = computed(() => {
    if (isSearchingCatalogue.value) {
      return catalogueSearchResults.value
    }
    return catalogueList.value
  })

  const displayGoodsList = computed(() => {
    const list = filterGoodsByKeyword(goodsList.value, goodsSearchStr.value)
    // 按照 nxGoodsSonsSort 排序（升序）
    const sorted = [...list].sort((a, b) => {
      // 转换为数字，处理 null、undefined、空字符串等情况
      const getSortValue = (item) => {
        const value = item.nxGoodsSonsSort
        if (value === null || value === undefined || value === '') {
          return 999999 // 没有 sort 值的排在最后
        }
        const num = Number(value)
        return isNaN(num) ? 999999 : num
      }
      
      const sortA = getSortValue(a)
      const sortB = getSortValue(b)
      
      // 升序排序：sort 值小的在前
      const result = sortA - sortB
      
      // 调试信息（已禁用，避免控制台输出过多）
      // if (process.env.NODE_ENV === 'development' && list.length > 0 && list.length <= 5) {
      //   console.log('排序:', {
      //     a: a.nxGoodsName,
      //     sortA: a.nxGoodsSonsSort,
      //     numA: sortA,
      //     b: b.nxGoodsName,
      //     sortB: b.nxGoodsSonsSort,
      //     numB: sortB,
      //     result
      //   })
      // }
      
      return result
    })
    return sorted
  })

  // ========== Actions ==========

  /**
   * 初始化分销商信息
   */
  const initDistributerInfo = async () => {
    try {
      const res = await getLinshiAll()
      if (res.result.code === 0) {
        // 从存储中获取选中的分销商信息
        const storedDisInfo = localStorage.getItem('disInfo')
        const storedGbDisInfo = localStorage.getItem('gbDisInfo')
        
        if (storedDisInfo) {
          disInfo.value = JSON.parse(storedDisInfo)
        } else if (storedGbDisInfo) {
          gbDisInfo.value = JSON.parse(storedGbDisInfo)
        }
      }
    } catch (error) {
      console.error('初始化分销商信息失败:', error)
      ElMessage.error('获取分销商信息失败')
    }
  }

  /**
   * 设置分销商信息
   */
  const setDisInfo = (info) => {
    disInfo.value = info
    gbDisInfo.value = null
    localStorage.setItem('disInfo', JSON.stringify(info))
    localStorage.removeItem('gbDisInfo')
  }

  const setGbDisInfo = (info) => {
    gbDisInfo.value = info
    disInfo.value = null
    localStorage.setItem('gbDisInfo', JSON.stringify(info))
    localStorage.removeItem('disInfo')
  }

  /**
   * 初始化树结构数据
   */
  const initTreeData = async () => {
    try {
      const res = await getiBook()
      if (res && res.result && res.result.data) {
        // 转换数据格式为树结构
        treeData.value = res.result.data.map((item) => ({
          id: item.nxGoodsId,
          label: item.nxGoodsName,
          color: item.color,
          level: 1,
          originalData: item,
          children: item.nxGoodsEntityList?.map((child) => ({
            id: child.nxGoodsId,
            label: child.nxGoodsName,
            parentId: item.nxGoodsId,
            level: 2,
            originalData: child,
            children: []
          })) || []
        }))
        
        // 默认不展开一级节点（关闭状态）
        expandedKeys.value = []
      }
    } catch (error) {
      console.error('初始化树数据失败:', error)
      ElMessage.error('获取分类数据失败')
    }
  }

  /**
   * 选择一级/二级分类
   */
  const selectGrand = (grandId, grandName, color = null) => {
    selectedGrandId.value = grandId
    selectedGrandName.value = grandName
    selectedGrandColor.value = color
    // 清空三级和四级数据
    catalogueList.value = []
    goodsList.value = []
    selectedFatherId.value = null
    isSearchingCatalogue.value = false
    isSearchingGoods.value = false
  }

  /**
   * 加载三级分类列表
   */
  const loadCatalogueList = async (grandId) => {
    console.log('loadCatalogueList 被调用，grandId:', grandId)
    try {
      const res = await getSubNameByFatherId(grandId)
      if (res.result.code === 0) {
        catalogueList.value = res.result.data || []
        isSearchingCatalogue.value = false
        catalogueSearchResults.value = []
        console.log('三级分类列表刷新成功，数量:', catalogueList.value.length)
      } else {
        catalogueList.value = []
        ElMessage.error(res.result.msg || '获取分类列表失败')
      }
    } catch (error) {
      console.error('加载三级分类列表失败:', error)
      ElMessage.error('加载分类列表失败')
    }
  }

  /**
   * 选择三级分类
   */
  const selectFather = (fatherId, fatherName) => {
    selectedFatherId.value = fatherId
    selectedFatherName.value = fatherName
    // 重置分页
    currentPage.value = 1
    // 清空商品列表
    goodsList.value = []
    isSearchingGoods.value = false
  }

  /**
   * 加载商品列表
   */
  const loadGoodsList = async (fatherId, page = 1) => {
    if (!disInfo.value && !gbDisInfo.value) {
      ElMessage.warning('请先选择分销商')
      return
    }

    try {
      const data = {
        limit: limit.value,
        page: page,
        fatherId: fatherId,
        disId: disInfo.value?.nxDistributerId || gbDisInfo.value?.gbDistributerId
      }

      const res = await disGetIbookGoods(data)
      if (res.result.code === 0) {
        const rawList = res.result.page.list || []
        // 确保 isDownload 正确：接口可能不返回，从 nxDistributerGoodsEntity 推导
        goodsList.value = rawList.map(item => ({
          ...item,
          isDownload: item.isDownload ?? (item.nxDistributerGoodsEntity ? 1 : 0)
        }))
        currentPage.value = res.result.page.currentPage || page
        totalPage.value = res.result.page.totalPage || 0
        totalCount.value = res.result.page.totalCount || 0
        isSearchingGoods.value = false
        goodsSearchStr.value = ''
      } else {
        goodsList.value = []
        ElMessage.error(res.result.msg || '获取商品列表失败')
      }
    } catch (error) {
      console.error('加载商品列表失败:', error)
      ElMessage.error('加载商品列表失败')
    }
  }

  /**
   * 搜索三级商品
   */
  const searchCatalogue = async (searchStr, type = 0) => {
    if (!searchStr || !searchStr.trim()) {
      isSearchingCatalogue.value = false
      catalogueSearchResults.value = []
      catalogueSearchStr.value = ''
      // 清空搜索时，清空选中的三级分类
      selectedFatherId.value = null
      selectedFatherName.value = null
      return
    }

    try {
      catalogueSearchStr.value = searchStr
      catalogueSearchType.value = type
      const data = {
        searchStr: searchStr.trim(),
        type: type
      }

      const res = await queryAllGoodsWithNxDisByQuickSearch(data)
      if (res.result.code === 0) {
        catalogueSearchResults.value = res.result.data || []
        isSearchingCatalogue.value = true
      } else {
        catalogueSearchResults.value = []
        ElMessage.error(res.result.msg || '搜索失败')
      }
    } catch (error) {
      console.error('搜索三级商品失败:', error)
      ElMessage.error('搜索失败')
    }
  }

  /**
   * 搜索四级商品（本地过滤，不请求接口）
   */
  const searchGoods = (str) => {
    goodsSearchStr.value = str ? str.trim() : ''
    isSearchingGoods.value = !!goodsSearchStr.value
  }

  /**
   * 更新三级分类排序
   * @param {Array} sortedItems - 排序后的三级分类数组
   */
  const updateCatalogueSort = async (sortedItems) => {
    if (!sortedItems || sortedItems.length === 0) {
      ElMessage.warning('没有需要更新的数据')
      return
    }

    try {
      // 准备数据：只发送 nxGoodsId 和 nxGoodsSort
      const data = sortedItems.map(item => ({
        nxGoodsId: item.nxGoodsId,
        nxGoodsSort: item.nxGoodsSort || 0
      }))

      const res = await updateNxFatherGoodsSort(data)
      if (res.result.code === 0) {
        // 更新本地列表
        catalogueList.value = sortedItems
        ElMessage.success('排序更新成功')
        // 重新加载列表以确保数据同步
        if (selectedGrandId.value) {
          await loadCatalogueList(selectedGrandId.value)
        }
      } else {
        ElMessage.error(res.result.msg || '更新排序失败')
      }
    } catch (error) {
      console.error('更新排序失败:', error)
      ElMessage.error('更新排序失败')
    }
  }

  /**
   * 下载商品
   */
  const downloadGoods = async (goods) => {
    if (!disInfo.value && !gbDisInfo.value) {
      ElMessage.warning('请先选择分销商')
      return
    }

    try {
      const disId = disInfo.value?.nxDistributerId || gbDisInfo.value?.gbDistributerId
      const dg = {
        nxDgDistributerId: disId,
        nxDgNxGoodsId: goods.nxGoodsId,
        nxDgGoodsName: goods.nxGoodsName,
        nxDgNxFatherId: selectedFatherId.value,
        nxDgNxFatherImg: '', // 需要从父级获取
        nxDgNxFatherName: selectedFatherName.value,
        nxDgGoodsDetail: goods.nxGoodsDetail,
        nxDgGoodsPlace: goods.nxGoodsPlace,
        nxDgGoodsBrand: goods.nxGoodsBrand,
        nxDgGoodsStandardname: goods.nxGoodsStandardname,
        nxDgGoodsStandardWeight: goods.nxGoodsStandardWeight,
        nxDgGoodsPinyin: goods.nxGoodsPinyin,
        nxDgGoodsPy: goods.nxGoodsPy,
        nxDgPullOff: 0,
        nxDgGoodsStatus: 0,
        nxDgNxGoodsFatherColor: selectedGrandColor.value || '',
        nxStandardEntities: goods.nxGoodsStandardEntities || [],
        nxAliasEntities: goods.nxAliasEntities || [],
        nxDgPurchaseAuto: -1,
      }

      const res = await downDisGoods(dg)
      if (res.result.code === 0) {
        // 更新商品状态（列表和搜索结果）
        const index = goodsList.value.findIndex(item => item.nxGoodsId === goods.nxGoodsId)
        if (index !== -1) {
          goodsList.value[index].isDownload = 1
          goodsList.value[index].nxDistributerGoodsEntity = res.result.data
        }
        ElMessage.success('下载成功')
      } else {
        ElMessage.error(res.result.msg || '下载失败')
      }
    } catch (error) {
      console.error('下载商品失败:', error)
      ElMessage.error('下载失败')
    }
  }

  /**
   * 取消下载商品
   */
  const cancelDownloadGoods = async (goods) => {
    if (!disInfo.value && !gbDisInfo.value) {
      ElMessage.warning('请先选择分销商')
      return
    }

    try {
      const disId = disInfo.value?.nxDistributerId || gbDisInfo.value?.gbDistributerId
      const data = {
        disId: disId,
        disGoodsId: goods.nxDistributerGoodsEntity?.nxDistributerGoodsId,
        disGoodsFatherId: goods.nxDistributerGoodsEntity?.nxDgDfgGoodsFatherId,
      }

      const res = await cancleDownDisGoods(data)
      if (res.result.code === 0) {
        // 更新商品状态（列表和搜索结果）
        const index = goodsList.value.findIndex(item => item.nxGoodsId === goods.nxGoodsId)
        if (index !== -1) {
          goodsList.value[index].isDownload = 0
          goodsList.value[index].nxDistributerGoodsEntity = null
        }
        ElMessage.success('取消下载成功')
      } else {
        ElMessage.error(res.result.msg || '取消下载失败')
      }
    } catch (error) {
      console.error('取消下载商品失败:', error)
      ElMessage.error('取消下载失败')
    }
  }

  /**
   * 添加别名
   */
  const addAlias = async (goodsId, aliasName) => {
    try {
      const data = {
        nxAlsGoodsId: goodsId,
        nxAliasName: aliasName
      }
      const res = await saveAlias(data)
      if (res.result.code === 0) {
        // 更新商品别名列表
        const goods = goodsList.value.find(item => item.nxGoodsId === goodsId)
        if (goods) {
          if (!goods.nxAliasEntities) {
            goods.nxAliasEntities = []
          }
          goods.nxAliasEntities.push(res.result.data)
        }
        ElMessage.success('添加别名成功')
        return res.result.data
      } else {
        ElMessage.error(res.result.msg || '添加别名失败')
      }
    } catch (error) {
      console.error('添加别名失败:', error)
      ElMessage.error('添加别名失败')
    }
  }

  /**
   * 更新别名
   */
  const updateAliasName = async (aliasId, aliasName) => {
    try {
      const data = {
        nxAliasId: aliasId,
        nxAliasName: aliasName
      }
      const res = await updateAlias(data)
      if (res && res.result) {
        // 更新商品别名列表
        goodsList.value.forEach(goods => {
          if (goods.nxAliasEntities) {
            const alias = goods.nxAliasEntities.find(a => a.nxAliasId === aliasId)
            if (alias) {
              alias.nxAliasName = aliasName
            }
          }
        })
        ElMessage.success('更新别名成功')
      } else {
        ElMessage.error('更新别名失败')
      }
    } catch (error) {
      console.error('更新别名失败:', error)
      ElMessage.error('更新别名失败')
    }
  }

  /**
   * 删除别名
   */
  const removeAlias = async (aliasId) => {
    try {
      const res = await deleteAlias(aliasId)
      if (res && res.result) {
        // 从商品别名列表中移除
        goodsList.value.forEach(goods => {
          if (goods.nxAliasEntities) {
            const index = goods.nxAliasEntities.findIndex(a => a.nxAliasId === aliasId)
            if (index !== -1) {
              goods.nxAliasEntities.splice(index, 1)
            }
          }
        })
        ElMessage.success('删除别名成功')
      } else {
        ElMessage.error('删除别名失败')
      }
    } catch (error) {
      console.error('删除别名失败:', error)
      ElMessage.error('删除别名失败')
    }
  }

  /**
   * 添加订货单位
   */
  const addStandard = async (goodsId, standardName) => {
    try {
      const data = {
        nxStandardName: standardName,
        nxSGoodsId: goodsId
      }
      const res = await saveStandard(data)
      if (res.result.code === 0) {
        // 重新加载商品列表
        await loadGoodsList(selectedFatherId.value, currentPage.value)
        ElMessage.success('添加订货单位成功')
        return res.result.data
      } else {
        ElMessage.error(res.result.msg || '添加订货单位失败')
      }
    } catch (error) {
      console.error('添加订货单位失败:', error)
      ElMessage.error('添加订货单位失败')
    }
  }

  /**
   * 更新订货单位
   */
  const updateStandardName = async (standard) => {
    try {
      const res = await updateStandard(standard)
      if (res.result.code === 0) {
        // 重新加载商品列表
        await loadGoodsList(selectedFatherId.value, currentPage.value)
        ElMessage.success('更新订货单位成功')
      } else {
        ElMessage.error(res.result.msg || '更新订货单位失败')
      }
    } catch (error) {
      console.error('更新订货单位失败:', error)
      ElMessage.error('更新订货单位失败')
    }
  }

  /**
   * 删除订货单位
   */
  const removeStandard = async (standardId) => {
    try {
      const res = await deleteStandard(standardId)
      if (res.result.code === 0) {
        // 重新加载商品列表
        await loadGoodsList(selectedFatherId.value, currentPage.value)
        ElMessage.success('删除订货单位成功')
      } else {
        ElMessage.error(res.result.msg || '删除订货单位失败')
      }
    } catch (error) {
      console.error('删除订货单位失败:', error)
      ElMessage.error('删除订货单位失败')
    }
  }

  /**
   * 重置状态
   */
  const reset = () => {
    treeData.value = []
    expandedKeys.value = []
    selectedGrandId.value = null
    catalogueList.value = []
    selectedFatherId.value = null
    goodsList.value = []
    currentPage.value = 1
    totalPage.value = 0
    isSearchingCatalogue.value = false
    isSearchingGoods.value = false
  }

  return {
    // State
    disInfo,
    gbDisInfo,
    treeData,
    expandedKeys,
    selectedGrandId,
    selectedGrandName,
    selectedGrandColor,
    catalogueList,
    selectedFatherId,
    selectedFatherName,
    catalogueSearchStr,
    isSearchingCatalogue,
    catalogueSearchResults,
    catalogueSearchType,
    goodsList,
    currentPage,
    totalPage,
    totalCount,
    limit,
    goodsSearchStr,
    goodsSearchType,
    isSearchingGoods,
    
    // Computed
    displayCatalogueList,
    displayGoodsList,
    
    // Actions
    initDistributerInfo,
    setDisInfo,
    setGbDisInfo,
    initTreeData,
    selectGrand,
    loadCatalogueList,
    selectFather,
    loadGoodsList,
    searchCatalogue,
    searchGoods,
    updateCatalogueSort,
    downloadGoods,
    cancelDownloadGoods,
    addAlias,
    updateAliasName,
    removeAlias,
    addStandard,
    updateStandardName,
    removeStandard,
    reset
  }
})

