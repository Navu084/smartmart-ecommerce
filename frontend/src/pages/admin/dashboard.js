import Link from 'next/link';
import {
    ChartBarIcon,
    UsersIcon,
    ShoppingBagIcon,
    CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../contexts/AuthContext';
import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function AdminDashboard() {
    const { user, isAdmin, isStoreManager, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !isAdmin && !isStoreManager) {
            router.push('/');
        }
    }, [loading, isAdmin, isStoreManager, router]);

    if (loading || (!isAdmin && !isStoreManager)) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-screen">
                    <div className="spinner h-12 w-12 border-t-primary-600"></div>
                </div>
            </Layout>
        );
    }

    const stats = [
        { name: 'Total Revenue', stat: '$71,897', icon: CurrencyDollarIcon, change: '12%', changeType: 'increase' },
        { name: 'Total Users', stat: '58.16k', icon: UsersIcon, change: '2.02%', changeType: 'increase' },
        { name: 'Total Orders', stat: '24.57k', icon: ShoppingBagIcon, change: '3.2%', changeType: 'decrease' },
        { name: 'Avg. Order Value', stat: '$120.00', icon: ChartBarIcon, change: '5.4%', changeType: 'increase' },
    ];

    return (
        <Layout title="Admin Dashboard">
            <div className="bg-gray-100 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

                    {/* Stats Grid */}
                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((item) => (
                            <div key={item.name} className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden">
                                <dt>
                                    <div className="absolute bg-primary-500 rounded-md p-3">
                                        <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                                    </div>
                                    <p className="ml-16 text-sm font-medium text-gray-500 truncate">{item.name}</p>
                                </dt>
                                <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
                                    <p className="text-2xl font-semibold text-gray-900">{item.stat}</p>
                                    <p
                                        className={`ml-2 flex items-baseline text-sm font-semibold ${item.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                                            }`}
                                    >
                                        {item.changeType === 'increase' ? '↑' : '↓'} {item.change}
                                    </p>
                                </dd>
                            </div>
                        ))}
                    </div>

                    {/* Admin Actions */}
                    <div className="mt-8">
                        <h2 className="text-lg leading-6 font-medium text-gray-900">Quick Actions</h2>
                        <div className="mt-4 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
                            <Link href="/admin/products" className="hover:bg-gray-50 bg-white shadow rounded-lg p-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Manage Products</h3>
                                    <p className="mt-1 text-sm text-gray-500">Add, edit, or remove products from the catalog.</p>
                                </div>
                            </Link>

                            <Link href="/admin/orders" className="hover:bg-gray-50 bg-white shadow rounded-lg p-6">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Manage Orders</h3>
                                    <p className="mt-1 text-sm text-gray-500">View and update order statuses.</p>
                                </div>
                            </Link>

                            {isAdmin && (
                                <Link href="/admin/users" className="hover:bg-gray-50 bg-white shadow rounded-lg p-6">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900">Manage Users</h3>
                                        <p className="mt-1 text-sm text-gray-500">View registered users and manage roles.</p>
                                    </div>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
