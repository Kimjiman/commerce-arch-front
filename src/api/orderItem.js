import { http } from '@/api/index';

export function listOrderItems() {
    return http.get('/order-items');
}
