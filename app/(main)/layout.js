import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ChatBox from '@/components/ChatBox';
import AdminFloatingBox from '@/components/AdminFloatingBox';
import { CartProvider } from '../(main)/context/cartContext';
export const metadata = {
  title: 'FastFood Website',
  description: 'Trang web đặt đồ ăn nhanh',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="layout-main">
        <CartProvider>
          <Header />

          {/* Main chiếm hết khoảng trống giữa header và footer */}
          <main className="flex-1 w-full min-h-[calc(100vh-4rem)] px-4 md:px-8 lg:px-16 mx-auto">
            {children}
          </main>
          <ChatBox />
          <Footer />
        </CartProvider>
        {/* 🔥 BOX QUẢN TRỊ NỔI */}
          <AdminFloatingBox />
      </body>
    </html>
  );
}
