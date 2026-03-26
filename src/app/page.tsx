import Header from "@/components/Header/Header";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <h1 className={styles.headline}>Keep AI-generated PRs out of your repo.</h1>
        <p className={styles.sub}>
          CleanOSS connects to your GitHub repositories and automatically
          enforces contribution rules — so maintainers spend less time closing
          noise and more time on real work.
        </p>
        <a href="/auth/login" className={styles.cta}>
          Connect your GitHub →
        </a>
      </main>
    </>
  );
}
