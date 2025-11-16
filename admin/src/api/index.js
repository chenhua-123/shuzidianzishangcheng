import request from '../utils/request'

// 认证相关
export const authAPI = {
  login: (data) => request.post('/auth/login', data),
  getCurrentUser: () => request.get('/auth/me')
}

// 商品相关
export const productAPI = {
  getList: (params) => request.get('/products', { params }),
  getDetail: (id) => request.get(`/products/${id}`),
  create: (data) => request.post('/products', data),
  update: (id, data) => request.put(`/products/${id}`, data),
  delete: (id) => request.delete(`/products/${id}`),
  batchUpdateStatus: (data) => request.post('/products/batch/status', data)
}

// 分类相关
export const categoryAPI = {
  getList: () => request.get('/categories'),
  create: (data) => request.post('/categories', data),
  update: (id, data) => request.put(`/categories/${id}`, data),
  delete: (id) => request.delete(`/categories/${id}`)
}

// 订单相关
export const orderAPI = {
  getList: (params) => request.get('/orders', { params }),
  getDetail: (id) => request.get(`/orders/${id}`),
  updateStatus: (id, data) => request.put(`/orders/${id}/status`, data),
  getStats: () => request.get('/orders/stats/overview'),
  confirmBankPayment: (id, data) => request.post(`/payment/bank/${id}/confirm`, data)
}

// 上传相关
export const uploadAPI = {
  uploadSingle: (formData) => request.post('/upload/single', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  uploadMultiple: (formData) => request.post('/upload/multiple', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
