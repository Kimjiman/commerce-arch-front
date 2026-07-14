import { http } from '@/api/index';

export function listPayments() {
    return http.get('/payment');
}

export async function findPaymentByOrderId(orderId) {
    const payments = await listPayments();
    return payments.find((payment) => payment.orderId === orderId) ?? null;
}
