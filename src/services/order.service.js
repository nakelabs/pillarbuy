import api from './api';

const orderService = {
    getMyOrders: async (params = {}) => {
        const response = await api.get('/v1/wholesaler/orders', { params });
        return response.data;
    },

    // Get order details
    getById: async (id) => {
        const response = await api.get(`/v1/wholesaler/orders/${id}`);
        return response.data;
    },

    // Create new order
    create: async (orderData) => {
        const response = await api.post('/v1/wholesaler/orders', orderData);
        return response.data;
    },

    // Get order stats (for dashboard)
    getStats: async () => {
        const response = await api.get('/v1/wholesaler/dashboard');
        return response.data;
    },

    // Get wholesaler dashboard stats
    getDashboardStats: async () => {
        const response = await api.get('/v1/wholesaler/dashboard');
        return response.data;
    },

    // DELETE /v1/wholesaler/orders/{order_id} — Delete Pending Order
    deletePendingOrder: async (orderId) => {
        const response = await api.delete(`/v1/wholesaler/orders/${orderId}`);
        return response.data;
    },

    // GET /v1/wholesaler/orders/search — Search Wholesaler Orders
    searchOrders: async (params = {}) => {
        const response = await api.get('/v1/wholesaler/orders/search', { params });
        return response.data;
    },

    // GET /v1/wholesaler/orders/{order_id}/calculate-transport — Calculate Order Transport
    calculateTransport: async (orderId) => {
        const response = await api.get(`/v1/wholesaler/orders/${orderId}/calculate-transport`);
        return response.data;
    },
};

export default orderService;
