<template>
  <div class="category">
    <van-nav-bar title="分类" fixed />
    <div class="content">
      <van-grid :column-num="3">
        <van-grid-item
          v-for="cat in categories"
          :key="cat.id"
          :text="cat.name"
          icon="apps-o"
          @click="handleCategory(cat.id)"
        />
      </van-grid>
    </div>
    <van-tabbar v-model="activeTab" @change="handleTabChange">
      <van-tabbar-item icon="home-o">首页</van-tabbar-item>
      <van-tabbar-item icon="apps-o">分类</van-tabbar-item>
      <van-tabbar-item icon="shopping-cart-o">购物车</van-tabbar-item>
      <van-tabbar-item icon="user-o">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { categoryAPI } from '../api'

const router = useRouter()
const activeTab = ref(1)
const categories = ref([])

const loadCategories = async () => {
  const res = await categoryAPI.getList()
  categories.value = res.data
}

const handleCategory = (id) => {
  router.push({ path: '/', query: { categoryId: id } })
}

const handleTabChange = (index) => {
  const routes = ['/', '/category', '/cart', '/profile']
  router.push(routes[index])
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.category {
  padding-top: 46px;
  padding-bottom: 50px;
  min-height: 100vh;
}

.content {
  padding: 10px;
}
</style>
