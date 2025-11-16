<template>
  <div class="orders">
    <van-nav-bar title="我的订单" left-arrow @click-left="$router.back()" fixed />
    <div class="content">
      <van-list>
        <van-card
          v-for="order in orders"
          :key="order.id"
          :title="`订单号: ${order.orderNumber}`"
          @click="goToDetail(order.id)"
        >
          <template #tags>
            <van-tag :type="getStatusType(order.status)">{{ getStatusText(order.status) }}</van-tag>
          </template>
          <template #footer>
            <div>总金额: ¥{{ order.totalAmount }}</div>
          </template>
        </van-card>
      </van-list>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { orderAPI } from '../api'

const router = useRouter()
const orders = ref([])

const loadOrders = async () => {
  const res = await orderAPI.getList()
  orders.value = res.data.orders
}

const goToDetail = (id) => {
  router.push(`/order/${id}`)
}

const getStatusType = (status) => {
  const map = {
    pending: 'warning',
    paid: 'primary',
    delivered: 'success',
    completed: 'success',
    cancelled: 'default'
  }
  return map[status] || 'default'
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

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.orders {
  padding-top: 46px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 10px;
}
</style>
