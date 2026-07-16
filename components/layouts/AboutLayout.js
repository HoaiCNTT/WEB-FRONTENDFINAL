import styles from "@/styles/about.module.css";

export default function AboutLayout({ children }) {
  return (
    <section className={styles.about}>
      <div className={styles.container}>{children}</div>
    </section>
  );
}
