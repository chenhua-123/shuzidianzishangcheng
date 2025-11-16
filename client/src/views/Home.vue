<template>
  <div class="home">
    <van-nav-bar title="数字商城" fixed />

    <div class="content">
      <!-- 分类导航 -->
      <van-sidebar v-model="activeCategory" class="sidebar">
        <van-sidebar-item
          v-for="cat in categories"
          :key="cat.id"
          :title="cat.name"
          @click="handleCategoryChange(cat.id)"
        />
      </van-sidebar>

      <!-- 商品列表 -->
      <div class="products">
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="loadProducts"
        >
          <div
            v-for="product in products"
            :key="product.id"
            class="product-item"
            @click="goToDetail(product.id)"
          >
            <van-image
              :src="product.coverImage"
              fit="cover"
              class="product-image"
            />
            <div class="product-info">
              <div class="product-name">{{ product.name }}</div>
              <div class="product-desc">{{ product.description }}</div>
              <div class="product-footer">
                <span class="price">¥{{ product.price }}</span>
                <span class="sales">已售{{ product.sales }}</span>
              </div>
            </div>
          </div>
        </van-list>
      </div>
    </div>

    <!-- 底部导航 -->
    <van-tabbar v-model="activeTab" @change="handleTabChange">
      <van-tabbar-item icon="home-o">首页</van-tabbar-item>
      <van-tabbar-item icon="apps-o">分类</van-tabbar-item>
      <van-tabbar-item icon="shopping-cart-o" :badge="cartStore.totalCount || ''">购物车</van-tabbar-item>
      <van-tabbar-item icon="user-o">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { productAPI, categoryAPI } from '../api'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

const activeTab = ref(0)
const activeCategory = ref(0)
const categories = ref([])
const products = ref([])
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const currentCategoryId = ref(null)

const loadCategories = async () => {
  try {
    const res = await categoryAPI.getList()
    categories.value = [{ id: null, name: '全部' }, ...res.data]
  } catch (error) {
    showToast('加载分类失败')
  }
}

const loadProducts = async () => {
  if (finished.value) return

  loading.value = true

  try {
    const params = {
      page: page.value,
      limit: 20,
      status: 'active'
    }

    if (currentCategoryId.value) {
      params.categoryId = currentCategoryId.value
    }

    const res = await productAPI.getList(params)

    if (res.data.products.length === 0) {
      finished.value = true
    } else {
      products.value = [...products.value, ...res.data.products]
      page.value++
    }
  } catch (error) {
    showToast('加载商品失败')
  } finally {
    loading.value = false
  }
}

const handleCategoryChange = (categoryId) => {
  currentCategoryId.value = categoryId
  products.value = []
  page.value = 1
  finished.value = false
  loadProducts()
}

const goToDetail = (id) => {
  router.push(`/product/${id}`)
}

const handleTabChange = (index) => {
  const routes = ['/', '/category', '/cart', '/profile']
  router.push(routes[index])
}

onMounted(() => {
  cartStore.loadCart()
  loadCategories()
})
</script>

<style scoped>
.home {
  padding-top: 46px;
  padding-bottom: 50px;
}

.content {
  display: flex;
  height: calc(100vh - 96px);
}

.sidebar {
  width: 80px;
  flex-shrink: 0;
}

.products {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.product-item {
  display: flex;
  background: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
}

.product-image {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-desc {
  font-size: 12px;
  color: #969799;
  margin-bottom: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.price {
  font-size: 18px;
  color: #ee0a24;
  font-weight: bold;
}

.sales {
  font-size: 12px;
  color: #969799;
}
</style>
