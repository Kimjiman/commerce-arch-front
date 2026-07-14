<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';

import * as orderApi from '@/api/order';
import * as orderItemApi from '@/api/orderItem';
import * as paymentApi from '@/api/payment';
import * as productApi from '@/api/product';
import { useCodeStore } from '@/stores/code';

const props = defineProps({
    refreshKey: { type: Number, default: 0 },
});

const codeStore = useCodeStore();

const loading = ref(false);
const orders = ref([]);
const itemsByOrderId = ref({});
const paymentByOrderId = ref({});
const productNameById = ref({});

function summarize(items) {
    return items
        .map((item) => `${productNameById.value[item.productId] ?? `상품 #${item.productId}`} x${item.quantity}`)
        .join(', ');
}

const rows = computed(() =>
    [...orders.value].sort((a, b) => b.id - a.id).map((order) => {
        const items = itemsByOrderId.value[order.id] ?? [];
        return {
            ...order,
            items,
            itemSummary: summarize(items),
            payment: paymentByOrderId.value[order.id] ?? null,
        };
    }),
);

async function load() {
    loading.value = true;
    try {
        const [orderList, itemList, paymentList, productList] = await Promise.all([
            orderApi.listOrders(),
            orderItemApi.listOrderItems(),
            paymentApi.listPayments(),
            productApi.listProducts(),
        ]);

        orders.value = orderList;

        productNameById.value = Object.fromEntries(productList.map((p) => [p.id, p.name]));

        const groupedItems = {};
        for (const item of itemList) {
            (groupedItems[item.orderId] ??= []).push(item);
        }
        itemsByOrderId.value = groupedItems;

        paymentByOrderId.value = Object.fromEntries(paymentList.map((p) => [p.orderId, p]));
    } catch (err) {
        ElMessage.error(err.message || '주문 내역을 불러오지 못했습니다.');
    } finally {
        loading.value = false;
    }
}

onMounted(load);
watch(() => props.refreshKey, load);
</script>

<template>
    <div v-loading="loading" class="order-history">
        <h2>주문 내역</h2>
        <el-table :data="rows" border row-key="id">
            <el-table-column type="expand">
                <template #default="{ row }">
                    <el-table :data="row.items" size="small" border>
                        <el-table-column label="상품명">
                            <template #default="{ row: item }">
                                {{ productNameById[item.productId] ?? `상품 #${item.productId}` }}
                            </template>
                        </el-table-column>
                        <el-table-column prop="quantity" label="수량" width="80" />
                        <el-table-column label="단가" width="120">
                            <template #default="{ row: item }">{{ item.unitPrice.toLocaleString() }}원</template>
                        </el-table-column>
                    </el-table>
                </template>
            </el-table-column>
            <el-table-column prop="id" label="주문번호" width="90" />
            <el-table-column prop="createTime" label="주문일시" width="170" />
            <el-table-column label="주문 품목" min-width="260" show-overflow-tooltip>
                <template #default="{ row }">{{ row.itemSummary }}</template>
            </el-table-column>
            <el-table-column prop="deliveryAddress" label="배송지" min-width="180" />
            <el-table-column label="총액" width="120">
                <template #default="{ row }">{{ row.totalAmount.toLocaleString() }}원</template>
            </el-table-column>
            <el-table-column label="주문상태" width="110">
                <template #default="{ row }">
                    <el-tag>{{ codeStore.label('주문상태', row.status) }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="결제상태" width="170">
                <template #default="{ row }">
                    <el-tag v-if="row.payment" :type="row.payment.status === 'COMPLETED' ? 'success' : 'warning'">
                        {{ codeStore.label('결제상태', row.payment.status) }} ({{ codeStore.label('결제수단', row.payment.method) }})
                    </el-tag>
                    <span v-else>-</span>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<style scoped>
.order-history {
    margin-top: 32px;
}
</style>
