import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])

  // 从localStorage加载购物车
  const loadCart = () => {
    const saved = localStorage.getItem('cart')
    if (saved) {
      items.value = JSON.parse(saved)
    }
  }

  // 保存到localStorage
  const saveCart = () => {
    localStorage.setItem('cart', JSON.stringify(items.value))
  }

  // 添加到购物车
  const addItem = (product, quantity = 1) => {
    const existingItem = items.value.find(item => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      items.value.push({
        id: product.id,
        name: product.name,
        price: product.price,
        coverImage: product.coverImage,
        quantity: quantity,
        stock: product.stock
      })
    }

    saveCart()
  }

  // 更新数量
  const updateQuantity = (productId, quantity) => {
    const item = items.value.find(item => item.id === productId)
    if (item) {
      item.quantity = quantity
      if (item.quantity <= 0) {
        removeItem(productId)
      } else {
        saveCart()
      }
    }
  }

  // 移除商品
  const removeItem = (productId) => {
    items.value = items.value.filter(item => item.id !== productId)
    saveCart()
  }

  // 清空购物车
  const clearCart = () => {
    items.value = []
    saveCart()
  }

  // 计算总数量
  const totalCount = computed(() => {
    return items.value.reduce((total, item) => total + item.quantity, 0)
  })

  // 计算总价
  const totalPrice = computed(() => {
    return items.value.reduce((total, item) => total + item.price * item.quantity, 0)
  })

  // 获取选中的商品
  const selectedItems = computed(() => {
    return items.value.filter(item => item.selected)
  })

  return {
    items,
    totalCount,
    totalPrice,
    selectedItems,
    loadCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }
})
