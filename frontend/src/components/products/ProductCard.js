import Link from 'next/link';
import { StarIcon } from '@heroicons/react/20/solid';
import { useCart } from '../../contexts/CartContext';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export default function ProductCard({ product }) {
    const { addToCart } = useCart();

    const handleAddToCart = (e) => {
        e.preventDefault();
        addToCart(product._id, 1);
    };

    return (
        <div key={product._id} className="group relative card p-4 flex flex-col h-full">
            <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none group-hover:opacity-75 lg:h-80 relative">
                { // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={product.images[0]?.url || 'https://via.placeholder.com/300'}
                        alt={product.images[0]?.alt || product.name}
                        className="h-full w-full object-cover object-center lg:h-full lg:w-full"
                    />
                }
                {product.discount > 0 && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 text-xs font-bold rounded">
                        -{product.discount}%
                    </div>
                )}
            </div>

            <div className="mt-4 flex justify-between flex-grow">
                <div>
                    <h3 className="text-sm text-gray-700">
                        <Link href={`/products/${product._id}`}>
                            <span aria-hidden="true" className="absolute inset-0" />
                            {product.name}
                        </Link>
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">{product.category.name}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">${product.finalPrice.toFixed(2)}</p>
                    {product.discount > 0 && (
                        <p className="text-xs text-gray-500 line-through">${product.price.toFixed(2)}</p>
                    )}
                </div>
            </div>

            <div className="mt-2">
                <div className="flex items-center">
                    {[0, 1, 2, 3, 4].map((rating) => (
                        <StarIcon
                            key={rating}
                            className={classNames(
                                product.ratings.average > rating ? 'text-yellow-400' : 'text-gray-200',
                                'h-4 w-4 flex-shrink-0'
                            )}
                            aria-hidden="true"
                        />
                    ))}
                    <span className="ml-1 text-xs text-gray-500">({product.ratings.count})</span>
                </div>
            </div>

            <div className="mt-4">
                <button
                    onClick={handleAddToCart}
                    disabled={!product.isAvailable || product.stock === 0}
                    className={classNames(
                        !product.isAvailable || product.stock === 0
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-primary-600 hover:bg-primary-700',
                        'relative w-full flex items-center justify-center rounded-md border border-transparent py-2 px-8 text-sm font-medium text-white'
                    )}
                >
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}
