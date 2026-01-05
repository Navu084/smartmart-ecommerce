import { createContext, useContext, useState, useEffect } from 'react';
import { cartService } from '../services';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            fetchCart();
        }
    }, [isAuthenticated]);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const data = await cartService.getCart();
            setCart(data.data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (productId, quantity = 1) => {
        try {
            const data = await cartService.addToCart(productId, quantity);
            setCart(data.data);
            toast.success('Item added to cart');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to add item';
            toast.error(message);
            throw error;
        }
    };

    const updateCartItem = async (productId, quantity) => {
        try {
            const data = await cartService.updateCartItem(productId, quantity);
            setCart(data.data);
            toast.success('Cart updated');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to update cart';
            toast.error(message);
            throw error;
        }
    };

    const removeFromCart = async (productId) => {
        try {
            const data = await cartService.removeFromCart(productId);
            setCart(data.data);
            toast.success('Item removed from cart');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to remove item';
            toast.error(message);
            throw error;
        }
    };

    const clearCart = async () => {
        try {
            const data = await cartService.clearCart();
            setCart(data.data);
            toast.success('Cart cleared');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to clear cart';
            toast.error(message);
            throw error;
        }
    };

    const applyCoupon = async (couponCode) => {
        try {
            const data = await cartService.applyCoupon(couponCode);
            setCart(data.data);
            toast.success('Coupon applied');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Invalid coupon';
            toast.error(message);
            throw error;
        }
    };

    const removeCoupon = async () => {
        try {
            const data = await cartService.removeCoupon();
            setCart(data.data);
            toast.success('Coupon removed');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to remove coupon';
            toast.error(message);
            throw error;
        }
    };

    const value = {
        cart,
        loading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        refreshCart: fetchCart,
        itemCount: cart?.items?.length || 0,
        total: cart?.totals?.total || 0,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
