import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900">SmartMart</h3>
                        <p className="text-gray-500 text-sm">
                            Your one-stop shop for all your grocery and retail needs. Quality products, better prices.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Shop</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/products" className="text-gray-500 hover:text-primary-600 text-sm">
                                    All Products
                                </Link>
                            </li>
                            <li>
                                <Link href="/products?featured=true" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Featured
                                </Link>
                            </li>
                            <li>
                                <Link href="/products?category=deals" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Deals
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Support</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/help" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="/returns" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Returns
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Contact Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Legal</h4>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/privacy" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="text-gray-500 hover:text-primary-600 text-sm">
                                    Terms of Service
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                    <p className="text-center text-gray-400 text-sm">
                        &copy; {new Date().getFullYear()} SmartMart. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
