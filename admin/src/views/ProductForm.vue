<template>
  <div class="product-form">
    <el-page-header @back="$router.back()" :title="isEdit ? '编辑商品' : '添加商品'" />

    <el-card style="margin-top: 20px;">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>

        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :precision="2" :min="0" />
        </el-form-item>

        <el-form-item label="原价">
          <el-input-number v-model="form.originalPrice" :precision="2" :min="0" />
        </el-form-item>

        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="-1" />
          <span style="margin-left: 10px; color: #909399;">-1表示无限库存</span>
        </el-form-item>

        <el-form-item label="简短描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="商品简短描述"
          />
        </el-form-item>

        <el-form-item label="详细介绍">
          <el-input
            v-model="form.detailContent"
            type="textarea"
            :rows="6"
            placeholder="商品详细介绍（支持HTML）"
          />
        </el-form-item>

        <el-form-item label="封面图片">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            :on-success="handleCoverSuccess"
            :before-upload="beforeUpload"
            :show-file-list="false"
          >
            <img v-if="form.coverImage" :src="form.coverImage" class="cover-image" />
            <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>

        <el-form-item label="发货内容" prop="deliveryContent">
          <el-input
            v-model="form.deliveryContent"
            type="textarea"
            :rows="4"
            placeholder="购买后发送给用户的内容"
          />
        </el-form-item>

        <el-form-item label="发货链接">
          <el-input v-model="form.deliveryLink" placeholder="下载链接或访问地址" />
        </el-form-item>

        <el-form-item label="发货方式">
          <el-radio-group v-model="form.deliveryType">
            <el-radio label="auto">自动发货</el-radio>
            <el-radio label="manual">手动发货</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="active">上架</el-radio>
            <el-radio label="inactive">下架</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="推荐">
          <el-switch v-model="form.featured" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleSubmit">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { productAPI, categoryAPI } from '../api'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const loading = ref(false)
const formRef = ref(null)
const categories = ref([])

const uploadUrl = '/api/upload/single'
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`
}

const form = reactive({
  name: '',
  categoryId: null,
  price: 0,
  originalPrice: null,
  stock: -1,
  description: '',
  detailContent: '',
  coverImage: '',
  deliveryContent: '',
  deliveryLink: '',
  deliveryType: 'auto',
  status: 'active',
  featured: false
})

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }],
  deliveryContent: [{ required: true, message: '请输入发货内容', trigger: 'blur' }]
}

const loadCategories = async () => {
  try {
    const res = await categoryAPI.getList()
    categories.value = res.data
  } catch (error) {
    ElMessage.error('加载分类失败')
  }
}

const loadProduct = async () => {
  if (!isEdit.value) return

  try {
    const res = await productAPI.getDetail(route.params.id)
    Object.assign(form, res.data)
  } catch (error) {
    ElMessage.error('加载商品信息失败')
  }
}

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB')
    return false
  }
  return true
}

const handleCoverSuccess = (response) => {
  if (response.success) {
    form.coverImage = response.data.url
    ElMessage.success('上传成功')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true

    try {
      if (isEdit.value) {
        await productAPI.update(route.params.id, form)
        ElMessage.success('更新成功')
      } else {
        await productAPI.create(form)
        ElMessage.success('创建成功')
      }

      router.push('/products')
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      loading.value = false
    }
  })
}

onMounted(() => {
  loadCategories()
  loadProduct()
})
</script>

<style scoped>
.cover-image {
  width: 148px;
  height: 148px;
  display: block;
  border-radius: 4px;
  object-fit: cover;
}

.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 148px;
  height: 148px;
  text-align: center;
  line-height: 148px;
  border: 1px dashed #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
}

.cover-uploader-icon:hover {
  border-color: #409EFF;
}
</style>
