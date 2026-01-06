import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FunnelIcon } from '@heroicons/react/20/solid';
import Layout from '../../components/layout/Layout';
import ProductList from '../../components/products/ProductList';
import { productService, categoryService } from '../../services';

export default function Products() {
    const router = useRouter();
    const { category: categorySlug, search } = router.query;

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        minPrice: '',
        maxPrice: '',
        sort: '-createdAt'
    });

    useEffect(() => {
        // Fetch categories for sidebar
        const fetchCategories = async () => {
            try {
                const data = await categoryService.getCategories();
                setCategories(data.data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        // Fetch products based on filters
        if (!router.isReady) return;

        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = {
                    ...filters,
                    category: categorySlug ? categories.find(c => c.slug === categorySlug)?._id : undefined,
                    search
                };
                const data = await productService.getProducts(params);
                setProducts(data.data);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [router.isReady, categorySlug, search, filters, categories]); // Re-fetch when these change

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <Layout title="Shop">
            <div className="bg-white">
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative z-10 flex items-baseline justify-between pt-24 pb-6 border-b border-gray-200">
                        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
                            {categorySlug ? (categories.find(c => c.slug === categorySlug)?.name || 'Products') : 'All Products'}
                        </h1>

                        <div className="flex items-center">
                            <div className="relative inline-block text-left">
                                <select
                                    name="sort"
                                    value={filters.sort}
                                    onChange={handleFilterChange}
                                    className="group inline-flex justify-center text-sm font-medium text-gray-700 hover:text-gray-900 border-none focus:ring-0"
                                >
                                    <option value="-createdAt">Newest</option>
                                    <option value="price">Price: Low to High</option>
                                    <option value="-price">Price: High to Low</option>
                                    <option value="-ratings.average">Best Rating</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <section aria-labelledby="products-heading" className="pt-6 pb-24">
                        <h2 id="products-heading" className="sr-only">Products</h2>

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-x-8 gap-y-10">
                            {/* Filters */}
                            <form className="hidden lg:block space-y-8">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-900 border-b pb-2 mb-4">Categories</h3>
                                    <ul role="list" className="space-y-4 text-sm font-medium text-gray-900">
                                        <li key="all">
                                            <button
                                                type="button"
                                                onClick={() => router.push('/products')}
                                                className={`${!categorySlug ? 'text-primary-600 font-bold' : 'text-gray-600 hover:text-gray-900'}`}
                                            >
                                                All Categories
                                            </button>
                                        </li>
                                        {categories.map((category) => (
                                            <li key={category._id}>
                                                <button
                                                    type="button"
                                                    onClick={() => router.push(`/products?category=${category.slug}`)}
                                                    className={`${categorySlug === category.slug ? 'text-primary-600 font-bold' : 'text-gray-600 hover:text-gray-900'}`}
                                                >
                                                    {category.name}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-900 border-b pb-2 mb-4">Price Range</h3>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="number"
                                            name="minPrice"
                                            placeholder="Min"
                                            value={filters.minPrice}
                                            onChange={handleFilterChange}
                                            className="w-20 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                                        />
                                        <span>-</span>
                                        <input
                                            type="number"
                                            name="maxPrice"
                                            placeholder="Max"
                                            value={filters.maxPrice}
                                            onChange={handleFilterChange}
                                            className="w-20 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                                        />
                                    </div>
                                </div>
                            </form>

                            {/* Product Grid */}
                            <div className="lg:col-span-3">
                                {loading ? (
                                    <div className="flex justify-center items-center h-64">
                                        <div className="spinner h-12 w-12 border-t-primary-600"></div>
                                    </div>
                                ) : (
                                    <ProductList products={products} />
                                )}
                            </div>
                        </div>
                    </section>
                </main>
            </div>
        </Layout>
    );
}
