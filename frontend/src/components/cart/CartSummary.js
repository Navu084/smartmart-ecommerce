import Link from 'next/link';

export default function CartSummary({ cart }) {
    if (!cart || !cart.totals) return null;

    return (
        <section
            aria-labelledby="summary-heading"
            className="mt-16 rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:col-span-5 lg:mt-0 lg:p-8"
        >
            <h2 id="summary-heading" className="text-lg font-medium text-gray-900">
                Order summary
            </h2>

            <dl className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                    <dt className="text-sm text-gray-600">Subtotal</dt>
                    <dd className="text-sm font-medium text-gray-900">${cart.totals.subtotal.toFixed(2)}</dd>
                </div>

                {cart.totals.discount > 0 && (
                    <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                        <dt className="flex items-center text-sm text-gray-600">
                            <span>Disclaimer</span>
                        </dt>
                        <dd className="text-sm font-medium text-green-600">-${cart.totals.discount.toFixed(2)}</dd>
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    <dt className="flex items-center text-sm text-gray-600">
                        <span>Shipping estimate</span>
                    </dt>
                    <dd className="text-sm font-medium text-gray-900">
                        {cart.totals.shipping === 0 ? 'Free' : `$${cart.totals.shipping.toFixed(2)}`}
                    </dd>
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    <dt className="flex text-sm text-gray-600">
                        <span>Tax estimate</span>
                    </dt>
                    <dd className="text-sm font-medium text-gray-900">${cart.totals.tax.toFixed(2)}</dd>
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    <dt className="text-base font-medium text-gray-900">Order total</dt>
                    <dd className="text-base font-medium text-gray-900">${cart.totals.total.toFixed(2)}</dd>
                </div>
            </dl>

            <div className="mt-6">
                <Link
                    href="/checkout"
                    className="w-full btn btn-primary flex items-center justify-center text-base"
                >
                    Checkout
                </Link>
            </div>

            <div className="mt-6 flex justify-center text-center text-sm text-gray-500">
                <p>
                    or{' '}
                    <Link href="/products" className="font-medium text-primary-600 hover:text-primary-500">
                        Continue Shopping
                        <span aria-hidden="true"> &rarr;</span>
                    </Link>
                </p>
            </div>
        </section>
    );
}
