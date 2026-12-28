import type { Timestamp } from 'firebase/firestore';

export const CONTACT_COLLECTION = 'contactMessages';
export const ADMIN_EMAIL = 'funxyle@gmail.com';

export const CONTACT_STATUS_VALUES = ['new', 'read', 'replied', 'archived'] as const;
export type ContactStatus = (typeof CONTACT_STATUS_VALUES)[number];

/**
 * Constraints synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const CONTACT_CONSTRAINTS = {
  name: { minLength: 2, maxLength: 100 },
  email: {
    minLength: 5,
    maxLength: 160,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  subject: { minLength: 2, maxLength: 150 },
  message: { minLength: 10, maxLength: 3000 },
} as const;

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessageRecord extends ContactFormInput {
  id: string;
  status: ContactStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormInput, string>>;

export function sanitizeContactInput(input: ContactFormInput): ContactFormInput {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
  };
}

export function validateContactForm(input: ContactFormInput): ContactFormErrors {
  const clean = sanitizeContactInput(input);
  const errors: ContactFormErrors = {};

  if (
    clean.name.length < CONTACT_CONSTRAINTS.name.minLength ||
    clean.name.length > CONTACT_CONSTRAINTS.name.maxLength
  ) {
    errors.name = `Name must be between ${CONTACT_CONSTRAINTS.name.minLength} and ${CONTACT_CONSTRAINTS.name.maxLength} characters.`;
  }

  if (
    clean.email.length < CONTACT_CONSTRAINTS.email.minLength ||
    clean.email.length > CONTACT_CONSTRAINTS.email.maxLength ||
    !CONTACT_CONSTRAINTS.email.pattern.test(clean.email)
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  if (
    clean.subject.length < CONTACT_CONSTRAINTS.subject.minLength ||
    clean.subject.length > CONTACT_CONSTRAINTS.subject.maxLength
  ) {
    errors.subject = `Subject must be between ${CONTACT_CONSTRAINTS.subject.minLength} and ${CONTACT_CONSTRAINTS.subject.maxLength} characters.`;
  }

  if (
    clean.message.length < CONTACT_CONSTRAINTS.message.minLength ||
    clean.message.length > CONTACT_CONSTRAINTS.message.maxLength
  ) {
    errors.message = `Message must be between ${CONTACT_CONSTRAINTS.message.minLength} and ${CONTACT_CONSTRAINTS.message.maxLength} characters.`;
  }

  return errors;
}

export function isVerifiedAdminUser(user: {
  email?: string | null;
  emailVerified?: boolean | null;
} | null): boolean {
  return Boolean(user && user.emailVerified === true && user.email === ADMIN_EMAIL);
}
