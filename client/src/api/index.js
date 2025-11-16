import request from '../utils/request'

// 商品相关
export const productAPI = {
  getList: (params) => request.get('/products', { params }),
  getDetail: (id) => request.get(`/products/${id}`)
}

// 分类相关
export const categoryAPI = {
  getList: () => request.get('/categories')
}

// 订单相关
export const orderAPI = {
  create: (data) => request.post('/orders', data),
  getList: (params) => request.get('/orders', { params }),
  getDetail: (id) => request.get(`/orders/${id}`)
}

// 支付相关
export const paymentAPI = {
  createWechat: (data) => request.post('/payment/wechat', data),
  createAlipay: (data) => request.post('/payment/alipay', data),
  createBank: (data) => request.post('/payment/bank', data),
  getStatus: (orderId) => request.get(`/payment/status/${orderId}`)
}

// 用户相关
export const authAPI = {
  register: (data) => request.post('/auth/register', data),
  login: (data) => request.post('/auth/login', data),
  getCurrentUser: () => request.get('/auth/me')
}
