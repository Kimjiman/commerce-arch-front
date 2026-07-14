import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export const useLoadingStore = defineStore('loading', () => {
    const requestCount = ref(0);

    const isLoading = computed(() => requestCount.value > 0);

    function start() {
        requestCount.value += 1;
    }

    function stop() {
        requestCount.value = Math.max(0, requestCount.value - 1);
    }

    return { requestCount, isLoading, start, stop };
});
