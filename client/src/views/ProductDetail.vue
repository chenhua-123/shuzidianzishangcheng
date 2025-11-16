<template>
  <div class="product-detail" v-if="product">
    <van-nav-bar title="商品详情" left-arrow @click-left="$router.back()" fixed />

    <div class="content">
      <van-swipe :autoplay="3000" class="swipe">
        <van-swipe-item v-if="product.coverImage">
          <van-image :src="product.coverImage" fit="cover" class="swipe-image" />
        </van-swipe-item>
        <van-swipe-item v-for="(img, index) in product.images" :key="index">
          <van-image :src="img" fit="cover" class="swipe-image" />
        </van-swipe-item>
      </van-swipe>

      <div class="info-card">
        <div class="price-row">
          <span class="price">¥{{ product.price }}</span>
          <span v-if="product.originalPrice" class="original-price">¥{{ product.originalPrice }}</span>
        </div>
        <div class="name">{{ product.name }}</div>
        <div class="desc">{{ product.description }}</div>
        <div class="meta">
          <span>销量: {{ product.sales }}</span>
          <span>库存: {{ product.stock === -1 ? '充足' : product.stock }}</span>
        </div>
      </div>

      <div class="detail-card">
        <div class="card-title">商品详情</div>
        <div class="detail-content" v-html="product.detailContent"></div>
      </div>
    </div>

    <van-goods-action>
      <van-goods-action-icon icon="cart-o" text="购物车" :badge="cartStore.totalCount || ''" @click="goToCart" />
      <van-goods-action-button type="warning" text="加入购物车" @click="handleAddCart" />
      <van-goods-action-button type="danger" text="立即购买" @click="handleBuyNow" />
    </van-goods-action>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showSuccessToast } from 'vant'
import { productAPI } from '../api'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const product = ref(null)

const loadProduct = async () => {
  try {
    const res = await productAPI.getDetail(route.params.id)
    product.value = res.data
  } catch (error) {
    showToast('加载商品失败')
  }
}

const handleAddCart = () => {
  if (!product.value) return

  cartStore.addItem(product.value, 1)
  showSuccessToast('已加入购物车')
}

const handleBuyNow = () => {
  if (!product.value) return

  // 直接购买，跳过购物车
  router.push({
    path: '/checkout',
    query: {
      direct: 'true',
      productId: product.value.id
    }
  })
}

const goToCart = () => {
  router.push('/cart')
}

onMounted(() => {
  loadProduct()
})
</script>

<style scoped>
.product-detail {
  padding-top: 46px;
  padding-bottom: 50px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding-bottom: 20px;
}

.swipe {
  height: 375px;
  background-color: #fff;
}

.swipe-image {
  width: 100%;
  height: 100%;
}

.info-card {
  background: #fff;
  padding: 16px;
  margin-top: 10px;
}

.price-row {
  margin-bottom: 8px;
}

.price {
  font-size: 24px;
  color: #ee0a24;
  font-weight: bold;
}

.original-price {
  font-size: 14px;
  color: #969799;
  text-decoration: line-through;
  margin-left: 8px;
}

.name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
}

.desc {
  font-size: 14px;
  color: #646566;
  margin-bottom: 12px;
}

.meta {
  display: flex;
  gap: 20px;
  font-size: 12px;
  color: #969799;
}

.detail-card {
  background: #fff;
  padding: 16px;
  margin-top: 10px;
}

.card-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 12px;
}

.detail-content {
  font-size: 14px;
  line-height: 1.6;
  color: #646566;
}
</style>
