"use client";

import styles from '../styles/Pagination.module.css';

export default function Pagination({ page, setPage, totalPages }) {
  const totalPagesNum = Number(totalPages) || 1; // đảm bảo là số

  const prevPage = () => {
    const newPage = Math.max(1, page - 1);
    console.log("Prev clicked. Going to page:", newPage);
    setPage(newPage);
  };

  const nextPage = () => {
    const newPage = Math.min(totalPagesNum, page + 1);
    console.log("Next clicked. Going to page:", newPage);
    setPage(newPage);
  };

  const goToPage = (p) => {
    console.log("Go to page:", p);
    setPage(p);
  };

  const pages = [];
  for (let i = 1; i <= totalPagesNum; i++) pages.push(i);

  return (
    <div className={styles.pagination}>
      <button onClick={prevPage} disabled={page === 1} className={styles.navBtn}>
        Prev
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => goToPage(p)}
          className={`${styles.pageBtn} ${p === page ? styles.active : ''}`}
        >
          {p}
        </button>
      ))}

      <button onClick={nextPage} disabled={page === totalPagesNum} className={styles.navBtn}>
        Next
      </button>
    </div>
  );
}
