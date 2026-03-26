import Link from "next/link";
import styles from "./RepoCard.module.css";

interface Props {
  owner: string;
  name: string;
  fullName: string;
}

export default function RepoCard({ owner, name, fullName }: Props) {
  return (
    <Link href={`/dashboard/repos/${owner}/${name}`} className={styles.card}>
      <span className={styles.owner}>{owner} /</span>
      <span className={styles.name}>{name}</span>
      <span className={styles.arrow}>→</span>
    </Link>
  );
}
