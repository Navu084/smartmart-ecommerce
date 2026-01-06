import api from './api';

// Authentication Services
export const authService = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    updateProfile: async (userData) => {
        const response = await api.put('/auth/profile', userData);
        if (response.data.success) {
            localStorage.setItem('user', JSON.stringify(response.data.data));
        }
        return response.data;
    },

    changePassword: async (passwords) => {
        const response = await api.put('/auth/change-password', passwords);
        return response.data;
    },

    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (token, password) => {
        const response = await api.post(`/auth/reset-password/${token}`, { password, confirmPassword: password });
        return response.data;
    },

    addAddress: async (address) => {
        const response = await api.post('/auth/addresses', address);
        return response.data;
    },

    updateAddress: async (addressId, address) => {
        const response = await api.put(`/auth/addresses/${addressId}`, address);
        return response.data;
    },

    deleteAddress: async (addressId) => {
        const response = await api.delete(`/auth/addresses/${addressId}`);
        return response.data;
    },
};

// Product Services
export const productService = {
    getProducts: async (params = {}) => {
        const response = await api.get('/products', { params });
        return response.data;
    },

    getProduct: async (id) => {
        const response = await api.get(`/products/${id}`);
        return response.data;
    },

    createProduct: async (productData) => {
        const response = await api.post('/products', productData);
        return response.data;
    },

    updateProduct: async (id, productData) => {
        const response = await api.put(`/products/${id}`, productData);
        return response.data;
    },

    deleteProduct: async (id) => {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    },

    addReview: async (id, review) => {
        const response = await api.post(`/products/${id}/reviews`, review);
        return response.data;
    },

    updateStock: async (id, stock) => {
        const response = await api.put(`/products/${id}/stock`, { stock });
        return response.data;
    },

    getLowStockProducts: async () => {
        const response = await api.get('/products/admin/low-stock');
        return response.data;
    },
};

// Category Services
export const categoryService = {
    getCategories: async (params = {}) => {
        const response = await api.get('/categories', { params });
        return response.data;
    },

    getCategory: async (id) => {
        const response = await api.get(`/categories/${id}`);
        return response.data;
    },

    createCategory: async (categoryData) => {
        const response = await api.post('/categories', categoryData);
        return response.data;
    },

    updateCategory: async (id, categoryData) => {
        const response = await api.put(`/categories/${id}`, categoryData);
        return response.data;
    },

    deleteCategory: async (id) => {
        const response = await api.delete(`/categories/${id}`);
        return response.data;
    },
};

// Cart Services
export const cartService = {
    getCart: async () => {
        const response = await api.get('/cart');
        return response.data;
    },

    addToCart: async (productId, quantity = 1) => {
        const response = await api.post('/cart/items', { productId, quantity });
        return response.data;
    },

    updateCartItem: async (productId, quantity) => {
        const response = await api.put(`/cart/items/${productId}`, { quantity });
        return response.data;
    },

    removeFromCart: async (productId) => {
        const response = await api.delete(`/cart/items/${productId}`);
        return response.data;
    },

    clearCart: async () => {
        const response = await api.delete('/cart');
        return response.data;
    },

    applyCoupon: async (couponCode) => {
        const response = await api.post('/cart/coupon', { couponCode });
        return response.data;
    },

    removeCoupon: async () => {
        const response = await api.delete('/cart/coupon');
        return response.data;
    },
};

// Order Services
export const orderService = {
    createOrder: async (orderData) => {
        const response = await api.post('/orders', orderData);
        return response.data;
    },

    getMyOrders: async (params = {}) => {
        const response = await api.get('/orders/my-orders', { params });
        return response.data;
    },

    getAllOrders: async (params = {}) => {
        const response = await api.get('/orders/admin/all', { params });
        return response.data;
    },

    getOrder: async (id) => {
        const response = await api.get(`/orders/${id}`);
        return response.data;
    },

    updateOrderStatus: async (id, status, note, tracking) => {
        const response = await api.put(`/orders/${id}/status`, { status, note, tracking });
        return response.data;
    },

    cancelOrder: async (id, reason) => {
        const response = await api.put(`/orders/${id}/cancel`, { reason });
        return response.data;
    },

    getOrderStats: async () => {
        const response = await api.get('/orders/admin/stats');
        return response.data;
    },
};

// Payment Services
export const paymentService = {
    createPaymentIntent: async (orderId) => {
        const response = await api.post('/payments/create-intent', { orderId });
        return response.data;
    },

    confirmPayment: async (paymentIntentId) => {
        const response = await api.post('/payments/confirm', { paymentIntentId });
        return response.data;
    },

    getMyPayments: async () => {
        const response = await api.get('/payments/my-payments');
        return response.data;
    },

    getPayment: async (id) => {
        const response = await api.get(`/payments/${id}`);
        return response.data;
    },

    refundPayment: async (id, amount, reason) => {
        const response = await api.post(`/payments/${id}/refund`, { amount, reason });
        return response.data;
    },
};
