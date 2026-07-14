<script setup>
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

import * as orderApi from '@/api/order';
import { useCartStore } from '@/stores/cart';
import { useCodeStore } from '@/stores/code';

const emit = defineEmits(['ordered']);

const cartStore = useCartStore();
const codeStore = useCodeStore();
const submitting = ref(false);

const form = reactive({
    deliveryAddress: '서울시 강남구 테헤란로 1',
    paymentMethod: 'CARD',
});

async function handleSubmit() {
    if (cartStore.items.length === 0) {
        ElMessage.warning('장바구니가 비어 있습니다.');
        return;
    }
    if (!form.deliveryAddress.trim()) {
        ElMessage.warning('배송지를 입력해주세요.');
        return;
    }

    const snapshot = cartStore.items.map((item) => ({ ...item }));
    submitting.value = true;
    try {
        const order = await orderApi.createOrder({
            deliveryAddress: form.deliveryAddress,
            paymentMethod: form.paymentMethod,
            items: snapshot.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        });
        cartStore.clear();
        emit('ordered', { order, items: snapshot });
    } catch (err) {
        ElMessage.error(err.message || '주문 생성에 실패했습니다.');
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <div class="cart-summary">
        <h2>장바구니</h2>
        <el-table :data="cartStore.items" border size="small">
            <el-table-column prop="name" label="상품명" min-width="180" />
            <el-table-column prop="quantity" label="수량" width="70" />
            <el-table-column label="소계" width="110">
                <template #default="{ row }">{{ (row.price * row.quantity).toLocaleString() }}원</template>
            </el-table-column>
            <el-table-column label="" width="60">
                <template #default="{ row }">
                    <el-button type="danger" text size="small" @click="cartStore.removeItem(row.productId)">삭제</el-button>
                </template>
            </el-table-column>
        </el-table>

        <p class="total">합계: {{ cartStore.totalAmount.toLocaleString() }}원</p>

        <el-form label-position="top">
            <el-form-item label="배송지">
                <el-input v-model="form.deliveryAddress" />
            </el-form-item>
            <el-form-item label="결제 수단">
                <el-select v-model="form.paymentMethod" style="width: 100%">
                    <el-option
                        v-for="method in codeStore.codesOf('결제수단')"
                        :key="method.code"
                        :label="method.name"
                        :value="method.code"
                    />
                </el-select>
            </el-form-item>
            <el-button type="primary" :loading="submitting" style="width: 100%" @click="handleSubmit">
                주문하기
            </el-button>
        </el-form>
    </div>
</template>

<style scoped>
.total {
    font-weight: 600;
    text-align: right;
    margin: 12px 0;
}
</style>
