import Link from 'next/link';
import { TrashIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';
import { useCart } from '../../contexts/CartContext';

export default function CartItem({ item }) {
    const { updateCartItem, removeFromCart } = useCart();

    const handleUpdateQuantity = (newQuantity) => {
        if (newQuantity >= 1) {
            updateCartItem(item.product._id, newQuantity);
        }
    };

    return (
        <li className="flex py-6 sm:py-10">
            <div className="flex-shrink-0">
                {// eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={item.product.images[0]?.url || 'https://via.placeholder.com/150'}
                        alt={item.product.images[0]?.alt || item.name}
                        className="h-24 w-24 rounded-md object-cover object-center sm:h-48 sm:w-48"
                    />
                }
            </div>

            <div className="ml-4 flex flex-1 flex-col justify-between sm:ml-6">
                <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                    <div>
                        <div className="flex justify-between">
                            <h3 className="text-sm">
                                <Link href={`/products/${item.product._id}`} className="font-medium text-gray-700 hover:text-gray-800">
                                    {item.name}
                                </Link>
                            </h3>
                        </div>
                        <div className="mt-1 flex text-sm">
                            <p className="text-gray-500">{item.product.category?.name}</p>
                        </div>
                        <p className="mt-1 text-sm font-medium text-gray-900">${item.finalPrice.toFixed(2)}</p>
                    </div>

                    <div className="mt-4 sm:mt-0 sm:pr-9">
                        <div className="flex items-center space-x-3">
                            <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.quantity - 1)}
                                className="p-1 rounded-md hover:bg-gray-100"
                            >
                                <MinusIcon className="h-4 w-4 text-gray-500" />
                            </button>
                            <span className="text-gray-900 font-medium">{item.quantity}</span>
                            <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.quantity + 1)}
                                className="p-1 rounded-md hover:bg-gray-100"
                            >
                                <PlusIcon className="h-4 w-4 text-gray-500" />
                            </button>
                        </div>

                        <div className="absolute top-0 right-0">
                            <button
                                type="button"
                                onClick={() => removeFromCart(item.product._id)}
                                className="-m-2 inline-flex p-2 text-gray-400 hover:text-gray-500"
                            >
                                <span className="sr-only">Remove</span>
                                <TrashIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>

                <p className="mt-4 flex space-x-2 text-sm text-gray-700">
                    <span className="font-medium">Subtotal: ${(item.finalPrice * item.quantity).toFixed(2)}</span>
                </p>
            </div>
        </li>
    );
}
