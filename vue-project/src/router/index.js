import { createRouter, createWebHistory } from 'vue-router'
import AdminIndex from '@/views/admin/index.vue'
import IbookIndex from '@/views/ibook/index.vue'

const routes = [
  {
    path: '/',
    redirect: '/admin'
  },
  {
    path: '/admin',
    name: 'Admin',
    component: AdminIndex
  },
  {
    path: '/ibook',
    name: 'Ibook',
    component: IbookIndex
  },
  {
    path: '/add-goods',
    name: 'AddGoods',
    component: () => import('@/views/ibook/AddGoods.vue')
  },
  {
    path: '/edit-goods',
    name: 'EditGoods',
    component: () => import('@/views/ibook/EditGoods.vue')
  },
  {
    path: '/edit-picture',
    name: 'EditPicture',
    component: () => import('@/views/ibook/EditPicture.vue')
  },
  {
    path: '/move-goods',
    name: 'MoveGoods',
    component: () => import('@/views/ibook/MoveGoods.vue')
  },
  {
    path: '/replace-temp',
    name: 'ReplaceTemp',
    component: () => import('@/views/ibook/ReplaceTemp.vue')
  },
  {
    path: '/exchange-goods',
    name: 'ExchangeGoods',
    component: () => import('@/views/ibook/ExchangeGoods.vue')
  },
  {
    path: '/goods-list',
    name: 'GoodsList',
    component: () => import('@/views/ibook/GoodsList.vue')
  },
  {
    path: '/move-goods-list',
    name: 'MoveGoodsList',
    component: () => import('@/views/ibook/MoveGoodsList.vue')
  },
  {
    path: '/add-catalogue',
    name: 'AddCatalogue',
    component: () => import('@/views/ibook/AddCatalogue.vue')
  },
  {
    path: '/prompt-manage',
    name: 'PromptManage',
    component: () => import('@/views/admin/PromptManage.vue')
  },
  {
    path: '/excel-upload',
    name: 'ExcelUpload',
    component: () => import('@/views/ibook/ExcelUpload.vue')
  }
]

// 根据环境变量决定 base path
// 本地开发时使用 '/'，部署时使用 '/ibook/'
const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
const basePath = isDev ? '/' : '/ibook/'

console.log('Router - NODE_ENV:', process.env.NODE_ENV)
console.log('Router - basePath:', basePath)

const router = createRouter({
  history: createWebHistory(basePath),
  routes
})

export default router

