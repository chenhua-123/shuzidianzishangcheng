<template>
  <div class="order-detail">
    <van-nav-bar title="订单详情" left-arrow @click-left="$router.back()" fixed />
    <div class="content" v-if="order">
      <van-cell-group>
        <van-cell title="订单号" :value="order.orderNumber" />
        <van-cell title="订单状态" :value="getStatusText(order.status)" />
        <van-cell title="支付状态" :value="getPaymentStatusText(order.paymentStatus)" />
        <van-cell title="总金额" :value="`¥${order.totalAmount}`" />
        <van-cell title="创建时间" :value="order.createdAt" />
      </van-cell-group>

      <van-cell-group title="商品清单">
        <van-card
          v-for="item in order.items"
          :key="item.id"
          :thumb="item.productImage"
          :title="item.productName"
          :price="item.price"
          :num="item.quantity"
        >
          <template #footer v-if="item.deliveryContent && order.paymentStatus === 'paid'">
            <div class="delivery-content">
              <div class="delivery-title">商品内容：</div>
              <div v-html="item.deliveryContent"></div>
              <van-button
                v-if="item.deliveryLink"
                type="primary"
                size="small"
                @click="openLink(item.deliveryLink)"
              >
                查看/下载
              </van-button>
            </div>
          </template>
        </van-card>
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { orderAPI } from '../api'

const route = useRoute()
const order = ref(null)

const loadOrder = async () => {
  const res = await orderAPI.getDetail(route.params.id)
  order.value = res.data
}

const getStatusText = (status) => {
  const map = {
    pending: '待支付',
    paid: '已支付',
    delivered: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getPaymentStatusText = (status) => {
  const map = {
    unpaid: '未支付',
    paid: '已支付',
    refunded: '已退款'
  }
  return map[status] || status
}

const openLink = (url) => {
  window.open(url, '_blank')
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.order-detail {
  padding-top: 46px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 10px;
}

.delivery-content {
  margin-top: 12px;
  padding: 12px;
  background: #f7f8fa;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.6;
}

.delivery-title {
  font-weight: bold;
  margin-bottom: 8px;
}
</style>
