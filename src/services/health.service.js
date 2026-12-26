import api from './api';

const healthService = {
    // GET /health — Health Check
    check: async () => {
        const response = await api.get('/health');
        return response.data;
    },
};

export default healthService;
