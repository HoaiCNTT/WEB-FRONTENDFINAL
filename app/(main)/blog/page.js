import postApi from '@/lib/api/postApi';
import Link from 'next/link';
import styles from './blog.module.css';

export default async function BlogPage() {
  const res = await postApi.getAll({ limit: 50 });
  let posts = res.data || [];

  // Sắp xếp bài mới nhất
  posts = posts.sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  // Bài nổi bật + danh sách còn lại
  const [featured, ...others] = posts;

  return (
    <section className={styles.wrapper}>
      <h1 className={styles.title}>🍔 Blog Ẩm Thực</h1>

      {/* FEATURED POST */}
      {featured && (
        <Link href={`/blog/${featured.id}`} className={styles.featured}>
          <img src={featured.image_url} alt={featured.title} />
          <div className={styles.featuredContent}>
            <h2>{featured.title}</h2>
            <p>{featured.excerpt}</p>
          </div>
        </Link>
      )}

      {/* BLOG GRID */}
      <div className={styles.grid}>
        {others.map(post => (
          <Link
            key={post.id}
            href={`/blog/${post.id}`}
            className={styles.card}
          >
            <img src={post.image_url} alt={post.title} />
            <div className={styles.cardBody}>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
