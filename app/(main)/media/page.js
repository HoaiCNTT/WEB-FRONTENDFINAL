import { mediaApi } from "../../lib/api/mediaApi";
import styles from "./MediaPage.module.css";

export default async function MediaPage() {
  const mediaList = await mediaApi.getAll();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Media Gallery</h1>
      <div className={styles.grid}>
        {mediaList.map(m => (
          <div key={m.id} className={styles.card}>
            <img src={m.url} alt={m.title} />
          </div>
        ))}
      </div>
    </div>
  );
}
