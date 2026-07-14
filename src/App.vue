<script setup>
import { onMounted, ref } from 'vue';

import { useAuth } from '@/composables/useAuth';
import { useAuthStore } from '@/stores/auth';
import { useCodeStore } from '@/stores/code';
import { useLoadingStore } from '@/stores/loading';
import LoginForm from '@/components/LoginForm.vue';
import ProductList from '@/components/ProductList.vue';
import CartSummary from '@/components/CartSummary.vue';
import OrderResult from '@/components/OrderResult.vue';
import OrderHistory from '@/components/OrderHistory.vue';

const authStore = useAuthStore();
const codeStore = useCodeStore();
const loadingStore = useLoadingStore();
const { logout } = useAuth();

const productRefreshKey = ref(0);
const historyRefreshKey = ref(0);
const lastOrder = ref(null);
const lastOrderItems = ref([]);

onMounted(() => {
    authStore.init();
    if (authStore.isLogin) {
        codeStore.load();
    }
});

function handleOrdered({ order, items }) {
    lastOrder.value = order;
    lastOrderItems.value = items;
    productRefreshKey.value += 1;
    historyRefreshKey.value += 1;
}

async function handleLogout() {
    await logout();
    lastOrder.value = null;
    lastOrderItems.value = [];
}
</script>

<template>
    <div v-loading.fullscreen.lock="loadingStore.isLoading" class="app">
        <template v-if="!authStore.isLogin">
            <LoginForm />
        </template>
        <template v-else>
            <header class="app-header">
                <h1>Commerce Order Demo</h1>
                <el-button v-is-login text @click="handleLogout">로그아웃</el-button>
            </header>

            <div class="app-body">
                <ProductList :refresh-key="productRefreshKey" />
                <CartSummary @ordered="handleOrdered" />
            </div>

            <OrderResult v-if="lastOrder" :order="lastOrder" :items="lastOrderItems" />

            <OrderHistory :refresh-key="historyRefreshKey" />
        </template>
    </div>
</template>

<style scoped>
.app {
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px;
}

.app-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
}

.app-body {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 24px;
    align-items: start;
}
</style>
