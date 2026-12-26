import api from './api';

const categoryService = {
    // GET /v1/categories — List Categories
    getAll: async () => {
        const response = await api.get('/v1/categories');
        return response.data;
    },

    // POST /v1/categories — Create Category
    create: async (name) => {
        const response = await api.post('/v1/categories', { name });
        return response.data;
    },

    // DELETE /v1/categories/{category_id} — Delete Category
    remove: async (categoryId) => {
        const response = await api.delete(`/v1/categories/${categoryId}`);
        return response.data;
    },
};

export default categoryService;
