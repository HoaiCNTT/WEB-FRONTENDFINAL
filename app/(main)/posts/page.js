'use client';

import { useEffect, useMemo, useState } from 'react';
import postApi from '@/lib/api/postApi';
import topicApi from '@/lib/api/topicApi';
import Link from 'next/link';
import styles from '../../../styles/(main)/PostsPage.module.css';

const PAGE_SIZE = 6;

export default function TopicsPage() {
  // ===== DATA =====
  const [posts, setPosts] = useState([]);
  const [topics, setTopics] = useState([]);

  // ===== FILTER =====
  const [topic, setTopic] = useState('');

  // ===== PAGINATION =====
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);

  // ===== LOAD DATA =====
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, topicRes] = await Promise.all([
          postApi.getAll(),
          topicApi.getAll(),
        ]);

        const postData = postRes?.data?.data || postRes?.data || [];
        const topicData = topicRes?.data?.data || topicRes?.data || [];

        setPosts(postData);
        setTopics(topicData);
      } catch (err) {
        console.error('Lỗi load posts/topics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ===== FILTER BY TOPIC =====
  const filteredPosts = useMemo(() => {
    if (!topic) return posts;
    return posts.filter(p => String(p.topic?.id) === String(topic));
  }, [posts, topic]);

  // ===== PAGINATION =====
  const totalPages = Math.ceil(filteredPosts.length / PAGE_SIZE);

  const paginatedPosts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredPosts.slice(start, start + PAGE_SIZE);
  }, [filteredPosts, page]);

  // RESET PAGE WHEN FILTER CHANGE
  useEffect(() => {
    setPage(1);
  }, [topic]);

  if (loading) {
    return <p className={styles.loading}>📰 Đang tải bài viết...</p>;
  }

  return (
    <div className={styles.container}>
      {/* ===== HEADER ===== */}
      <div className={styles.header}>
        <h1 className={styles.title}>📰 Bài viết</h1>
        <p className={styles.subtitle}>
          Tin tức – kiến thức – chia sẻ ẩm thực
        </p>
      </div>

      {/* ===== FILTER ===== */}
      <div className={styles.filter}>
        <select
          value={topic}
          onChange={e => setTopic(e.target.value)}
        >
          <option value="">Tất cả chủ đề</option>
          {topics.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* ===== POSTS ===== */}
      <div className={styles.postsGrid}>
        {paginatedPosts.length ? (
          paginatedPosts.map(post => (
            <div key={post.id} className={styles.postCard}>
              <img
                src="/images/post.jpg"
                alt={post.title}
                className={styles.thumbnail}
              />
              <h3>{post.title}</h3>
              <p className={styles.excerpt}>
                {post.excerpt}
              </p>
              <Link
                href={`/${post.slug}`}
                className={styles.detailBtn}
              >
                Chi tiết
              </Link>
            </div>
          ))
        ) : (
          <p className={styles.empty}>
            Không có bài viết phù hợp
          </p>
        )}
      </div>

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            ←
          </button>
          <span>
            Trang {page} / {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
