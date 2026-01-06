import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import Layout from '../components/layout/Layout';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderService, paymentService } from '../services';
import toast from 'react-hot-toast';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

const addressSchema = yup.object().shape({
    firstName: yup.string().required('Required'),
    lastName: yup.string().required('Required'),
    email: yup.string().email('Invalid email').required('Required'),
    street: yup.string().required('Required'),
    city: yup.string().required('Required'),
    state: yup.string().required('Required'),
    zipCode: yup.string().required('Required'),
    country: yup.string().required('Required'),
});

function CheckoutForm({ cart, user }) {
    const stripe = useStripe();
    const elements = useElements();
    const router = useRouter();
    const [processing, setProcessing] = useState(false);
    const { clearCart } = useCart();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(addressSchema),
        defaultValues: {
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
            ...user?.addresses?.[0] || {}
        }
    });

    const onSubmit = async (data) => {
        if (!stripe || !elements) return;
        setProcessing(true);

        try {
            // 1. Create Order
            const orderData = {
                items: cart.items.map(item => ({
                    product: item.product._id,
                    quantity: item.quantity
                })),
                shippingAddress: data,
                paymentMethod: 'card'
            };
            const orderRes = await orderService.createOrder(orderData);
            const orderId = orderRes.data.order._id; // Adjust based on actual API response structure

            // 2. Create Payment Intent
            const intentRes = await paymentService.createPaymentIntent(orderId);
            const clientSecret = intentRes.data.clientSecret;

            // 3. Confirm Payment with Stripe
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: `${data.firstName} ${data.lastName}`,
                        email: data.email,
                    },
                },
            });

            if (result.error) {
                toast.error(result.error.message);
                setProcessing(false);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    // 4. Confirm on backend
                    await paymentService.confirmPayment(result.paymentIntent.id);
                    await clearCart();
                    router.push(`/orders/${orderId}?success=true`);
                    toast.success('Order placed successfully!');
                }
            }
        } catch (error) {
            console.error('Checkout error:', error);
            toast.error('Checkout failed. Please try again.');
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
            <div>
                <h2 className="text-lg font-medium text-gray-900">Shipping Information</h2>

                <div className="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">First name</label>
                        <input type="text" {...register('firstName')} className={`mt-1 input ${errors.firstName ? 'input-error' : ''}`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Last name</label>
                        <input type="text" {...register('lastName')} className={`mt-1 input ${errors.lastName ? 'input-error' : ''}`} />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <input type="text" {...register('street')} className={`mt-1 input ${errors.street ? 'input-error' : ''}`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input type="text" {...register('city')} className={`mt-1 input ${errors.city ? 'input-error' : ''}`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">State / Province</label>
                        <input type="text" {...register('state')} className={`mt-1 input ${errors.state ? 'input-error' : ''}`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">ZIP / Postal code</label>
                        <input type="text" {...register('zipCode')} className={`mt-1 input ${errors.zipCode ? 'input-error' : ''}`} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Country</label>
                        <input type="text" {...register('country')} className={`mt-1 input ${errors.country ? 'input-error' : ''}`} />
                    </div>
                </div>
            </div>

            <div className="mt-10 lg:mt-0">
                <h2 className="text-lg font-medium text-gray-900">Payment Details</h2>

                <div className="mt-6 bg-white border border-gray-200 rounded-lg shadow-sm p-6">
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Card Information</label>
                        <div className="p-4 border rounded-md border-gray-300">
                            <CardElement options={{
                                style: {
                                    base: {
                                        fontSize: '16px',
                                        color: '#424770',
                                        '::placeholder': {
                                            color: '#aab7c4',
                                        },
                                    },
                                    invalid: {
                                        color: '#9e2146',
                                    },
                                },
                            }} />
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <dt className="text-sm text-gray-600">Subtotal</dt>
                            <dd className="text-sm font-medium text-gray-900">${cart.totals.subtotal.toFixed(2)}</dd>
                        </div>
                        <div className="flex items-center justify-between">
                            <dt className="text-sm text-gray-600">Shipping</dt>
                            <dd className="text-sm font-medium text-gray-900">${cart.totals.shipping.toFixed(2)}</dd>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                            <dt className="text-base font-medium text-gray-900">Total</dt>
                            <dd className="text-base font-medium text-gray-900">${cart.totals.total.toFixed(2)}</dd>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={!stripe || processing}
                        className="w-full mt-6 bg-primary-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                    >
                        {processing ? 'Processing...' : `Pay $${cart.totals.total.toFixed(2)}`}
                    </button>
                </div>
            </div>
        </form>
    );
}

export default function Checkout() {
    const { cart, loading: cartLoading } = useCart();
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated && !cartLoading) {
            router.push('/login?redirect=/checkout');
        }
    }, [isAuthenticated, cartLoading, router]);

    if (cartLoading || !isAuthenticated) {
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
            <Layout>
                <div className="text-center py-16">
                    <h2 className="text-2xl font-bold">Your cart is empty</h2>
                    <Link href="/products" className="text-primary-600 hover:text-primary-500 mt-4 inline-block">
                        Continue Shopping
                    </Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Checkout">
            <div className="bg-gray-50">
                <div className="max-w-2xl mx-auto pt-16 pb-24 px-4 sm:px-6 lg:max-w-7xl lg:px-8">
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Checkout</h1>
                    <div className="mt-12">
                        <Elements stripe={stripePromise}>
                            <CheckoutForm cart={cart} user={user} />
                        </Elements>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
