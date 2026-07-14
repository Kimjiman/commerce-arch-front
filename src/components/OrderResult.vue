<script setup>
import { onMounted, ref, watch } from 'vue';

import * as paymentApi from '@/api/payment';
import * as productApi from '@/api/product';
import { useCodeStore } from '@/stores/code';

const props = defineProps({
    order: { type: Object, required: true },
    items: { type: Array, required: true },
});

const codeStore = useCodeStore();

const payment = ref(null);
const productStatuses = ref({});
const loading = ref(false);

async function load() {
    loading.value = true;
    try {
        const [paymentResult, ...products] = await Promise.all([
            paymentApi.findPaymentByOrderId(props.order.id),
            ...props.items.map((item) => productApi.getProduct(item.productId)),
        ]);
        payment.value = paymentResult;
        productStatuses.value = Object.fromEntries(products.map((p) => [p.id, p]));
    } finally {
        loading.value = false;
    }
}

onMounted(load);
watch(() => props.order.id, load);
</script>

<template>
    <div v-loading="loading" class="order-result">
        <h2>주문 결과</h2>
        <el-descriptions :column="2" border>
            <el-descriptions-item label="주문번호">{{ order.id }}</el-descriptions-item>
            <el-descriptions-item label="주문상태">
                <el-tag>{{ codeStore.label('주문상태', order.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="총액">{{ order.totalAmount.toLocaleString() }}원</el-descriptions-item>
            <el-descriptions-item label="배송지">{{ order.deliveryAddress }}</el-descriptions-item>
            <el-descriptions-item label="결제상태" :span="2">
                <el-tag v-if="payment" :type="payment.status === 'COMPLETED' ? 'success' : 'warning'">
                    {{ codeStore.label('결제상태', payment.status) }} ({{ codeStore.label('결제수단', payment.method) }})
                </el-tag>
                <span v-else>결제 정보 조회 중...</span>
            </el-descriptions-item>
        </el-descriptions>

        <h3>주문 품목</h3>
        <el-table :data="items" border size="small">
            <el-table-column prop="name" label="상품명" min-width="180" />
            <el-table-column prop="quantity" label="주문수량" width="90" />
            <el-table-column label="현재 재고" width="100">
                <template #default="{ row }">{{ productStatuses[row.productId]?.stockQty ?? '-' }}</template>
            </el-table-column>
            <el-table-column label="상품 상태" width="120">
                <template #default="{ row }">
                    <el-tag v-if="productStatuses[row.productId]" :type="productStatuses[row.productId].status === 'ON_SALE' ? 'success' : 'info'">
                        {{ productStatuses[row.productId].status }}
                    </el-tag>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<style scoped>
.order-result h3 {
    margin-top: 24px;
}
</style>
