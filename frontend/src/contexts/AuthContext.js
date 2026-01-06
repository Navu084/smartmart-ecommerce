import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check if user is logged in on mount
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const register = async (userData) => {
        try {
            const data = await authService.register(userData);
            setUser(data.data.user);
            toast.success('Registration successful!');
            router.push('/');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            throw error;
        }
    };

    const login = async (credentials) => {
        try {
            const data = await authService.login(credentials);
            setUser(data.data.user);
            toast.success('Login successful!');
            router.push('/');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            throw error;
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        toast.success('Logged out successfully');
        router.push('/login');
    };

    const updateProfile = async (userData) => {
        try {
            const data = await authService.updateProfile(userData);
            setUser(data.data);
            toast.success('Profile updated successfully');
            return data;
        } catch (error) {
            const message = error.response?.data?.message || 'Update failed';
            toast.error(message);
            throw error;
        }
    };

    const value = {
        user,
        loading,
        register,
        login,
        logout,
        updateProfile,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isStoreManager: user?.role === 'storeManager',
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
