import api from './api';

const walletService = {
    // GET /v1/wallet/balance — Get Wallet Balance
    getBalance: async () => {
        const response = await api.get('/v1/wallet/balance');
        return response.data;
    },

    // GET /v1/wallet/history — Get Wallet Transaction History
    getHistory: async (params = {}) => {
        const response = await api.get('/v1/wallet/history', { params });
        return response.data;
    },

    // POST /v1/wallet/fund/initialize — Initialize Wallet Funding
    initializeFunding: async (amount) => {
        const response = await api.post('/v1/wallet/fund/initialize', { amount });
        return response.data;
    },

    // POST /v1/wallet/pay-order — Pay Order with Wallet
    payOrder: async (orderId) => {
        const response = await api.post('/v1/wallet/pay-order', { order_id: orderId });
        return response.data;
    },

    // POST /v1/wallet/withdraw — Withdraw Funds to Bank Account
    withdraw: async (amount) => {
        const response = await api.post('/v1/wallet/withdraw', { amount });
        return response.data;
    },

    // GET /v1/wallet/dedicated-account — Get Dedicated Virtual Account Details
    getDedicatedAccount: async () => {
        const response = await api.get('/v1/wallet/dedicated-account');
        return response.data;
    },

    // POST /v1/wallet/dedicated-account/assign — Assign Dedicated Virtual Account
    assignDedicatedAccount: async (payload = {}) => {
        const response = await api.post('/v1/wallet/dedicated-account/assign', payload);
        return response.data;
    },

    // GET /v1/wallet/bank/resolve — Resolve NUBAN Bank Account
    resolveBank: async (accountNumber, bankCode) => {
        const response = await api.get('/v1/wallet/bank/resolve', {
            params: { account_number: accountNumber, bank_code: bankCode },
        });
        return response.data;
    },

    // POST /v1/wallet/bank/update — Update Settlement Bank Details
    updateSettlementBank: async ({ bankName, accountNumber, accountName }) => {
        const response = await api.post('/v1/wallet/bank/update', {
            bank_name: bankName,
            account_number: accountNumber,
            account_name: accountName,
        });
        return response.data;
    },
};

export default walletService;
