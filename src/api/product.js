import { http } from '@/api/index';

export function listProducts() {
    return http.get('/product');
}

export function getProduct(id) {
    return http.get(`/product/${id}`);
}
