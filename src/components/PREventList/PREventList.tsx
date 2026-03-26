import styles from "./PREventList.module.css";

interface PREvent {
  id: string;
  pr_number: number;
  github_username: string;
  status: string;
  flagged_as_ai: boolean;
  auto_closed: boolean;
  created_at: string;
}

interface Props {
  events: PREvent[];
}

export default function PREventList({ events }: Props) {
  if (events.length === 0) {
    return <p className={styles.empty}>No PR events yet.</p>;
  }

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>PR</th>
          <th>Author</th>
          <th>Status</th>
          <th>Auto-closed</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        {events.map((e) => (
          <tr key={e.id}>
            <td>#{e.pr_number}</td>
            <td>@{e.github_username}</td>
            <td className={styles[e.status]}>{e.status}</td>
            <td>{e.auto_closed ? "Yes" : "—"}</td>
            <td>{new Date(e.created_at).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
