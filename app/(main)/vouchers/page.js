'use client';
import { useEffect, useState } from 'react';
import styles from './Vouchers.module.css';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState([]);

  useEffect(() => {
    fetch('/api/vouchers')
      .then(res => res.json())
      .then(data => setVouchers(data))
      .catch(err => console.error('Lỗi khi lấy vouchers:', err));
  }, []);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Vouchers</h1>

      {vouchers.length === 0 ? (
        <p>Không có voucher nào.</p>
      ) : (
        <div className={styles.voucherList}>
          {vouchers.map(v => (
            <div key={v.id} className={styles.voucherCard}>
              <h2 className={styles.voucherCode}>{v.code}</h2>
              <p className={styles.voucherDesc}>{v.description}</p>
              <p className={styles.voucherDiscount}>
                {v.discount_amount
                  ? `${v.discount_amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`
                  : `${v.discount_percent}%`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
