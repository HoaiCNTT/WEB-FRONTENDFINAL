import postApi from '@/lib/api/postApi';
import styles from './post.module.css';

export default async function PostDetailPage({ params }) {
  const { id } = params;

  const res = await postApi.getById(id);
  const post = res?.data;

  if (!post) {
    return (
      <div className={styles.notFound}>
        <p>Bài viết không tồn tại</p>
      </div>
    );
  }

  return (
    <article className={styles.wrapper}>
      <h1 className={styles.title}>{post.title}</h1>

      {post.image_url && (
        <img
          src={post.image_url}
          alt={post.title}
          className={styles.image}
        />
      )}

      <div
        className={styles.content}
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}
