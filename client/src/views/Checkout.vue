<template>
  <div class="checkout">
    <van-nav-bar title="确认订单" left-arrow @click-left="$router.back()" fixed />

    <div class="content">
      <van-form @submit="handleSubmit">
        <van-cell-group title="联系信息">
          <van-field
            v-model="form.buyerEmail"
            name="email"
            label="邮箱"
            placeholder="用于接收数字商品"
            :rules="[{ required: true, message: '请填写邮箱' }]"
          />
          <van-field
            v-model="form.buyerPhone"
            name="phone"
            label="手机号"
            placeholder="手机号"
          />
        </van-cell-group>

        <van-cell-group title="商品清单">
          <van-card
            v-for="item in orderItems"
            :key="item.id"
            :thumb="item.coverImage"
            :title="item.name"
            :price="item.price"
            :num="item.quantity"
          />
        </van-cell-group>

        <van-cell-group>
          <van-field
            v-model="form.remark"
            rows="2"
            autosize
            label="备注"
            type="textarea"
            placeholder="选填"
          />
        </van-cell-group>

        <van-submit-bar
          :price="totalAmount * 100"
          button-text="提交订单"
          @submit="handleSubmit"
        />
      </van-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { productAPI, orderAPI } from '../api'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const orderItems = ref([])

const form = reactive({
  buyerEmail: '',
  buyerPhone: '',
  remark: ''
})

const totalAmount = computed(() => {
  return orderItems.value.reduce((total, item) => total + item.price * item.quantity, 0)
})

const loadItems = async () => {
  if (route.query.direct === 'true') {
    // 直接购买
    const res = await productAPI.getDetail(route.query.productId)
    orderItems.value = [{
      ...res.data,
      quantity: 1
    }]
  } else {
    // 从购物车结算
    const ids = route.query.ids.split(',').map(Number)
    orderItems.value = cartStore.items.filter(item => ids.includes(item.id))
  }
}

const handleSubmit = async () => {
  if (!form.buyerEmail) {
    showToast('请填写邮箱')
    return
  }

  showLoadingToast({ message: '提交中...', forbidClick: true })

  try {
    const res = await orderAPI.create({
      items: orderItems.value.map(item => ({
        productId: item.id,
        quantity: item.quantity
      })),
      buyerEmail: form.buyerEmail,
      buyerPhone: form.buyerPhone,
      remark: form.remark
    })

    closeToast()
    showToast('订单创建成功')

    // 清除购物车中已购买的商品
    if (route.query.direct !== 'true') {
      orderItems.value.forEach(item => {
        cartStore.removeItem(item.id)
      })
    }

    // 跳转到支付页面
    router.replace(`/payment/${res.data.id}`)
  } catch (error) {
    closeToast()
    showToast('创建订单失败')
  }
}

onMounted(() => {
  loadItems()
})
</script>

<style scoped>
.checkout {
  padding-top: 46px;
  padding-bottom: 60px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding-bottom: 20px;
}
</style>
