import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { orderService } from '../../services';

export default function OrderDetails() {
    const router = useRouter();
    const { id } = router.query;
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;

        const fetchOrder = async () => {
            try {
                const data = await orderService.getOrder(id);
                setOrder(data.data);
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    if (loading) return (
        <Layout>
            <div className="flex justify-center items-center h-screen">
                <div className="spinner h-12 w-12 border-t-primary-600"></div>
            </div>
        </Layout>
    );

    if (!order) return <Layout><div className="text-center py-16">Order not found</div></Layout>;

    return (
        <Layout title={`Order ${order.orderNumber}`}>
            <div className="bg-white">
                <div className="max-w-3xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                    <div className="max-w-xl">
                        <h1 className="text-sm font-semibold uppercase tracking-wide text-primary-600">Thank you!</h1>
                        <p className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">It's on the way!</p>
                        <p className="mt-2 text-base text-gray-500">
                            Your order #{order.orderNumber} has been processed and will be with you soon.
                        </p>

                        <dl className="mt-12 text-sm font-medium">
                            <dt className="text-gray-900">Tracking number</dt>
                            <dd className="text-primary-600 mt-2">{order.tracking?.trackingNumber || 'Pending'}</dd>
                        </dl>
                    </div>

                    <div className="mt-10 border-t border-gray-200">
                        <h2 className="sr-only">Your order</h2>

                        <h3 className="sr-only">Items</h3>
                        {order.items.map((item) => (
                            <div key={item._id} className="py-10 border-b border-gray-200 flex space-x-6">
                                {// eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={item.image || 'https://via.placeholder.com/150'}
                                        alt={item.name}
                                        className="flex-none w-20 h-20 object-center object-cover bg-gray-100 rounded-lg sm:w-40 sm:h-40"
                                    />
                                }
                                <div className="flex-auto flex flex-col">
                                    <div>
                                        <h4 className="font-medium text-gray-900">
                                            <Link href={`/products/${item.product}`}>
                                                {item.name}
                                            </Link>
                                        </h4>
                                    </div>
                                    <div className="mt-6 flex-1 flex items-end">
                                        <dl className="flex text-sm divide-x divide-gray-200 space-x-4 sm:space-x-6">
                                            <div className="flex">
                                                <dt className="font-medium text-gray-900">Quantity</dt>
                                                <dd className="ml-2 text-gray-700">{item.quantity}</dd>
                                            </div>
                                            <div className="flex pl-4 sm:pl-6">
                                                <dt className="font-medium text-gray-900">Price</dt>
                                                <dd className="ml-2 text-gray-700">${item.finalPrice.toFixed(2)}</dd>
                                            </div>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="sm:ml-40 sm:pl-6">
                            <dl className="grid grid-cols-2 gap-x-6 text-sm py-10">
                                <div>
                                    <dt className="font-medium text-gray-900">Shipping address</dt>
                                    <dd className="mt-2 text-gray-700">
                                        <address className="not-italic">
                                            <span className="block">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</span>
                                            <span className="block">{order.shippingAddress.street}</span>
                                            <span className="block">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</span>
                                            <span className="block">{order.shippingAddress.country}</span>
                                        </address>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-900">Payment information</dt>
                                    <dd className="mt-2 text-gray-700">
                                        <p>{order.paymentMethod === 'card' ? 'Credit Card' : 'Cash on Delivery'}</p>
                                        <p className="mt-1 text-green-600 font-medium">{order.paymentStatus}</p>
                                    </dd>
                                </div>
                            </dl>

                            <dl className="grid grid-cols-2 gap-x-6 border-t border-gray-200 text-sm py-10">
                                <div>
                                    <dt className="font-medium text-gray-900">Subtotal</dt>
                                    <dd className="mt-2 text-gray-700">${order.totals.subtotal.toFixed(2)}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-900">Total</dt>
                                    <dd className="mt-2 text-gray-900 font-bold">${order.totals.total.toFixed(2)}</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="border-t border-gray-200 py-6 text-right">
                            <Link href="/products" className="text-primary-600 hover:text-primary-500 font-medium">
                                Continue Shopping &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
