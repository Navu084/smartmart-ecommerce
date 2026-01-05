import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../components/layout/Layout';
import ProductList from '../components/products/ProductList';
import { productService } from '../services';

export default function Home() {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await productService.getProducts({
                    isFeatured: true,
                    limit: 4
                });
                setFeaturedProducts(data.data);
            } catch (error) {
                console.error('Error fetching featured products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <Layout title="Home">
            {/* Hero Section */}
            <div className="relative bg-white overflow-hidden">
                <div className="pt-16 pb-80 sm:pt-24 sm:pb-40 lg:pt-40 lg:pb-48">
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 sm:static">
                        <div className="sm:max-w-lg">
                            <h1 className="text-4xl font font-extrabold tracking-tight text-gray-900 sm:text-6xl">
                                Fresh groceries delivered to your door
                            </h1>
                            <p className="mt-4 text-xl text-gray-500">
                                Shop the freshest produce, pantry staples, and household essentials. Fast delivery and quality guaranteed.
                            </p>
                            <div className="mt-10">
                                <Link
                                    href="/products"
                                    className="inline-block bg-primary-600 border border-transparent rounded-md py-3 px-8 font-medium text-white hover:bg-primary-700"
                                >
                                    Shop Now
                                </Link>
                            </div>
                        </div>
                        <div className="hidden sm:block absolute top-0 right-0 -mt-20 w-1/2 h-full lg:mt-0">
                            {/* Pattern Background */}
                            <div className="absolute inset-0 bg-gradient-to-l from-white to-transparent opacity-50 z-10"></div>
                            {// eslint-disable-next-line @next/next/no-img-element
                                <img
                                    className="w-full h-full object-cover"
                                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1474&q=80"
                                    alt="Grocery shopping"
                                />
                            }
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Products */}
            <div className="bg-gray-50">
                <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">Featured Products</h2>
                        <Link href="/products" className="text-primary-600 hover:text-primary-500 font-medium">
                            View all products &rarr;
                        </Link>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="spinner h-12 w-12 border-t-primary-600"></div>
                        </div>
                    ) : (
                        <ProductList products={featuredProducts} />
                    )}
                </div>
            </div>

            {/* Categories Grid */}
            <div className="bg-white">
                <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
                    <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 mb-8">Shop by Category</h2>
                    <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 lg:grid-cols-3 xl:gap-x-8">
                        {[
                            { name: 'Fruits & Vegetables', image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=800', link: 'fruits-vegetables' },
                            { name: 'Dairy & Bakery', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=800', link: 'dairy-bakery' },
                            { name: 'Snacks & Beverages', image: 'https://images.unsplash.com/photo-1621939514649-28b12e816751?auto=format&fit=crop&q=80&w=800', link: 'snacks-beverages' },
                        ].map((category) => (
                            <Link key={category.name} href={`/products?category=${category.link}`} className="group">
                                <div className="w-full aspect-w-4 aspect-h-3 rounded-lg overflow-hidden bg-gray-100">
                                    {// eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="object-center object-cover group-hover:opacity-75"
                                        />
                                    }
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-gray-900">{category.name}</h3>
                                <p className="mt-1 text-sm text-gray-500">Shop now</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="bg-primary-50">
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8 lg:flex lg:items-center lg:justify-between">
                    <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                        <span className="block">Ready to start shopping?</span>
                        <span className="block text-primary-600">Join SmartMart today.</span>
                    </h2>
                    <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
                        <div className="inline-flex rounded-md shadow">
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                            >
                                Get started
                            </Link>
                        </div>
                        <div className="ml-3 inline-flex rounded-md shadow">
                            <Link
                                href="/products"
                                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-600 bg-white hover:bg-primary-50"
                            >
                                Browse products
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
