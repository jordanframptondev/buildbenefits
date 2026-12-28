"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content";
import styles from "./CopyEmail.module.css";

/** The email address as a link, with a copy icon beside it. */
export function CopyEmail({ email, subject }: { email: string; subject: string }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copied = message === contact.copied;

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setMessage(contact.copied);
      timer.current = setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage(contact.copyBlocked); // Stays up: it asks the reader to do something.
    }
  }

  return (
    <>
      <div className={styles.row}>
        <a className={styles.email} href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>
          {email}
        </a>
        <button
          type="button"
          className={styles.copy}
          onClick={copy}
          aria-label={contact.copyLabel}
          title={contact.copyLabel}
          data-copied={copied}
        >
          <svg className={styles.pages} viewBox="0 0 24 24" aria-hidden="true">
            <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
            <path d="M15.5 8.5V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500" />
          </svg>
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.500l4.500 4.500L19 7.500" />
          </svg>
        </button>
      </div>
      <p className={styles.message} role="status">
        {message}
      </p>
    </>
  );
}
