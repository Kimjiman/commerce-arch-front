import { http } from '@/api/index';

export function login(loginId, password) {
    return http.post('/auth/login', { loginId, password });
}

export function logout() {
    return http.post('/auth/logout');
}
