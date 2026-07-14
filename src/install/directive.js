import { useAuthStore } from '@/stores/auth';

function applyVisibility(el) {
    const authStore = useAuthStore();
    el.style.display = authStore.isLogin ? '' : 'none';
}

export default {
    install(app) {
        app.directive('is-login', {
            mounted: applyVisibility,
            updated: applyVisibility,
        });
    },
};
