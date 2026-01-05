import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { StarIcon } from '@heroicons/react/20/solid';
import Layout from '../../components/layout/Layout';
import { productService } from '../../services';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export default function ProductDetails() {
    const router = useRouter();
    const { id } = router.query;
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    useEffect(() => {
        if (!id) return;

        const fetchProduct = async () => {
            try {
                const data = await productService.getProduct(id);
                setProduct(data.data);
            } catch (error) {
                console.error('Error fetching product:', error);
                toast.error('Failed to load product');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!product) return;
        try {
            await addToCart(product._id, quantity);
        } catch (error) {
            if (!isAuthenticated) {
                router.push('/login');
            }
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-screen">
                    <div className="spinner h-12 w-12 border-t-primary-600"></div>
                </div>
            </Layout>
        );
    }

    if (!product) {
        return (
            <Layout>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
                    <h2 className="text-2xl font-bold text-gray-900">Product not found</h2>
                    <button
                        onClick={() => router.push('/products')}
                        className="mt-4 text-primary-600 hover:text-primary-500"
                    >
                        &larr; Back to all products
                    </button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title={product.name}>
            <div className="bg-white">
                <div className="pt-6 pb-16 sm:pb-24">
                    <div className="mt-8 max-w-2xl mx-auto px-4 sm:px-6 lg:max-w-7xl lg:px-8">
                        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start">
                            {/* Image Gallery */}
                            <div className="flex flex-col-reverse">
                                <div className="hidden mt-6 w-full max-w-2xl mx-auto sm:block lg:max-w-none">
                                    <div className="grid grid-cols-4 gap-6" aria-orientation="horizontal" role="tablist">
                                        {product.images.map((image, index) => (
                                            <button
                                                key={image._id || index} // Using index as fallback if _id is missing on image subdoc
                                                onClick={() => setSelectedImage(index)}
                                                className={classNames(
                                                    selectedImage === index ? 'ring-primary-500' : 'ring-transparent',
                                                    'relative h-24 bg-white rounded-md flex items-center justify-center text-sm font-medium uppercase text-gray-900 cursor-pointer hover:bg-gray-50 focus:outline-none focus:ring focus:ring-offset-4'
                                                )}
                                            >
                                                <span className="sr-only">{image.alt}</span>
                                                <span className="absolute inset-0 rounded-md overflow-hidden">
                                                    {// eslint-disable-next-line @next/next/no-img-element
                                                        <img src={image.url} alt="" className="w-full h-full object-center object-cover" />
                                                    }
                                                </span>
                                                <span
                                                    className={classNames(
                                                        selectedImage === index ? 'ring-primary-500' : 'ring-transparent',
                                                        'absolute inset-0 rounded-md ring-2 ring-offset-2 pointer-events-none'
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="w-full aspect-w-1 aspect-h-1">
                                    {// eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={product.images[selectedImage]?.url}
                                            alt={product.images[selectedImage]?.alt}
                                            className="w-full h-full object-center object-cover sm:rounded-lg"
                                        />
                                    }
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
                                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{product.name}</h1>

                                <div className="mt-3">
                                    <h2 className="sr-only">Product information</h2>
                                    <div className="flex items-center">
                                        <p className="text-3xl text-gray-900">${product.finalPrice.toFixed(2)}</p>
                                        {product.discount > 0 && (
                                            <div className="ml-4 flex flex-col">
                                                <span className="text-lg text-gray-500 line-through">${product.price.toFixed(2)}</span>
                                                <span className="text-sm font-semibold text-red-500">Save {product.discount}%</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Reviews */}
                                <div className="mt-3">
                                    <h3 className="sr-only">Reviews</h3>
                                    <div className="flex items-center">
                                        <div className="flex items-center">
                                            {[0, 1, 2, 3, 4].map((rating) => (
                                                <StarIcon
                                                    key={rating}
                                                    className={classNames(
                                                        product.ratings.average > rating ? 'text-yellow-400' : 'text-gray-300',
                                                        'h-5 w-5 flex-shrink-0'
                                                    )}
                                                    aria-hidden="true"
                                                />
                                            ))}
                                        </div>
                                        <p className="sr-only">{product.ratings.average} out of 5 stars</p>
                                        <span className="ml-3 text-sm font-medium text-primary-600 hover:text-primary-500">
                                            {product.ratings.count} reviews
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <h3 className="sr-only">Description</h3>
                                    <div className="text-base text-gray-700 space-y-6" dangerouslySetInnerHTML={{ __html: product.description.replace(/\n/g, '<br />') }} />
                                </div>

                                <div className="mt-6">
                                    <div className="flex items-center space-x-3 mb-6">
                                        <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
                                            Quantity
                                        </label>
                                        <div className="flex items-center border border-gray-300 rounded-md">
                                            <button
                                                type="button"
                                                className="p-2 hover:bg-gray-100"
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            >
                                                -
                                            </button>
                                            <span className="px-4 py-2 border-l border-r border-gray-300 min-w-[3rem] text-center">
                                                {quantity}
                                            </span>
                                            <button
                                                type="button"
                                                className="p-2 hover:bg-gray-100"
                                                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                            >
                                                +
                                            </button>
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {product.stock > 0 ? `${product.stock} items available` : 'Out of stock'}
                                        </span>
                                    </div>

                                    <div className="mt-10 flex sm:flex-col1">
                                        <button
                                            type="button"
                                            onClick={handleAddToCart}
                                            disabled={!product.isAvailable || product.stock === 0}
                                            className={classNames(
                                                !product.isAvailable || product.stock === 0
                                                    ? 'bg-gray-300 cursor-not-allowed'
                                                    : 'bg-primary-600 hover:bg-primary-700',
                                                'max-w-xs flex-1 bg-primary-600 border border-transparent rounded-md py-3 px-8 flex items-center justify-center text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-primary-500 sm:w-full'
                                            )}
                                        >
                                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                        </button>
                                    </div>
                                </div>

                                {/* Metadata */}
                                <div className="mt-8 border-t border-gray-200 pt-8">
                                    <h2 className="text-sm font-medium text-gray-900">Details</h2>
                                    <div className="mt-4 prose prose-sm text-gray-500">
                                        <ul role="list">
                                            <li>SKU: {product.sku}</li>
                                            <li>Category: {product.category.name}</li>
                                            {product.brand && <li>Brand: {product.brand}</li>}
                                            <li>Unit: {product.unitValue} {product.unit}</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
