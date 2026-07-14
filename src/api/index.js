import axios from 'axios';

import { useAuthStore } from '@/stores/auth';
import { useLoadingStore } from '@/stores/loading';

export const http = axios.create({
    baseURL: '/api',
});

http.interceptors.request.use((config) => {
    useLoadingStore().start();

    const authStore = useAuthStore();
    if (authStore.accessToken) {
        config.headers.Authorization = `Bearer ${authStore.accessToken}`;
    }
    return config;
});

let refreshPromise = null;

function refreshAccessToken(refreshToken) {
    if (!refreshPromise) {
        refreshPromise = axios
            .post('/api/auth/issueAccessToken', { refreshToken })
            .then((res) => res.data.response.accessToken)
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

http.interceptors.response.use(
    (response) => {
        useLoadingStore().stop();
        return response.data.response;
    },
    async (error) => {
        useLoadingStore().stop();

        const authStore = useAuthStore();
        const originalRequest = error.config;

        if (error.response?.status === 401 && authStore.refreshToken && !originalRequest._retried) {
            originalRequest._retried = true;
            try {
                const accessToken = await refreshAccessToken(authStore.refreshToken);
                authStore.setTokens(accessToken, authStore.refreshToken);
                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return http.request(originalRequest);
            } catch {
                authStore.clear();
                return Promise.reject(new Error('세션이 만료되었습니다. 다시 로그인해주세요.'));
            }
        }

        if (error.response?.status === 401) {
            authStore.clear();
            return Promise.reject(new Error('세션이 만료되었습니다. 다시 로그인해주세요.'));
        }

        const body = error.response?.data;
        return Promise.reject(new Error(body?.message || error.message));
    },
);
