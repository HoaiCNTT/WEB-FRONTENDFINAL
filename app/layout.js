// app/layout.js
import "./globals.css";

export const metadata = {
  title: "FastFood Admin",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="layout-main">{children}</body>
    </html>
  );
}
