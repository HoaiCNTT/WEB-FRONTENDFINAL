import bannerApi from '@/lib/api/bannerApi';
import styles from '../../../styles/(main)/banner.module.css';

export default async function BannerPage() {
  const res = await bannerApi.getAll();
  let banners = res.data || [];

  // Sắp xếp banner mới nhất lên trước
  banners = banners.sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.title}>🔥 Khuyến mãi nổi bật</h2>

      <div className={styles.grid}>
        {banners.map(banner => (
          <div key={banner.id} className={styles.card}>
            <img
              src={banner.image}
              alt={banner.title}
              className={styles.image}
            />

            <div className={styles.overlay}>
              <h3>{banner.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
