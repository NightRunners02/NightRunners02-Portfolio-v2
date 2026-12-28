import { useState, type ChangeEvent, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Github,
  Inbox,
  Linkedin,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  db,
  getFirestoreUpgradeUrl,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../firebase';
import {
  CONTACT_COLLECTION,
  CONTACT_CONSTRAINTS,
  sanitizeContactInput,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormInput,
} from '../lib/contactSchema';
import { useSiteContent } from '../contexts/SiteContentContext';

const INITIAL_FORM: ContactFormInput = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function Contact() {
  const { content, openAdmin } = useSiteContent();
  const { contact } = content;

  const [form, setForm] = useState<ContactFormInput>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [quotaUrl, setQuotaUrl] = useState<string | null>(null);

  const handleChange =
    (field: keyof ContactFormInput) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      if (fieldErrors[field]) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
      if (submitError) {
        setSubmitError(null);
        setQuotaUrl(null);
      }
      if (submitted) {
        setSubmitted(false);
      }
    };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = validateContactForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const clean = sanitizeContactInput(form);
    setSubmitting(true);
    setSubmitError(null);
    setQuotaUrl(null);

    try {
      await addDoc(collection(db, CONTACT_COLLECTION), {
        name: clean.name,
        email: clean.email,
        subject: clean.subject,
        message: clean.message,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setForm(INITIAL_FORM);
      setFieldErrors({});
      setSubmitted(true);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setSubmitError(
          'Daily database quota exceeded. Please try again after midnight Pacific or reach out via email/GitHub.',
        );
      } else {
        try {
          handleFirestoreError(error, OperationType.CREATE, CONTACT_COLLECTION);
        } catch {
          setSubmitError(
            'Unable to send your message right now. Please check your details and try again.',
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-6 relative z-10">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            {contact.heading} <span className="text-gradient">{contact.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
            {contact.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-2 space-y-6"
          >
            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Mail size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">Email</h4>
                <a
                  href={contact.emailHref}
                  className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400 break-all"
                >
                  {contact.emailDisplay}
                </a>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Github size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">GitHub</h4>
                <a
                  href={contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400"
                >
                  {contact.githubLabel}
                </a>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Linkedin size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">LinkedIn</h4>
                <a
                  href={contact.linkedinUrl}
                  target={contact.linkedinUrl.startsWith('http') ? '_blank' : undefined}
                  rel={contact.linkedinUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400"
                >
                  {contact.linkedinLabel}
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => openAdmin('inbox')}
                className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer"
              >
                <Inbox size={14} />
                Owner Inbox
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-3 glass-panel p-8 rounded-3xl"
          >
            <form className="space-y-6" onSubmit={(e) => void handleSubmit(e)} noValidate>
              {submitted && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-sm">
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-500" />
                  <div>
                    <p className="font-medium">Message sent!</p>
                    <p className="text-xs opacity-90 mt-0.5">
                      Thanks for reaching out. Your inquiry has been saved and I'll get back to you
                      soon.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-sm">
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-500" />
                  <div className="space-y-1">
                    <p>{submitError}</p>
                    {quotaUrl && (
                      <a
                        href={quotaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-xs font-medium inline-block"
                      >
                        Open Firebase Console
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={form.name}
                    onChange={handleChange('name')}
                    maxLength={CONTACT_CONSTRAINTS.name.maxLength}
                    disabled={submitting}
                    required
                    placeholder="John Doe"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-60"
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.name}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    maxLength={CONTACT_CONSTRAINTS.email.maxLength}
                    disabled={submitting}
                    required
                    placeholder="john@example.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-60"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="subject"
                  className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  value={form.subject}
                  onChange={handleChange('subject')}
                  maxLength={CONTACT_CONSTRAINTS.subject.maxLength}
                  disabled={submitting}
                  required
                  placeholder="Project Inquiry"
                  aria-invalid={Boolean(fieldErrors.subject)}
                  className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-60"
                />
                {fieldErrors.subject && (
                  <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.subject}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="message"
                    className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Message
                  </label>
                  <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                    {form.message.length}/{CONTACT_CONSTRAINTS.message.maxLength}
                  </span>
                </div>
                <textarea
                  id="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange('message')}
                  maxLength={CONTACT_CONSTRAINTS.message.maxLength}
                  disabled={submitting}
                  required
                  placeholder="Hello, I'd like to talk about..."
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors resize-none disabled:opacity-60"
                />
                {fieldErrors.message && (
                  <p className="text-xs text-red-600 dark:text-red-400">{fieldErrors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-medium flex items-center justify-center gap-2 transition-all group cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send
                      size={18}
                      className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                    />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
