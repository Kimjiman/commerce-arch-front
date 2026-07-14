import * as authApi from '@/api/auth';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';
import { useCodeStore } from '@/stores/code';

export function useAuth() {
    const authStore = useAuthStore();
    const cartStore = useCartStore();
    const codeStore = useCodeStore();

    async function login(loginId, password) {
        const { accessToken, refreshToken } = await authApi.login(loginId, password);
        authStore.setTokens(accessToken, refreshToken);
        await codeStore.load();
    }

    async function logout() {
        try {
            await authApi.logout();
        } finally {
            authStore.clear();
            cartStore.clear();
            codeStore.reset();
        }
    }

    return { login, logout };
}
