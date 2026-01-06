import Link from 'next/link';
import Layout from '../components/layout/Layout';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

export default function Cart() {
    const { cart, loading } = useCart();
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return (
            <Layout title="Shopping Cart">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
                    <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h2 className="mt-2 text-lg font-medium text-gray-900">Sign in to view your cart</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        You need to be logged in to manage your shopping cart.
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/login?redirect=/cart"
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="spinner h-12 w-12 border-t-primary-600"></div>
                </div>
            </Layout>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <Layout title="Shopping Cart">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
                    <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h2 className="mt-2 text-lg font-medium text-gray-900">Your cart is empty</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Start shopping to add items to your cart.
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/products"
                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none"
                        >
                            Start Shopping
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Shopping Cart">
            <div className="bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Shopping Cart</h1>

                    <div className="mt-12 lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
                        <section aria-labelledby="cart-heading" className="lg:col-span-7">
                            <h2 id="cart-heading" className="sr-only">
                                Items in your shopping cart
                            </h2>

                            <ul role="list" className="border-t border-b border-gray-200 divide-y divide-gray-200">
                                {cart.items.map((item) => (
                                    <CartItem key={item.product._id} item={item} />
                                ))}
                            </ul>
                        </section>

                        {/* Order summary */}
                        <CartSummary cart={cart} />
                    </div>
                </div>
            </div>
        </Layout>
    );
}
