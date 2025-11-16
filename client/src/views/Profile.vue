<template>
  <div class="profile">
    <van-nav-bar title="我的" fixed />
    <div class="content">
      <van-cell-group>
        <van-cell title="我的订单" is-link to="/orders" icon="orders-o" />
        <van-cell title="登录/注册" is-link to="/login" icon="user-o" v-if="!isLoggedIn" />
      </van-cell-group>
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
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref(3)

const isLoggedIn = computed(() => {
  return !!localStorage.getItem('user_token')
})

const handleTabChange = (index) => {
  const routes = ['/', '/category', '/cart', '/profile']
  router.push(routes[index])
}
</script>

<style scoped>
.profile {
  padding-top: 46px;
  padding-bottom: 50px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 10px;
}
</style>
