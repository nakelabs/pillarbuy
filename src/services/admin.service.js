import api from './api';

const adminService = {
    // GET /v1/admin/users — View All Users
    getUsers: async (params = {}) => {
        const response = await api.get('/v1/admin/users', { params });
        return response.data;
    },

    // GET /v1/admin/orders — View All Orders
    getOrders: async (params = {}) => {
        const response = await api.get('/v1/admin/orders', { params });
        return response.data;
    },

    // POST /v1/admin/orders/{order_id}/override-status — Override Order Status
    overrideOrderStatus: async (orderId, status, reason) => {
        const response = await api.post(`/v1/admin/orders/${orderId}/override-status`, {
            status,
            reason,
        });
        return response.data;
    },

    // PUT /v1/admin/users/{user_id}/block — Block User Account
    blockUser: async (userId) => {
        const response = await api.put(`/v1/admin/users/${userId}/block`);
        return response.data;
    },

    // PUT /v1/admin/users/{user_id}/unblock — Unblock User Account
    unblockUser: async (userId) => {
        const response = await api.put(`/v1/admin/users/${userId}/unblock`);
        return response.data;
    },

    // PUT /v1/admin/users/{user_id}/verify — Verify User Profile
    verifyUser: async (userId) => {
        const response = await api.put(`/v1/admin/users/${userId}/verify`);
        return response.data;
    },

    // PUT /v1/admin/users/{user_id}/unverify — Unverify User Profile
    unverifyUser: async (userId) => {
        const response = await api.put(`/v1/admin/users/${userId}/unverify`);
        return response.data;
    },
};

export default adminService;
