<template>
  <div class="payment">
    <van-nav-bar title="支付订单" left-arrow @click-left="$router.back()" fixed />

    <div class="content" v-if="order">
      <van-cell-group>
        <van-cell title="订单号" :value="order.orderNumber" />
        <van-cell title="订单金额" :value="`¥${order.totalAmount}`" />
      </van-cell-group>

      <div class="payment-methods">
        <div class="section-title">选择支付方式</div>
        <van-radio-group v-model="paymentMethod">
          <van-cell-group>
            <van-cell title="微信支付" clickable @click="paymentMethod = 'wechat'">
              <template #icon>
                <van-icon name="wechat" color="#09bb07" size="24" style="margin-right: 12px;" />
              </template>
              <template #right-icon>
                <van-radio name="wechat" />
              </template>
            </van-cell>
            <van-cell title="支付宝" clickable @click="paymentMethod = 'alipay'">
              <template #icon>
                <van-icon name="alipay" color="#1677ff" size="24" style="margin-right: 12px;" />
              </template>
              <template #right-icon>
                <van-radio name="alipay" />
              </template>
            </van-cell>
            <van-cell title="银行转账" clickable @click="paymentMethod = 'bank'">
              <template #icon>
                <van-icon name="balance-o" color="#ff976a" size="24" style="margin-right: 12px;" />
              </template>
              <template #right-icon>
                <van-radio name="bank" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </div>

      <div class="payment-footer">
        <van-button type="primary" size="large" :loading="loading" @click="handlePay">
          确认支付 ¥{{ order.totalAmount }}
        </van-button>
      </div>
    </div>

    <!-- 二维码支付对话框 -->
    <van-dialog v-model:show="qrcodeVisible" title="扫码支付" :show-cancel-button="false">
      <div class="qrcode-container">
        <canvas ref="qrcodeCanvas" width="200" height="200"></canvas>
        <div class="qrcode-tip">请使用{{ paymentMethod === 'wechat' ? '微信' : '支付宝' }}扫码支付</div>
      </div>
    </van-dialog>

    <!-- 银行转账信息对话框 -->
    <van-dialog v-model:show="bankInfoVisible" title="银行转账信息" :show-cancel-button="false">
      <div class="bank-info" v-if="bankInfo">
        <van-cell-group>
          <van-cell title="银行名称" :value="bankInfo.bankName" />
          <van-cell title="账户名" :value="bankInfo.accountName" />
          <van-cell title="账号" :value="bankInfo.accountNumber" />
          <van-cell title="转账金额" :value="`¥${order.totalAmount}`" />
          <van-cell title="备注" :value="bankInfo.remark" />
        </van-cell-group>
        <div class="bank-tip">
          <van-notice-bar
            text="转账后请联系客服确认，我们会尽快为您开通服务。"
            left-icon="info-o"
          />
        </div>
      </div>
    </van-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast, showLoadingToast, closeToast } from 'vant'
import QRCode from 'qrcode'
import { orderAPI, paymentAPI } from '../api'

const route = useRoute()
const router = useRouter()

const order = ref(null)
const paymentMethod = ref('wechat')
const loading = ref(false)
const qrcodeVisible = ref(false)
const bankInfoVisible = ref(false)
const bankInfo = ref(null)
const qrcodeCanvas = ref(null)

const loadOrder = async () => {
  try {
    const res = await orderAPI.getDetail(route.params.orderId)
    order.value = res.data
  } catch (error) {
    showToast('加载订单失败')
  }
}

const handlePay = async () => {
  loading.value = true

  try {
    let res

    if (paymentMethod.value === 'wechat') {
      res = await paymentAPI.createWechat({ orderId: order.value.id })
      // 显示二维码
      await showQRCode(res.data.qrCode)
      // 开始轮询支付状态
      startPollingPaymentStatus()
    } else if (paymentMethod.value === 'alipay') {
      res = await paymentAPI.createAlipay({ orderId: order.value.id })
      // 跳转到支付宝支付页面
      window.location.href = res.data.paymentUrl
    } else if (paymentMethod.value === 'bank') {
      res = await paymentAPI.createBank({ orderId: order.value.id })
      bankInfo.value = res.data.bankInfo
      bankInfoVisible.value = true
    }
  } catch (error) {
    showToast('创建支付失败')
  } finally {
    loading.value = false
  }
}

const showQRCode = async (url) => {
  qrcodeVisible.value = true
  await new Promise(resolve => setTimeout(resolve, 100))

  if (qrcodeCanvas.value) {
    QRCode.toCanvas(qrcodeCanvas.value, url, {
      width: 200,
      margin: 1
    })
  }
}

let pollingTimer = null

const startPollingPaymentStatus = () => {
  pollingTimer = setInterval(async () => {
    try {
      const res = await paymentAPI.getStatus(order.value.id)
      if (res.data.paymentStatus === 'paid') {
        clearInterval(pollingTimer)
        qrcodeVisible.value = false
        showToast('支付成功')
        router.push(`/order/${order.value.id}`)
      }
    } catch (error) {
      // 忽略轮询错误
    }
  }, 2000)
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.payment {
  padding-top: 46px;
  min-height: 100vh;
  background-color: #f7f8fa;
}

.content {
  padding: 10px;
}

.payment-methods {
  margin-top: 10px;
  background: #fff;
  padding: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 12px;
}

.payment-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: #fff;
  border-top: 1px solid #eee;
}

.qrcode-container {
  padding: 20px;
  text-align: center;
}

.qrcode-tip {
  margin-top: 12px;
  font-size: 14px;
  color: #969799;
}

.bank-info {
  padding: 16px;
}

.bank-tip {
  margin-top: 16px;
}
</style>
