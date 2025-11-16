<template>
  <div class="cart">
    <van-nav-bar title="购物车" left-arrow @click-left="$router.back()" fixed />

    <div class="content">
      <van-empty v-if="cartStore.items.length === 0" description="购物车是空的" />

      <van-checkbox-group v-else v-model="selectedIds">
        <van-card
          v-for="item in cartStore.items"
          :key="item.id"
          :thumb="item.coverImage"
          :title="item.name"
          :price="item.price"
          class="cart-item"
        >
          <template #footer>
            <van-stepper
              v-model="item.quantity"
              :max="item.stock === -1 ? 999 : item.stock"
              @change="handleQuantityChange(item.id, $event)"
            />
          </template>
          <template #tags>
            <van-tag plain type="primary" v-if="item.stock !== -1">库存: {{ item.stock }}</van-tag>
          </template>
        </van-card>
      </van-checkbox-group>
    </div>

    <van-submit-bar
      v-if="cartStore.items.length > 0"
      :price="totalPrice * 100"
      button-text="去结算"
      @submit="handleCheckout"
    >
      <van-checkbox v-model="selectAll" @change="handleSelectAll">全选</van-checkbox>
    </van-submit-bar>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

const selectedIds = ref([])
const selectAll = ref(false)

const totalPrice = computed(() => {
  return cartStore.items.reduce((total, item) => total + item.price * item.quantity, 0)
})

const handleQuantityChange = (productId, quantity) => {
  cartStore.updateQuantity(productId, quantity)
}

const handleSelectAll = (checked) => {
  if (checked) {
    selectedIds.value = cartStore.items.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleCheckout = () => {
  if (selectedIds.value.length === 0) {
    showToast('请选择商品')
    return
  }

  router.push({
    path: '/checkout',
    query: {
      ids: selectedIds.value.join(',')
    }
  })
}
</script>

<style scoped>
.cart {
  padding-top: 46px;
  padding-bottom: 60px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 10px;
}

.cart-item {
  margin-bottom: 10px;
}
</style>
