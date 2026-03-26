"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import styles from "./RuleEditor.module.css";

interface Rule {
  id: string;
  type: string;
  threshold: number;
  action: string;
}

interface Props {
  repoId: string;
  initialRules: Rule[];
}

export default function RuleEditor({ repoId, initialRules }: Props) {
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [type, setType] = useState("ai_pr_count");
  const [threshold, setThreshold] = useState(3);
  const [action, setAction] = useState("ban");
  const [saving, setSaving] = useState(false);

  async function addRule() {
    setSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("rules")
      .insert({ repo_id: repoId, type, threshold, action })
      .select()
      .single();

    if (!error && data) setRules((prev) => [...prev, data]);
    setSaving(false);
  }

  async function deleteRule(id: string) {
    const supabase = createClient();
    await supabase.from("rules").delete().eq("id", id);
    setRules((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className={styles.wrapper}>
      {rules.length > 0 && (
        <ul className={styles.list}>
          {rules.map((r) => (
            <li key={r.id} className={styles.rule}>
              <span>
                <strong>{r.type === "ai_pr_count" ? "AI PR count" : "Closed PR count"}</strong>
                {" ≥ "}{r.threshold} → <em>{r.action}</em>
              </span>
              <button onClick={() => deleteRule(r.id)} className={styles.delete}>Remove</button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.form}>
        <select value={type} onChange={(e) => setType(e.target.value)} className={styles.select}>
          <option value="ai_pr_count">AI-flagged PR count</option>
          <option value="closed_pr_ratio">Auto-closed PR count</option>
        </select>
        <span className={styles.label}>≥</span>
        <input
          type="number"
          min={1}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className={styles.input}
        />
        <span className={styles.label}>→</span>
        <select value={action} onChange={(e) => setAction(e.target.value)} className={styles.select}>
          <option value="ban">Ban user</option>
          <option value="close_pr">Close PR</option>
        </select>
        <button onClick={addRule} disabled={saving} className={styles.add}>
          {saving ? "Saving..." : "Add rule"}
        </button>
      </div>
    </div>
  );
}
