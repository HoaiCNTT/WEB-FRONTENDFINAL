import styles from "@/styles/policy.module.css";

export default function PolicyLayout({ children }) {
  return (
    <section className={styles.policy}>
      <div className={styles.container}>{children}</div>
    </section>
  );
}
