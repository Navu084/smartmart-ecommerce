import Link from 'next/link';
import { Fragment } from 'react';
import { Menu, Transition, Popover } from '@headlessui/react';
import {
    ShoppingBagIcon,
    UserIcon,
    MagnifyingGlassIcon,
    Bars3Icon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export default function Header() {
    const { user, logout, isAuthenticated } = useAuth();
    const { itemCount } = useCart();

    return (
        <Popover className="relative bg-white z-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="flex items-center justify-between border-b-2 border-gray-100 py-6 md:justify-start md:space-x-10">
                    <div className="flex justify-start lg:w-0 lg:flex-1">
                        <Link href="/" className="flex items-center gap-2">
                            <span className="sr-only">SmartMart</span>
                            <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center">
                                <ShoppingBagIcon className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">SmartMart</span>
                        </Link>
                    </div>

                    <div className="-my-2 -mr-2 md:hidden">
                        <Popover.Button className="inline-flex items-center justify-center rounded-md bg-white p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
                            <span className="sr-only">Open menu</span>
                            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
                        </Popover.Button>
                    </div>

                    <Popover.Group as="nav" className="hidden space-x-10 md:flex">
                        <Link href="/products" className="text-base font-medium text-gray-500 hover:text-gray-900">
                            Products
                        </Link>
                        <Link href="/products?category=electronics" className="text-base font-medium text-gray-500 hover:text-gray-900">
                            Electronics
                        </Link>
                        <Link href="/products?category=groceries" className="text-base font-medium text-gray-500 hover:text-gray-900">
                            Groceries
                        </Link>
                    </Popover.Group>

                    <div className="hidden items-center justify-end md:flex md:flex-1 lg:w-0 space-x-4">
                        {/* Search */}
                        <button className="text-gray-400 hover:text-gray-500">
                            <span className="sr-only">Search</span>
                            <MagnifyingGlassIcon className="h-6 w-6" aria-hidden="true" />
                        </button>

                        {/* Cart */}
                        <Link href="/cart" className="group -m-2 flex items-center p-2">
                            <ShoppingBagIcon
                                className="h-6 w-6 flex-shrink-0 text-gray-400 group-hover:text-gray-500"
                                aria-hidden="true"
                            />
                            {itemCount > 0 && (
                                <span className="ml-2 text-sm font-medium text-gray-700 group-hover:text-gray-800">
                                    {itemCount}
                                </span>
                            )}
                            <span className="sr-only">items in cart, view bag</span>
                        </Link>

                        {/* Profile Dropdown */}
                        {isAuthenticated ? (
                            <Menu as="div" className="relative ml-3">
                                <div>
                                    <Menu.Button className="flex rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
                                        <span className="sr-only">Open user menu</span>
                                        {user?.avatar ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img className="h-8 w-8 rounded-full" src={user.avatar} alt="" />
                                        ) : (
                                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                                                <UserIcon className="h-5 w-5" />
                                            </div>
                                        )}
                                    </Menu.Button>
                                </div>
                                <Transition
                                    as={Fragment}
                                    enter="transition ease-out duration-200"
                                    enterFrom="transform opacity-0 scale-95"
                                    enterTo="transform opacity-100 scale-100"
                                    leave="transition ease-in duration-75"
                                    leaveFrom="transform opacity-100 scale-100"
                                    leaveTo="transform opacity-0 scale-95"
                                >
                                    <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                        <Menu.Item>
                                            {({ active }) => (
                                                <Link
                                                    href="/profile"
                                                    className={classNames(active ? 'bg-gray-100' : '', 'block px-4 py-2 text-sm text-gray-700')}
                                                >
                                                    Your Profile
                                                </Link>
                                            )}
                                        </Menu.Item>
                                        <Menu.Item>
                                            {({ active }) => (
                                                <Link
                                                    href="/orders"
                                                    className={classNames(active ? 'bg-gray-100' : '', 'block px-4 py-2 text-sm text-gray-700')}
                                                >
                                                    Orders
                                                </Link>
                                            )}
                                        </Menu.Item>
                                        {user?.role === 'admin' && (
                                            <Menu.Item>
                                                {({ active }) => (
                                                    <Link
                                                        href="/admin/dashboard"
                                                        className={classNames(active ? 'bg-gray-100' : '', 'block px-4 py-2 text-sm text-gray-700')}
                                                    >
                                                        Admin Dashboard
                                                    </Link>
                                                )}
                                            </Menu.Item>
                                        )}
                                        <Menu.Item>
                                            {({ active }) => (
                                                <button
                                                    onClick={logout}
                                                    className={classNames(active ? 'bg-gray-100' : '', 'block w-full text-left px-4 py-2 text-sm text-gray-700')}
                                                >
                                                    Sign out
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </Menu.Items>
                                </Transition>
                            </Menu>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link href="/login" className="whitespace-nowrap text-base font-medium text-gray-500 hover:text-gray-900">
                                    Sign in
                                </Link>
                                <Link
                                    href="/register"
                                    className="ml-8 inline-flex items-center justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-primary-700"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <Transition
                as={Fragment}
                enter="duration-200 ease-out"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="duration-100 ease-in"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
            >
                <Popover.Panel focus className="absolute inset-x-0 top-0 origin-top-right transform p-2 transition md:hidden">
                    <div className="divide-y-2 divide-gray-50 rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5">
                        <div className="px-5 pt-5 pb-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center">
                                        <ShoppingBagIcon className="h-5 w-5 text-white" />
                                    </div>
                                </div>
                                <div className="-mr-2">
                                    <Popover.Button className="inline-flex items-center justify-center rounded-md bg-white p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
                                        <span className="sr-only">Close menu</span>
                                        <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                    </Popover.Button>
                                </div>
                            </div>
                            <div className="mt-6">
                                <nav className="grid gap-y-8">
                                    <Link href="/products" className="-m-3 flex items-center rounded-md p-3 hover:bg-gray-50">
                                        <span className="ml-3 text-base font-medium text-gray-900">All Products</span>
                                    </Link>
                                    <Link href="/cart" className="-m-3 flex items-center rounded-md p-3 hover:bg-gray-50">
                                        <span className="ml-3 text-base font-medium text-gray-900">Cart ({itemCount})</span>
                                    </Link>
                                </nav>
                            </div>
                        </div>
                        <div className="space-y-6 py-6 px-5">
                            {!isAuthenticated ? (
                                <div>
                                    <Link
                                        href="/register"
                                        className="flex w-full items-center justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-primary-700"
                                    >
                                        Sign up
                                    </Link>
                                    <p className="mt-6 text-center text-base font-medium text-gray-500">
                                        Existing customer?
                                        <Link href="/login" className="text-primary-600 hover:text-primary-500 ml-1">
                                            Sign in
                                        </Link>
                                    </p>
                                </div>
                            ) : (
                                <div className="grid gap-y-4">
                                    <Link href="/profile" className="text-base font-medium text-gray-900 hover:text-gray-700">
                                        Profile
                                    </Link>
                                    <Link href="/orders" className="text-base font-medium text-gray-900 hover:text-gray-700">
                                        Orders
                                    </Link>
                                    <button
                                        onClick={logout}
                                        className="flex w-full items-center justify-center rounded-md border border-transparent bg-gray-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-gray-700"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </Popover.Panel>
            </Transition>
        </Popover>
    );
}
