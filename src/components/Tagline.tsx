import { site } from "@/content";
import styles from "./Tagline.module.css";

export function Tagline({ className = "" }: { className?: string }) {
  const [lead, close] = site.tagline;
  return (
    <p className={`${styles.tagline} ${className}`}>
      {lead} <em>{close}</em>
    </p>
  );
}
