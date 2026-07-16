import styles from "@/styles/support.module.css";

export default function SupportLayout({ children }) {
  return (
    <section className={styles.support}>
      <div className={styles.container}>{children}</div>
    </section>
  );
}
