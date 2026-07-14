import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

const ACCESS_TOKEN_KEY = 'commerce.accessToken';
const REFRESH_TOKEN_KEY = 'commerce.refreshToken';

export const useAuthStore = defineStore('auth', () => {
    const accessToken = ref(null);
    const refreshToken = ref(null);

    const isLogin = computed(() => !!accessToken.value);

    function setTokens(access, refresh) {
        accessToken.value = access;
        refreshToken.value = refresh;
        localStorage.setItem(ACCESS_TOKEN_KEY, access);
        localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    }

    function clear() {
        accessToken.value = null;
        refreshToken.value = null;
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
    }

    function init() {
        accessToken.value = localStorage.getItem(ACCESS_TOKEN_KEY);
        refreshToken.value = localStorage.getItem(REFRESH_TOKEN_KEY);
    }

    return { accessToken, refreshToken, isLogin, setTokens, clear, init };
});
