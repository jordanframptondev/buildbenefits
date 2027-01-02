import { contact } from "@/content";

export const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(contact.subject)}`;

/** Spread onto a link to make it open the pop-up. Without scripts the link just follows its own address. */
export const opensContact = { "data-opens-contact": "", "aria-haspopup": "dialog" } as const;
