import { topicApi } from "../../../lib/api/topicApi";
import { postApi } from "../../../lib/api/postApi";
import Link from "next/link";
import styles from './TopicDetail.module.css';

export default async function TopicDetail({ params }) {
  const topic = await topicApi.getById(params.id);
  const posts = await postApi.getByTopicId(params.id);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{topic.name}</h1>
      <p className={styles.description}>{topic.description}</p>

      <div className={styles.postsGrid}>
        {posts.map(p => (
          <div key={p.id} className={styles.postCard}>
            {p.image && <img src={p.image} alt={p.title} className={styles.postImage} />}
            <div className="p-3">
              <h3 className={styles.postTitle}>{p.title}</h3>
              <Link href={`/main/posts/${p.id}`} className={styles.postLink}>Xem chi tiết</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
