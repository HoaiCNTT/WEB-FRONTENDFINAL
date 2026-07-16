"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../styles/DashboardSidebar.module.css";

const menus = [
  { title: "🧑‍🤝‍🧑 Người dùng", href: "/dashboard/users" },
  { title: "🛠 Vai trò", href: "/dashboard/roles" },
  { title: "👥 Vai trò người dùng", href: "/dashboard/user-roles" },
  { title: "🌍 Chi nhánh", href: "/dashboard/branches" },
  { title: "🏢 Người dùng chi nhánh", href: "/dashboard/user-branches" },
  { title: "📦 Sản phẩm", href: "/dashboard/products" },
  { title: "📊 Hình ảnh sản phẩm", href: "/dashboard/product-images" },
  { title: "📊 Doanh số sản phẩm", href: "/dashboard/product-sales" },
  { title: "🏬 Cửa hàng sản phẩm", href: "/dashboard/product-stores" },
  { title: "🖼 Banners", href: "/dashboard/banners",},
  { title: "📦 Đơn hàng", href: "/dashboard/orders" },
  { title: "🏷 Danh mục", href: "/dashboard/categories" },
  { title: "📝 Bài viết", href: "/dashboard/posts" },
  { title: "🗂 Chủ đề", href: "/dashboard/topics" },
  { title: "📋 Menu", href: "/dashboard/menus" },
  { title: "📇 Liên hệ", href: "/dashboard/contacts" },
  { title: "⚙️ Cài đặt", href: "/dashboard/settings" },
  { title: "🔧 Cấu hình", href: "/dashboard/configs" }
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      {menus.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.title}
            href={item.href}
            className={`${styles.link} ${active ? styles.active : ""}`}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
