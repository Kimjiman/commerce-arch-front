import { http } from '@/api/index';

export function listOrders() {
    return http.get('/orders');
}

export function createOrder(order) {
    return http.post('/orders', order);
}

export function getOrder(id) {
    return http.get(`/orders/${id}`);
}
