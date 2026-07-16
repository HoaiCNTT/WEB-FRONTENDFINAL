'use client';

import styles from '../styles/BannerSlider.module.css';
import { useEffect, useState, useRef } from 'react';
import axiosClient from '../lib/axiosClient';

export default function BannerSlider() {
  const [banners, setBanners] = useState([]);
  const [current, setCurrent] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    axiosClient.get('/banners')
      .then(res => {
        const data = res.data.data ?? res.data;

        const sorted = data.sort((a, b) => {
          const dateA = new Date(a.updated_at || a.created_at);
          const dateB = new Date(b.updated_at || b.created_at);
          return dateB - dateA;
        });

        setBanners(sorted.slice(0, 5));
      })
      .catch((err) => {
        console.error('Fetch banners failed', err);
        setBanners([]);
      });
  }, []);

  useEffect(() => {
    if (!banners.length) return;
    resetTimeout();
    timeoutRef.current = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 3500);
    return () => resetTimeout();
  }, [current, banners]);

  const resetTimeout = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const prevSlide = () => setCurrent((prev) => (prev - 1 + banners.length) % banners.length);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % banners.length);
  const goToSlide = (index) => setCurrent(index);

  return (
    <div className={styles.slider}>
      <div
        className={styles.track}
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.length
          ? banners.map((b, i) => (
              <img
                key={b.id}
                src={b.image}
                alt={b.title}
                className={`${styles.image} ${i === current ? styles.active : ''}`}
              />
            ))
          : <div className={styles.placeholder}></div>
        }
      </div>

      <button className={`${styles.nav} ${styles.prev}`} onClick={prevSlide}>‹</button>
      <button className={`${styles.nav} ${styles.next}`} onClick={nextSlide}>›</button>

      <div className={styles.dots}>
        {banners.length
          ? banners.map((_, i) => (
              <span
                key={i}
                className={`${styles.dot} ${i === current ? styles.activeDot : ''}`}
                onClick={() => goToSlide(i)}
              ></span>
            ))
          : <span className={styles.dot}></span>
        }
      </div>
    </div>
  );
}
