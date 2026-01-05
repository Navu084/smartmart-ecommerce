import Head from 'next/head';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ title = 'SmartMart', children }) {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Head>
                <title>{title} | SmartMart</title>
                <meta name="description" content="Production-ready retail application" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <Header />

            <main className="flex-grow">
                {children}
            </main>

            <Footer />
        </div>
    );
}
