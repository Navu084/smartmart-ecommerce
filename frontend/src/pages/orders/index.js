import { useState, useEffect } from 'react';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { orderService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';

export default function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const data = await orderService.getMyOrders();
                setOrders(data.data);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };

        if (isAuthenticated) {
            fetchOrders();
        }
    }, [isAuthenticated]);

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-64">
                    <div className="spinner h-12 w-12 border-t-primary-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Your Orders">
            <div className="bg-white">
                <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:pb-24 lg:px-8">
                    <div className="max-w-xl">
                        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">Order history</h1>
                        <p className="mt-2 text-sm text-gray-500">
                            Check the status of recent orders, manage returns, and download invoices.
                        </p>
                    </div>

                    <div className="mt-16">
                        <h2 className="sr-only">Recent orders</h2>

                        <div className="space-y-20">
                            {orders.length === 0 ? (
                                <div className="text-center">
                                    <p className="text-gray-500">You haven't placed any orders yet.</p>
                                    <Link href="/products" className="text-primary-600 hover:text-primary-500 mt-4 inline-block">
                                        Start Shopping
                                    </Link>
                                </div>
                            ) : (
                                orders.map((order) => (
                                    <div key={order._id}>
                                        <div className="bg-gray-50 rounded-lg py-6 px-4 sm:px-6 sm:flex sm:items-center sm:justify-between sm:space-x-6 lg:space-x-8">
                                            <dl className="divide-y divide-gray-200 space-y-6 text-sm text-gray-600 flex-auto sm:divide-y-0 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-x-6 lg:w-1/2 lg:flex-none lg:gap-x-8">
                                                <div className="flex justify-between sm:block">
                                                    <dt className="font-medium text-gray-900">Date placed</dt>
                                                    <dd className="sm:mt-1">
                                                        <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString()}</time>
                                                    </dd>
                                                </div>
                                                <div className="flex justify-between pt-6 sm:block sm:pt-0">
                                                    <dt className="font-medium text-gray-900">Order number</dt>
                                                    <dd className="sm:mt-1">{order.orderNumber}</dd>
                                                </div>
                                                <div className="flex justify-between pt-6 font-medium text-gray-900 sm:block sm:pt-0">
                                                    <dt>Total amount</dt>
                                                    <dd className="sm:mt-1">${order.totals.total.toFixed(2)}</dd>
                                                </div>
                                            </dl>
                                            <Link
                                                href={`/orders/${order._id}`}
                                                className="w-full flex items-center justify-center bg-white mt-6 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:w-auto sm:mt-0"
                                            >
                                                View Invoice
                                                <span className="sr-only">for order {order.orderNumber}</span>
                                            </Link>
                                        </div>

                                        <table className="mt-4 w-full text-gray-500 sm:mt-6">
                                            <caption className="sr-only">Products in order {order.orderNumber}</caption>
                                            <thead className="sr-only text-sm text-gray-500 text-left sm:not-sr-only">
                                                <tr>
                                                    <th scope="col" className="sm:w-2/5 lg:w-1/3 pr-8 py-3 font-normal">
                                                        Product
                                                    </th>
                                                    <th scope="col" className="hidden w-1/5 pr-8 py-3 font-normal sm:table-cell">
                                                        Price
                                                    </th>
                                                    <th scope="col" className="hidden pr-8 py-3 font-normal sm:table-cell">
                                                        Status
                                                    </th>
                                                    <th scope="col" className="w-0 py-3 font-normal text-right">
                                                        Info
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="border-b border-gray-200 divide-y divide-gray-200 text-sm sm:border-t">
                                                {order.items.map((item) => (
                                                    <tr key={item._id}>
                                                        <td className="py-6 pr-8">
                                                            <div className="flex items-center">
                                                                <div className="ml-4">
                                                                    <div className="font-medium text-gray-900">{item.name}</div>
                                                                    <div className="mt-1 sm:hidden">${item.finalPrice}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="hidden py-6 pr-8 sm:table-cell">${item.finalPrice}</td>
                                                        <td className="hidden py-6 pr-8 sm:table-cell">
                                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-800' :
                                                                    order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                                {order.orderStatus}
                                                            </span>
                                                        </td>
                                                        <td className="py-6 font-medium text-right whitespace-nowrap">
                                                            <Link href={`/products/${item.product}`} className="text-primary-600 hover:text-primary-500">
                                                                View<span className="hidden lg:inline"> Product</span><span className="sr-only">, {item.name}</span>
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
