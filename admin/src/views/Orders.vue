<template>
  <div class="orders">
    <h2>订单管理</h2>

    <el-card style="margin-top: 20px;">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="订单号">
          <el-input v-model="searchForm.keyword" placeholder="订单号/邮箱/手机" clearable />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="待支付" value="pending" />
            <el-option label="已支付" value="paid" />
            <el-option label="已发货" value="delivered" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付状态">
          <el-select v-model="searchForm.paymentStatus" placeholder="全部" clearable>
            <el-option label="未支付" value="unpaid" />
            <el-option label="已支付" value="paid" />
            <el-option label="已退款" value="refunded" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="orders" border style="margin-top: 20px;" v-loading="loading">
        <el-table-column prop="orderNumber" label="订单号" width="200" />
        <el-table-column label="商品信息" min-width="250">
          <template #default="{ row }">
            <div v-for="item in row.items" :key="item.id" style="margin-bottom: 5px;">
              {{ item.productName }} x {{ item.quantity }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="100">
          <template #default="{ row }">
            ¥{{ row.totalAmount }}
          </template>
        </el-table-column>
        <el-table-column label="支付方式" width="100">
          <template #default="{ row }">
            <span v-if="row.paymentMethod === 'wechat'">微信支付</span>
            <span v-else-if="row.paymentMethod === 'alipay'">支付宝</span>
            <span v-else-if="row.paymentMethod === 'bank'">银行转账</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="支付状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.paymentStatus === 'paid'" type="success">已支付</el-tag>
            <el-tag v-else-if="row.paymentStatus === 'unpaid'" type="warning">未支付</el-tag>
            <el-tag v-else type="info">已退款</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="订单状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'pending'" type="warning">待支付</el-tag>
            <el-tag v-else-if="row.status === 'paid'" type="primary">已支付</el-tag>
            <el-tag v-else-if="row.status === 'delivered'" type="success">已发货</el-tag>
            <el-tag v-else-if="row.status === 'completed'" type="success">已完成</el-tag>
            <el-tag v-else type="info">已取消</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.paymentMethod === 'bank' && row.paymentStatus === 'unpaid'"
              link
              type="success"
              @click="handleConfirmPayment(row)"
            >
              确认支付
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end;"
        @size-change="loadOrders"
        @current-change="loadOrders"
      />
    </el-card>

    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="订单详情"
      width="800px"
    >
      <div v-if="currentOrder">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ currentOrder.orderNumber }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">{{ currentOrder.status }}</el-descriptions-item>
          <el-descriptions-item label="支付状态">{{ currentOrder.paymentStatus }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ currentOrder.paymentMethod }}</el-descriptions-item>
          <el-descriptions-item label="总金额">¥{{ currentOrder.totalAmount }}</el-descriptions-item>
          <el-descriptions-item label="买家邮箱">{{ currentOrder.buyerEmail }}</el-descriptions-item>
          <el-descriptions-item label="买家电话">{{ currentOrder.buyerPhone }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentOrder.createdAt }}</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin-top: 20px;">商品清单</h4>
        <el-table :data="currentOrder.items" border>
          <el-table-column prop="productName" label="商品名称" />
          <el-table-column prop="price" label="单价" width="100" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="subtotal" label="小计" width="100" />
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { orderAPI } from '../api'

const loading = ref(false)
const orders = ref([])
const detailVisible = ref(false)
const currentOrder = ref(null)

const searchForm = reactive({
  keyword: '',
  status: '',
  paymentStatus: ''
})

const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0
})

const loadOrders = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      ...searchForm
    }

    const res = await orderAPI.getList(params)
    orders.value = res.data.orders
    pagination.total = res.data.pagination.total
  } catch (error) {
    ElMessage.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadOrders()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.paymentStatus = ''
  pagination.page = 1
  loadOrders()
}

const handleView = async (row) => {
  try {
    const res = await orderAPI.getDetail(row.id)
    currentOrder.value = res.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('加载订单详情失败')
  }
}

const handleConfirmPayment = async (row) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入银行交易号', '确认支付', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入交易号'
    })

    await orderAPI.confirmBankPayment(row.id, { transactionId: value })
    ElMessage.success('支付确认成功，已自动发货')
    loadOrders()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.orders h2 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}
</style>
