"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content";
import styles from "./EmailButton.module.css";
import { Icon } from "./Icon";

const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(contact.subject)}`;

/** Opens a box with the address and a copy icon. Without scripts it is a plain email link. */
export function EmailButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        className={`button ${className}`}
        href={mailto}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        <Icon name="mail" />
        {contact.emailLabel}
      </a>
      {open && <EmailDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function EmailDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [message, setMessage] = useState("");
  const copied = message === contact.copied;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    return () => clearTimeout(timer.current);
  }, []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(contact.email);
      setMessage(contact.copied);
      timer.current = setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage(contact.copyBlocked); // Stays up: it asks the reader to do something.
    }
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="email-title"
      onClose={onClose}
      // Only a press that starts outside closes it, so dragging to select the address does not.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === dialog.current;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className={styles.body}>
        <h3 id="email-title">{contact.dialogHeading}</h3>
        <p className={styles.help}>{contact.dialogHelp}</p>
        <div className={styles.row}>
          <span className={styles.address}>{contact.email}</span>
          <button type="button" className={styles.icon} onClick={copy} aria-label={contact.copyLabel} title={contact.copyLabel}>
            <Icon name={copied ? "check" : "copy"} size={24} />
          </button>
        </div>
        <div className={styles.foot}>
          <a className={styles.app} href={mailto}>
            {contact.openApp}
          </a>
          <p className={styles.message} role="status">
            {message}
          </p>
        </div>
        <button type="button" className={`${styles.icon} ${styles.close}`} onClick={() => dialog.current?.close()} aria-label={contact.closeLabel}>
          <Icon name="close" />
        </button>
      </div>
    </dialog>
  );
}
