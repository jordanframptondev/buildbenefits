"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content";
import { mailto } from "@/lib/contact";
import styles from "./ContactDialog.module.css";
import { Icon } from "./Icon";
import { Lens } from "./Lens";

/** The one pop-up that every contact link on the page opens. */
export function ContactDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const press = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element && event.target.closest("[data-opens-contact]"))) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", press, true); // Early, so the header doesn't scroll to the section as well.
    return () => document.removeEventListener("click", press, true);
  }, []);

  return open && <Panel onClose={() => setOpen(false)} />;
}

function Panel({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pressedOutside = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [message, setMessage] = useState("");
  const copied = message === contact.copied;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    heading.current?.focus(); // Otherwise the copy button takes it, and Safari draws a ring around it.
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
      aria-labelledby="contact-title"
      onClose={onClose}
      // Only a press that starts outside closes it, so dragging to select the address does not.
      onPointerDown={(event) => {
        pressedOutside.current = event.target === dialog.current;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === dialog.current) dialog.current?.close();
      }}
    >
      <Lens />
      <span className={styles.haze} />
      <span className={styles.edge} />
      <div className={styles.body}>
        <h2 id="contact-title" ref={heading} tabIndex={-1}>{contact.dialogHeading}</h2>
        <p className={styles.help}>{contact.dialogHelp}</p>
        <div className={styles.label}>
          <p>{contact.copyHeading}</p>
          <p role="status">{message}</p>
        </div>
        <div className={styles.row}>
          <span className={styles.address}>{contact.email}</span>
          <button type="button" className={styles.icon} onClick={copy} aria-label={contact.copyLabel} title={contact.copyLabel}>
            <Icon name={copied ? "check" : "copy"} size={24} />
          </button>
        </div>
        <p className={styles.or}>{contact.or}</p>
        <a className={styles.write} href={mailto}>
          <span>{contact.writeLabel}</span>
          <Icon name="send" size={18} />
        </a>
        <button type="button" className={`${styles.icon} ${styles.close}`} onClick={() => dialog.current?.close()} aria-label={contact.closeLabel}>
          <Icon name="close" />
        </button>
      </div>
    </dialog>
  );
}
