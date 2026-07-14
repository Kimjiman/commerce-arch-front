import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', () => {
    const items = ref([]);

    const totalAmount = computed(() => items.value.reduce((sum, item) => sum + item.price * item.quantity, 0));

    function addItem(product, quantity) {
        const existing = items.value.find((item) => item.productId === product.id);
        if (existing) {
            existing.quantity += quantity;
        } else {
            items.value.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity,
            });
        }
    }

    function removeItem(productId) {
        items.value = items.value.filter((item) => item.productId !== productId);
    }

    function clear() {
        items.value = [];
    }

    return { items, totalAmount, addItem, removeItem, clear };
});
