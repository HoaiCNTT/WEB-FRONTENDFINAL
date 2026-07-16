'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import postApi from '@/lib/api/postApi';
import styles from '../../../styles/(main)/PostsPage.module.css';

export default function PostDetailPage() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchData = async () => {
      try {
        // ===== 1. BÀI VIẾT HIỆN TẠI =====
        const res = await postApi.getBySlug(slug);
        const currentPost = res?.data?.data || res?.data;
        setPost(currentPost);

        // ===== 2. TOÀN BỘ BÀI VIẾT =====
        const allRes = await postApi.getAll();
        const allPosts =
          allRes?.data?.data || allRes?.data || [];

        // ===== 3. LOẠI BỎ BÀI HIỆN TẠI =====
        const otherPosts = allPosts.filter(
          p => p.id !== currentPost.id
        );

        // ===== 4. CÙNG TOPIC (ƯU TIÊN) =====
        const sameTopic = otherPosts
          .filter(
            p =>
              p.topic?.id === currentPost.topic_id
          )
          .sort(
            (a, b) =>
              new Date(b.created_at) -
              new Date(a.created_at)
          );

        // ===== 5. KHÁC TOPIC =====
        const otherTopic = otherPosts
          .filter(
            p =>
              p.topic?.id !== currentPost.topic_id
          )
          .sort(
            (a, b) =>
              new Date(b.created_at) -
              new Date(a.created_at)
          );

        // ===== 6. GHÉP + GIỚI HẠN 4 =====
        const finalRelated = [
          ...sameTopic,
          ...otherTopic,
        ].slice(0, 4);

        setRelatedPosts(finalRelated);
      } catch (err) {
        console.error('Load post error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  if (loading) return <p>Đang tải...</p>;
  if (!post) return <p>Không tìm thấy bài viết</p>;

  return (
    <div className={styles.container}>
      {/* ===== NỘI DUNG BÀI VIẾT ===== */}
      <h1 className={styles.title}>{post.title}</h1>

      <div
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* ===== BÀI VIẾT KHÁC ===== */}
      {relatedPosts.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <h2 className={styles.title}>
            📰 Bài viết khác
          </h2>

          <div className={styles.postsGrid}>
            {relatedPosts.map(item => (
              <div
                key={item.id}
                className={styles.postCard}
              >
                <img
                  src="/images/post.jpg"
                  alt={item.title}
                  className={styles.thumbnail}
                />

                <h3>{item.title}</h3>

                <Link
                  href={`/${item.slug}`}
                  className={styles.detailBtn}
                >
                  Chi tiết
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
