<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';

import * as productApi from '@/api/product';
import { useCartStore } from '@/stores/cart';
import QuantityInput from '@/components/QuantityInput.vue';

const props = defineProps({
    refreshKey: { type: Number, default: 0 },
});

const cartStore = useCartStore();
const products = ref([]);
const loading = ref(false);
const quantities = reactive({});

async function fetchProducts() {
    loading.value = true;
    try {
        products.value = await productApi.listProducts();
        for (const product of products.value) {
            if (!(product.id in quantities)) {
                quantities[product.id] = 1;
            }
        }
    } catch (err) {
        ElMessage.error(err.message || '상품 목록을 불러오지 못했습니다.');
    } finally {
        loading.value = false;
    }
}

function handleAdd(product) {
    const quantity = quantities[product.id] || 1;
    cartStore.addItem(product, quantity);
    ElMessage.success(`${product.name} ${quantity}개를 장바구니에 담았습니다.`);
}

onMounted(fetchProducts);
watch(() => props.refreshKey, fetchProducts);
</script>

<template>
    <div v-loading="loading" class="product-list">
        <h2>상품 목록</h2>
        <el-table :data="products" border height="480">
            <el-table-column prop="name" label="상품명" min-width="220" />
            <el-table-column prop="price" label="가격" width="120">
                <template #default="{ row }">{{ row.price.toLocaleString() }}원</template>
            </el-table-column>
            <el-table-column prop="stockQty" label="재고" width="80" />
            <el-table-column prop="status" label="상태" width="100">
                <template #default="{ row }">
                    <el-tag :type="row.status === 'ON_SALE' ? 'success' : 'info'">{{ row.status }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="수량" width="140">
                <template #default="{ row }">
                    <QuantityInput v-model="quantities[row.id]" :min="1" :max="row.stockQty" />
                </template>
            </el-table-column>
            <el-table-column label="" width="100">
                <template #default="{ row }">
                    <el-button type="primary" size="small" :disabled="row.status !== 'ON_SALE'" @click="handleAdd(row)">
                        담기
                    </el-button>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>
