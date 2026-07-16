import { topicApi } from "../../lib/api/topicApi";
import Link from "next/link";
import styles from './TopicsPage.module.css';

export default async function TopicsPage() {
  const topics = await topicApi.getAll();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Chủ đề bài viết</h1>
      <div className={styles.topicsGrid}>
        {topics.map(t => (
          <Link key={t.id} href={`/main/topics/${t.id}`} className={styles.topicCard}>
            <h3 className={styles.topicName}>{t.name}</h3>
            <p className={styles.topicDescription}>{t.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
