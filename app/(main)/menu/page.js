import { menuApi } from "../../lib/api/menuApi";
import Link from "next/link";
import styles from "./MenuPage.module.css";

export default async function MenuPage() {
  const menus = await menuApi.getAll(); // API thật từ DB

  return (
    <div className={styles.container}>
      <h1 className="text-3xl font-bold text-center mb-6" style={{ color: "#e53935" }}>
        Menu Đặc Sắc
      </h1>
      <div className={styles.grid}>
        {menus.map(m => (
          <Link key={m.id} href={m.link} className={styles.card}>
            {m.image && <img src={m.image} alt={m.title} />}
            <h3>{m.title}</h3>
            {m.description && <p>{m.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
}
