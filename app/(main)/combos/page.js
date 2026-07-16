'use client';

import { useEffect, useState } from 'react';
import  comboApi  from '../../../lib/api/comboApi'; // giả sử bạn có comboApi
import Link from 'next/link';
import styles from '../../../styles/(main)/combos.module.css';

export default function CombosPage() {
  const [combos, setCombos] = useState([]);

  useEffect(() => {
    const fetchCombos = async () => {
      try {
        const res = await comboApi.getAll();
        setCombos(res.data || []);
      } catch (err) {
        console.error('Lỗi lấy combos:', err);
      }
    };

    fetchCombos();
  }, []);

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.title}>Combos</h1>
      <div className={styles.grid}>
        {combos.map(c => (
          <Link key={c.id} href={`/combos/${c.id}`} className={styles.card}>
            {c.image_url && <img src={c.image_url} alt={c.name} className={styles.cardImg} />}
            <div className={styles.cardBody}>
              <h3>{c.name}</h3>
              <p className={styles.price}>${c.price.toFixed(2)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
