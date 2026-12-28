import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquareReply,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Type,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  getFirestoreUpgradeUrl,
  googleProvider,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../firebase';
import {
  CONTACT_COLLECTION,
  CONTACT_STATUS_VALUES,
  type ContactMessageRecord,
  type ContactStatus,
} from '../lib/contactSchema';
import {
  SITE_CONTENT_LIMITS,
  type AchievementIconKey,
  type SiteContentData,
} from '../lib/siteContentSchema';
import {
  RATING_CONSTRAINTS,
  RATINGS_COLLECTION,
  RATINGS_QUERY_LIMIT,
  type SiteRatingRecord,
} from '../lib/ratingsSchema';
import { useSiteContent, type AdminTab } from '../contexts/SiteContentContext';

const TABS: { id: AdminTab; label: string; icon: ReactNode }[] = [
  { id: 'inbox', label: 'Inbox', icon: <Inbox size={16} /> },
  { id: 'ratings', label: 'Ratings', icon: <Star size={16} /> },
  { id: 'hero', label: 'Hero', icon: <Sparkles size={16} /> },
  { id: 'about', label: 'About', icon: <UserIcon size={16} /> },
  { id: 'skills', label: 'Skills', icon: <Wrench size={16} /> },
  { id: 'projects', label: 'Projects', icon: <FolderGit2 size={16} /> },
  { id: 'github', label: 'GitHub', icon: <BarChart3 size={16} /> },
  { id: 'timeline', label: 'Timeline', icon: <Briefcase size={16} /> },
  { id: 'achievements', label: 'Achievements', icon: <Award size={16} /> },
  { id: 'contact', label: 'Contact', icon: <Mail size={16} /> },
  { id: 'brand', label: 'Brand & Footer', icon: <Type size={16} /> },
];

const STATUS_BADGE_STYLES: Record<ContactStatus, string> = {
  new: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
  read: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  replied: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  archived: 'bg-neutral-500/15 text-neutral-700 dark:text-neutral-300 border-neutral-500/30',
};

const inputCls =
  'w-full bg-white dark:bg-neutral-950/70 border border-black/10 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:border-violet-500 transition-colors';

const labelCls = 'block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5';

function formatMessageDate(record: ContactMessageRecord): string {
  if (!record.createdAt || typeof record.createdAt.toDate !== 'function') return 'Just now';
  return record.createdAt.toDate().toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export default function AdminDashboardModal() {
  const {
    content,
    user,
    authReady,
    isAdmin,
    adminOpen,
    adminTab,
    closeAdmin,
    setAdminTab,
    saveContent,
    resetContent,
  } = useSiteContent();

  const [draft, setDraft] = useState<SiteContentData>(() => deepClone(content));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quotaUrl, setQuotaUrl] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Inbox state
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [inboxFilter, setInboxFilter] = useState<'all' | ContactStatus>('all');
  const [busyMessageId, setBusyMessageId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Ratings state
  const [ratings, setRatings] = useState<SiteRatingRecord[]>([]);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [ratingsFilter, setRatingsFilter] = useState<'all' | 'unreplied' | 'replied'>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyRatingId, setBusyRatingId] = useState<string | null>(null);
  const [confirmDeleteRatingId, setConfirmDeleteRatingId] = useState<string | null>(null);

  // Inline add inputs
  const [newRole, setNewRole] = useState('');
  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    if (adminOpen) {
      setDraft(deepClone(content));
      setDirty(false);
      setSaveNotice(null);
      setErrorMessage(null);
      setQuotaUrl(null);
      setConfirmReset(false);
    }
  }, [adminOpen, content]);

  useEffect(() => {
    if (!adminOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdmin();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [adminOpen, closeAdmin]);

  const loadMessages = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingMessages(true);
    setErrorMessage(null);
    setQuotaUrl(null);
    try {
      const q = query(
        collection(db, CONTACT_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(50),
      );
      const snapshot = await getDocs(q);
      setMessages(
        snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            email: String(data.email ?? ''),
            subject: String(data.subject ?? ''),
            message: String(data.message ?? ''),
            status: (CONTACT_STATUS_VALUES.includes(data.status)
              ? data.status
              : 'new') as ContactStatus,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        }),
      );
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage(
          'Daily Firestore free-tier quota exceeded. It resets at midnight Pacific.',
        );
      } else {
        try {
          handleFirestoreError(error, OperationType.LIST, CONTACT_COLLECTION);
        } catch {
          setErrorMessage('Could not load contact messages. Verify permissions and try again.');
        }
      }
    } finally {
      setLoadingMessages(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (adminOpen && authReady && isAdmin && adminTab === 'inbox') {
      void loadMessages();
    }
  }, [adminOpen, authReady, isAdmin, adminTab, loadMessages]);

  const updateDraft = (updater: (prev: SiteContentData) => SiteContentData) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setSaveNotice(null);
    setErrorMessage(null);
    setQuotaUrl(null);
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        setErrorMessage(
          `Domain "${host}" is not authorized for Firebase Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.`,
        );
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage(
          'Browser blocked the sign-in popup. Allow popups for this site and try again.',
        );
      } else if (code === 'auth/operation-not-allowed') {
        setErrorMessage(
          'Google Sign-In is disabled. Enable it in Firebase Console → Authentication → Sign-in method.',
        );
      } else if (code === 'auth/network-request-failed') {
        setErrorMessage(
          'Network error during Google Sign-In. Check your connection and try again.',
        );
      } else {
        setErrorMessage(
          `Google sign-in failed${code ? ` (${code})` : ''}. Please try again.`,
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setMessages([]);
    setConfirmDeleteId(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMessage(null);
    setSaveNotice(null);
    setQuotaUrl(null);
    try {
      await saveContent(draft);
      setDirty(false);
      setSaveNotice('Changes published to Firebase Firestore.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage(
          'Daily Firestore free-tier quota exceeded. It resets at midnight Pacific.',
        );
      } else {
        setErrorMessage(
          error instanceof Error ? error.message : 'Failed to save changes to Firestore.',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setErrorMessage(null);
    setSaveNotice(null);
    setQuotaUrl(null);
    try {
      await resetContent();
      setConfirmReset(false);
      setDirty(false);
      setSaveNotice('Portfolio content reset to default.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        setErrorMessage('Could not reset content. Please try again.');
      }
    } finally {
      setResetting(false);
    }
  };

  const handleMessageStatus = async (id: string, nextStatus: ContactStatus) => {
    setBusyMessageId(id);
    setErrorMessage(null);
    setQuotaUrl(null);
    try {
      await updateDoc(doc(db, CONTACT_COLLECTION, id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m)),
      );
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        try {
          handleFirestoreError(error, OperationType.UPDATE, `${CONTACT_COLLECTION}/${id}`);
        } catch {
          setErrorMessage('Failed to update message status.');
        }
      }
    } finally {
      setBusyMessageId(null);
    }
  };

  const handleMessageDelete = async (id: string) => {
    setBusyMessageId(id);
    setErrorMessage(null);
    setQuotaUrl(null);
    try {
      await deleteDoc(doc(db, CONTACT_COLLECTION, id));
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        try {
          handleFirestoreError(error, OperationType.DELETE, `${CONTACT_COLLECTION}/${id}`);
        } catch {
          setErrorMessage('Failed to delete message.');
        }
      }
    } finally {
      setBusyMessageId(null);
    }
  };

  const loadRatings = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingRatings(true);
    setErrorMessage(null);
    setQuotaUrl(null);
    try {
      const q = query(
        collection(db, RATINGS_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(RATINGS_QUERY_LIMIT),
      );
      const snapshot = await getDocs(q);
      const items: SiteRatingRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? 'Anonymous'),
          rating: Number(data.rating ?? 5),
          comment: String(data.comment ?? ''),
          adminReply: String(data.adminReply ?? ''),
          adminReplyAt: data.adminReplyAt ?? null,
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      setRatings(items);
      const drafts: Record<string, string> = {};
      items.forEach((item) => {
        drafts[item.id] = item.adminReply;
      });
      setReplyDrafts(drafts);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        try {
          handleFirestoreError(error, OperationType.LIST, RATINGS_COLLECTION);
        } catch {
          setErrorMessage('Could not load ratings. Verify permissions and try again.');
        }
      }
    } finally {
      setLoadingRatings(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (adminOpen && authReady && isAdmin && adminTab === 'ratings') {
      void loadRatings();
    }
  }, [adminOpen, authReady, isAdmin, adminTab, loadRatings]);

  const handleSaveReply = async (id: string) => {
    const trimmed = (replyDrafts[id] ?? '').trim();
    if (trimmed.length > RATING_CONSTRAINTS.adminReply.maxLength) {
      setErrorMessage(`Reply cannot exceed ${RATING_CONSTRAINTS.adminReply.maxLength} characters.`);
      return;
    }
    setBusyRatingId(id);
    setErrorMessage(null);
    setSaveNotice(null);
    setQuotaUrl(null);
    try {
      await updateDoc(doc(db, RATINGS_COLLECTION, id), {
        adminReply: trimmed,
        adminReplyAt: trimmed.length > 0 ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });
      setRatings((prev) =>
        prev.map((r) => (r.id === id ? { ...r, adminReply: trimmed } : r)),
      );
      setSaveNotice(trimmed.length > 0 ? 'Admin reply published.' : 'Admin reply cleared.');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        try {
          handleFirestoreError(error, OperationType.UPDATE, `${RATINGS_COLLECTION}/${id}`);
        } catch {
          setErrorMessage('Failed to save reply.');
        }
      }
    } finally {
      setBusyRatingId(null);
    }
  };

  const handleRatingDelete = async (id: string) => {
    setBusyRatingId(id);
    setErrorMessage(null);
    setQuotaUrl(null);
    try {
      await deleteDoc(doc(db, RATINGS_COLLECTION, id));
      setRatings((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteRatingId(null);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setErrorMessage('Daily Firestore free-tier quota exceeded.');
      } else {
        try {
          handleFirestoreError(error, OperationType.DELETE, `${RATINGS_COLLECTION}/${id}`);
        } catch {
          setErrorMessage('Failed to delete rating.');
        }
      }
    } finally {
      setBusyRatingId(null);
    }
  };

  const filteredMessages =
    inboxFilter === 'all' ? messages : messages.filter((m) => m.status === inboxFilter);
  const filteredRatings =
    ratingsFilter === 'all'
      ? ratings
      : ratingsFilter === 'replied'
        ? ratings.filter((r) => r.adminReply.length > 0)
        : ratings.filter((r) => r.adminReply.length === 0);
  const newCount = messages.filter((m) => m.status === 'new').length;
  const unrepliedCount = ratings.filter((r) => r.adminReply.length === 0).length;
  const isContentTab = adminTab !== 'inbox' && adminTab !== 'ratings';

  return (
    <AnimatePresence>
      {adminOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm"
          onClick={closeAdmin}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-black/10 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <LayoutDashboard size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white leading-tight">
                    Admin Dashboard
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Manage portfolio content &amp; contact inbox via Firebase
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    disabled={authBusy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span className="hidden sm:inline">Sign out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeAdmin}
                  className="p-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close admin dashboard"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            {!authReady ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-neutral-500">
                <Loader2 size={24} className="animate-spin text-violet-500" />
                <p className="text-sm">Checking authentication...</p>
              </div>
            ) : !user ? (
              <div className="py-16 px-6 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <LayoutDashboard size={30} />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-lg font-semibold text-neutral-900 dark:text-white">
                    Admin Sign In
                  </h4>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
                    Sign in with the verified portfolio owner Google account to edit site sections
                    and manage incoming contact messages.
                  </p>
                </div>
                {errorMessage && (
                  <p className="text-xs text-red-600 dark:text-red-400 max-w-sm mx-auto">
                    {errorMessage}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {authBusy && <Loader2 size={16} className="animate-spin" />}
                  Continue with Google
                </button>
              </div>
            ) : !isAdmin ? (
              <div className="py-16 px-6 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <ShieldAlert size={28} />
                </div>
                <h4 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Access restricted
                </h4>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
                  Signed in as <span className="font-mono">{user.email}</span>. Only the verified
                  admin account can access this dashboard.
                </p>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row flex-1 min-h-0">
                {/* Sidebar / Top tabs */}
                <aside className="md:w-52 shrink-0 border-b md:border-b-0 md:border-r border-black/10 dark:border-white/10 p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto bg-neutral-50/70 dark:bg-neutral-950/40">
                  {TABS.map((tab) => {
                    const active = adminTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setAdminTab(tab.id);
                          setSaveNotice(null);
                          setErrorMessage(null);
                        }}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        {tab.icon}
                        <span className="flex-1 text-left">{tab.label}</span>
                        {tab.id === 'inbox' && newCount > 0 && (
                          <span
                            className={`px-1.5 py-0.5 text-[10px] rounded-full font-mono ${
                              active ? 'bg-white/20 text-white' : 'bg-violet-500/20 text-violet-600 dark:text-violet-300'
                            }`}
                          >
                            {newCount}
                          </span>
                        )}
                        {tab.id === 'ratings' && unrepliedCount > 0 && (
                          <span
                            className={`px-1.5 py-0.5 text-[10px] rounded-full font-mono ${
                              active ? 'bg-white/20 text-white' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {unrepliedCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </aside>

                {/* Tab Content */}
                <div className="flex-1 flex flex-col min-h-0">
                  <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                    {errorMessage && (
                      <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-700 dark:text-red-300 space-y-1">
                        <p>{errorMessage}</p>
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
                    )}

                    {saveNotice && (
                      <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={16} />
                        {saveNotice}
                      </div>
                    )}

                    {/* INBOX TAB */}
                    {adminTab === 'inbox' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {(['all', ...CONTACT_STATUS_VALUES] as const).map((statusOption) => {
                              const active = inboxFilter === statusOption;
                              const count =
                                statusOption === 'all'
                                  ? messages.length
                                  : messages.filter((m) => m.status === statusOption).length;
                              return (
                                <button
                                  key={statusOption}
                                  type="button"
                                  onClick={() => setInboxFilter(statusOption)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-violet-600 text-white border-violet-600'
                                      : 'border-black/10 dark:border-white/10 text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5'
                                  }`}
                                >
                                  {statusOption} ({count})
                                </button>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() => void loadMessages()}
                            disabled={loadingMessages}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-black/10 dark:border-white/10 text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                          >
                            <RefreshCw size={13} className={loadingMessages ? 'animate-spin' : ''} />
                            Refresh
                          </button>
                        </div>

                        {loadingMessages ? (
                          <div className="py-12 flex flex-col items-center justify-center gap-2 text-neutral-500">
                            <Loader2 size={22} className="animate-spin text-violet-500" />
                            <p className="text-sm">Loading messages...</p>
                          </div>
                        ) : filteredMessages.length === 0 ? (
                          <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
                            No messages in this filter.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredMessages.map((msg) => {
                              const isBusy = busyMessageId === msg.id;
                              return (
                                <div
                                  key={msg.id}
                                  className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-black/10 dark:border-white/10 space-y-2.5"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <h4 className="font-semibold text-neutral-900 dark:text-white text-sm">
                                          {msg.subject}
                                        </h4>
                                        <span
                                          className={`px-2 py-0.5 text-[11px] font-medium capitalize rounded-full border ${STATUS_BADGE_STYLES[msg.status]}`}
                                        >
                                          {msg.status}
                                        </span>
                                      </div>
                                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                                        {msg.name} &middot;{' '}
                                        <a
                                          href={`mailto:${msg.email}`}
                                          className="font-mono hover:text-violet-600 dark:hover:text-violet-400 underline"
                                        >
                                          {msg.email}
                                        </a>
                                      </p>
                                    </div>
                                    <span className="text-[11px] text-neutral-500">
                                      {formatMessageDate(msg)}
                                    </span>
                                  </div>
                                  <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap break-words">
                                    {msg.message}
                                  </p>
                                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                                    <div className="flex items-center gap-2">
                                      <select
                                        value={msg.status}
                                        disabled={isBusy}
                                        onChange={(e) =>
                                          void handleMessageStatus(
                                            msg.id,
                                            e.target.value as ContactStatus,
                                          )
                                        }
                                        className="text-xs rounded-lg px-2.5 py-1 bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 text-neutral-800 dark:text-neutral-200"
                                      >
                                        {CONTACT_STATUS_VALUES.map((s) => (
                                          <option key={s} value={s}>
                                            {s}
                                          </option>
                                        ))}
                                      </select>
                                      {isBusy && <Loader2 size={14} className="animate-spin text-violet-500" />}
                                    </div>
                                    {confirmDeleteId === msg.id ? (
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs text-red-600 dark:text-red-400">Delete?</span>
                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() => void handleMessageDelete(msg.id)}
                                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteId(null)}
                                          className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-medium cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(msg.id)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-neutral-500 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                                      >
                                        <Trash2 size={13} />
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* RATINGS & REPLIES TAB */}
                    {adminTab === 'ratings' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {([
                              { id: 'all', label: `All (${ratings.length})` },
                              { id: 'unreplied', label: `Unreplied (${unrepliedCount})` },
                              { id: 'replied', label: `Replied (${ratings.length - unrepliedCount})` },
                            ] as const).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setRatingsFilter(opt.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                                  ratingsFilter === opt.id
                                    ? 'bg-violet-600 text-white border-violet-600'
                                    : 'border-black/10 dark:border-white/10 text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => void loadRatings()}
                            disabled={loadingRatings}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-black/10 dark:border-white/10 text-neutral-700 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                          >
                            <RefreshCw size={13} className={loadingRatings ? 'animate-spin' : ''} />
                            Refresh
                          </button>
                        </div>

                        {loadingRatings ? (
                          <div className="py-12 flex flex-col items-center justify-center gap-2 text-neutral-500">
                            <Loader2 size={22} className="animate-spin text-violet-500" />
                            <p className="text-sm">Loading ratings...</p>
                          </div>
                        ) : filteredRatings.length === 0 ? (
                          <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
                            No ratings in this filter yet.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredRatings.map((item) => {
                              const isBusy = busyRatingId === item.id;
                              const draftText = replyDrafts[item.id] ?? '';
                              const changed = draftText.trim() !== item.adminReply.trim();
                              return (
                                <div
                                  key={item.id}
                                  className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-black/10 dark:border-white/10 space-y-3"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <h4 className="font-semibold text-sm text-neutral-900 dark:text-white">
                                        {item.name}
                                      </h4>
                                      <div className="flex items-center gap-1 mt-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <Star
                                            key={star}
                                            size={13}
                                            className={
                                              star <= item.rating
                                                ? 'fill-amber-400 text-amber-400'
                                                : 'text-neutral-300 dark:text-neutral-700'
                                            }
                                          />
                                        ))}
                                        <span className="text-[11px] font-mono text-neutral-500 ml-1">
                                          {item.rating}.0
                                        </span>
                                      </div>
                                    </div>
                                    <span className="text-[11px] text-neutral-500">
                                      {item.createdAt && typeof item.createdAt.toDate === 'function'
                                        ? item.createdAt.toDate().toLocaleString(undefined, {
                                            dateStyle: 'medium',
                                            timeStyle: 'short',
                                          })
                                        : 'Just now'}
                                    </span>
                                  </div>

                                  {item.comment && (
                                    <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap break-words">
                                      {item.comment}
                                    </p>
                                  )}

                                  <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/5">
                                    <label className="text-xs font-medium text-violet-600 dark:text-violet-400 inline-flex items-center gap-1.5">
                                      <MessageSquareReply size={13} />
                                      Admin Reply
                                    </label>
                                    <textarea
                                      rows={2}
                                      className={inputCls}
                                      maxLength={RATING_CONSTRAINTS.adminReply.maxLength}
                                      value={draftText}
                                      disabled={isBusy}
                                      placeholder="Write a public reply to this visitor's review..."
                                      onChange={(e) =>
                                        setReplyDrafts((prev) => ({
                                          ...prev,
                                          [item.id]: e.target.value,
                                        }))
                                      }
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          disabled={isBusy || !changed}
                                          onClick={() => void handleSaveReply(item.id)}
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
                                        >
                                          {isBusy ? (
                                            <Loader2 size={13} className="animate-spin" />
                                          ) : (
                                            <Save size={13} />
                                          )}
                                          {draftText.trim().length > 0 ? 'Save Reply' : 'Clear Reply'}
                                        </button>
                                      </div>

                                      {confirmDeleteRatingId === item.id ? (
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs text-red-600 dark:text-red-400">
                                            Delete?
                                          </span>
                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => void handleRatingDelete(item.id)}
                                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer"
                                          >
                                            Confirm
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteRatingId(null)}
                                            className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-medium cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteRatingId(item.id)}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-neutral-500 hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                                        >
                                          <Trash2 size={13} />
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* HERO TAB */}
                    {adminTab === 'hero' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Status Badge Text</label>
                            <input
                              className={inputCls}
                              maxLength={100}
                              value={draft.hero.badge}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, badge: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Greeting</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.hero.greeting}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, greeting: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Main Name / Title</label>
                            <input
                              className={inputCls}
                              maxLength={80}
                              value={draft.hero.name}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, name: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Background Image / GIF URL (https://)</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.hero.backgroundUrl}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, backgroundUrl: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>
                            Rotating Roles ({draft.hero.roles.length}/{SITE_CONTENT_LIMITS.roles})
                          </label>
                          <div className="space-y-2 mb-2">
                            {draft.hero.roles.map((role, i) => (
                              <div key={i} className="flex gap-2">
                                <input
                                  className={inputCls}
                                  maxLength={80}
                                  value={role}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const roles = [...p.hero.roles];
                                      roles[i] = e.target.value;
                                      return { ...p, hero: { ...p.hero, roles } };
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  disabled={draft.hero.roles.length <= 1}
                                  onClick={() =>
                                    updateDraft((p) => ({
                                      ...p,
                                      hero: {
                                        ...p.hero,
                                        roles: p.hero.roles.filter((_, idx) => idx !== i),
                                      },
                                    }))
                                  }
                                  className="px-3 rounded-xl border border-black/10 dark:border-white/10 text-neutral-500 hover:text-red-500 disabled:opacity-40 cursor-pointer"
                                  aria-label="Remove role"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                          {draft.hero.roles.length < SITE_CONTENT_LIMITS.roles && (
                            <div className="flex gap-2">
                              <input
                                className={inputCls}
                                placeholder="Add new role..."
                                maxLength={80}
                                value={newRole}
                                onChange={(e) => setNewRole(e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!newRole.trim()) return;
                                  updateDraft((p) => ({
                                    ...p,
                                    hero: { ...p.hero, roles: [...p.hero.roles, newRole.trim()] },
                                  }));
                                  setNewRole('');
                                }}
                                className="inline-flex items-center gap-1 px-4 rounded-xl bg-violet-600 text-white text-xs font-medium shrink-0 cursor-pointer"
                              >
                                <Plus size={14} /> Add
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Primary CTA Label</label>
                            <input
                              className={inputCls}
                              maxLength={50}
                              value={draft.hero.primaryCtaLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, primaryCtaLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Primary CTA Link</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.hero.primaryCtaHref}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, primaryCtaHref: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>GitHub Button Label</label>
                            <input
                              className={inputCls}
                              maxLength={50}
                              value={draft.hero.githubLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, githubLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>GitHub Button URL</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.hero.githubUrl}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, githubUrl: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Contact Button Label</label>
                            <input
                              className={inputCls}
                              maxLength={50}
                              value={draft.hero.contactLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  hero: { ...p.hero, contactLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ABOUT TAB */}
                    {adminTab === 'about' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.about.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  about: { ...p.about, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent (Gradient)</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.about.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  about: { ...p.about, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Biography</label>
                          <textarea
                            rows={4}
                            className={`${inputCls} resize-y`}
                            maxLength={1500}
                            value={draft.about.bio}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                about: { ...p.about, bio: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Profile Image / GIF URL (https://)</label>
                          <input
                            className={inputCls}
                            maxLength={500}
                            value={draft.about.imageUrl}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                about: { ...p.about, imageUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>Education Title</label>
                            <input
                              className={inputCls}
                              maxLength={80}
                              value={draft.about.educationTitle}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  about: { ...p.about, educationTitle: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Education Value</label>
                            <input
                              className={inputCls}
                              maxLength={160}
                              value={draft.about.educationValue}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  about: { ...p.about, educationValue: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Focus Section Heading</label>
                            <input
                              className={inputCls}
                              maxLength={80}
                              value={draft.about.focusHeading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  about: { ...p.about, focusHeading: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>
                            Areas of Focus ({draft.about.interests.length}/{SITE_CONTENT_LIMITS.interests})
                          </label>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {draft.about.interests.map((item, i) => (
                              <span
                                key={`${item}-${i}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs"
                              >
                                {item}
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((p) => ({
                                      ...p,
                                      about: {
                                        ...p.about,
                                        interests: p.about.interests.filter((_, idx) => idx !== i),
                                      },
                                    }))
                                  }
                                  className="hover:text-red-500 cursor-pointer"
                                  aria-label={`Remove ${item}`}
                                >
                                  <X size={12} />
                                </button>
                              </span>
                            ))}
                          </div>
                          {draft.about.interests.length < SITE_CONTENT_LIMITS.interests && (
                            <div className="flex gap-2">
                              <input
                                className={inputCls}
                                placeholder="Add focus area..."
                                maxLength={60}
                                value={newInterest}
                                onChange={(e) => setNewInterest(e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!newInterest.trim()) return;
                                  updateDraft((p) => ({
                                    ...p,
                                    about: {
                                      ...p.about,
                                      interests: [...p.about.interests, newInterest.trim()],
                                    },
                                  }));
                                  setNewInterest('');
                                }}
                                className="inline-flex items-center gap-1 px-4 rounded-xl bg-violet-600 text-white text-xs font-medium shrink-0 cursor-pointer"
                              >
                                <Plus size={14} /> Add
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* SKILLS TAB */}
                    {adminTab === 'skills' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.skills.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  skills: { ...p.skills, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.skills.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  skills: { ...p.skills, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            maxLength={300}
                            value={draft.skills.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                skills: { ...p.skills, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-4">
                          {draft.skills.groups.map((group, gIdx) => (
                            <div
                              key={gIdx}
                              className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-black/10 dark:border-white/10 space-y-3"
                            >
                              <div className="flex gap-2">
                                <input
                                  className={inputCls}
                                  placeholder="Category name"
                                  maxLength={60}
                                  value={group.category}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const groups = [...p.skills.groups];
                                      groups[gIdx] = { ...groups[gIdx], category: e.target.value };
                                      return { ...p, skills: { ...p.skills, groups } };
                                    })
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((p) => ({
                                      ...p,
                                      skills: {
                                        ...p.skills,
                                        groups: p.skills.groups.filter((_, i) => i !== gIdx),
                                      },
                                    }))
                                  }
                                  className="px-3 rounded-xl border border-black/10 dark:border-white/10 text-neutral-500 hover:text-red-500 cursor-pointer"
                                  aria-label="Remove category"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                              <div className="space-y-2">
                                {group.items.map((item, iIdx) => (
                                  <div key={iIdx} className="flex items-center gap-2">
                                    <input
                                      className={inputCls}
                                      placeholder="Skill name"
                                      maxLength={50}
                                      value={item.name}
                                      onChange={(e) =>
                                        updateDraft((p) => {
                                          const groups = [...p.skills.groups];
                                          const items = [...groups[gIdx].items];
                                          items[iIdx] = { ...items[iIdx], name: e.target.value };
                                          groups[gIdx] = { ...groups[gIdx], items };
                                          return { ...p, skills: { ...p.skills, groups } };
                                        })
                                      }
                                    />
                                    <input
                                      type="number"
                                      min={0}
                                      max={100}
                                      className="w-20 bg-white dark:bg-neutral-950/70 border border-black/10 dark:border-white/10 rounded-xl px-2.5 py-2.5 text-sm font-mono text-center text-neutral-900 dark:text-white"
                                      value={item.level}
                                      onChange={(e) =>
                                        updateDraft((p) => {
                                          const groups = [...p.skills.groups];
                                          const items = [...groups[gIdx].items];
                                          items[iIdx] = {
                                            ...items[iIdx],
                                            level: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                                          };
                                          groups[gIdx] = { ...groups[gIdx], items };
                                          return { ...p, skills: { ...p.skills, groups } };
                                        })
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((p) => {
                                          const groups = [...p.skills.groups];
                                          groups[gIdx] = {
                                            ...groups[gIdx],
                                            items: groups[gIdx].items.filter((_, i) => i !== iIdx),
                                          };
                                          return { ...p, skills: { ...p.skills, groups } };
                                        })
                                      }
                                      className="p-2 text-neutral-400 hover:text-red-500 cursor-pointer"
                                      aria-label="Remove skill"
                                    >
                                      <X size={15} />
                                    </button>
                                  </div>
                                ))}
                                {group.items.length < SITE_CONTENT_LIMITS.skillsPerGroup && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateDraft((p) => {
                                        const groups = [...p.skills.groups];
                                        groups[gIdx] = {
                                          ...groups[gIdx],
                                          items: [...groups[gIdx].items, { name: 'New Skill', level: 85 }],
                                        };
                                        return { ...p, skills: { ...p.skills, groups } };
                                      })
                                    }
                                    className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                                  >
                                    <Plus size={13} /> Add Skill
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        {draft.skills.groups.length < SITE_CONTENT_LIMITS.skillGroups && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                skills: {
                                  ...p.skills,
                                  groups: [
                                    ...p.skills.groups,
                                    { category: 'New Category', items: [{ name: 'Skill', level: 80 }] },
                                  ],
                                },
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-dashed border-violet-500/50 text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 cursor-pointer"
                          >
                            <Plus size={14} /> Add Skill Category
                          </button>
                        )}
                      </div>
                    )}

                    {/* PROJECTS TAB */}
                    {adminTab === 'projects' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.projects.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  projects: { ...p.projects, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.projects.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  projects: { ...p.projects, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            maxLength={300}
                            value={draft.projects.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                projects: { ...p.projects, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>GitHub Username Source</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.projects.githubUsername}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  projects: { ...p.projects, githubUsername: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>View All Button Label</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.projects.viewAllLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  projects: { ...p.projects, viewAllLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* GITHUB ANALYTICS TAB */}
                    {adminTab === 'github' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.github.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  github: { ...p.github, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.github.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  github: { ...p.github, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            maxLength={300}
                            value={draft.github.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                github: { ...p.github, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>GitHub Username</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.github.githubUsername}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  github: { ...p.github, githubUsername: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Contribution Status Label</label>
                            <input
                              className={inputCls}
                              maxLength={40}
                              value={draft.github.statusText}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  github: { ...p.github, statusText: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* TIMELINE TAB */}
                    {adminTab === 'timeline' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.timeline.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  timeline: { ...p.timeline, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.timeline.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  timeline: { ...p.timeline, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            maxLength={300}
                            value={draft.timeline.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                timeline: { ...p.timeline, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-3">
                          {draft.timeline.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-black/10 dark:border-white/10 space-y-3"
                            >
                              <div className="flex justify-between items-center gap-2">
                                <span className="text-xs font-mono text-neutral-500">
                                  Milestone #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((p) => ({
                                      ...p,
                                      timeline: {
                                        ...p.timeline,
                                        items: p.timeline.items.filter((_, i) => i !== idx),
                                      },
                                    }))
                                  }
                                  className="text-neutral-400 hover:text-red-500 cursor-pointer"
                                  aria-label="Remove milestone"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                              <div className="grid sm:grid-cols-3 gap-3">
                                <input
                                  className={inputCls}
                                  placeholder="Title"
                                  maxLength={100}
                                  value={item.title}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.timeline.items];
                                      items[idx] = { ...items[idx], title: e.target.value };
                                      return { ...p, timeline: { ...p.timeline, items } };
                                    })
                                  }
                                />
                                <input
                                  className={inputCls}
                                  placeholder="Date range"
                                  maxLength={60}
                                  value={item.date}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.timeline.items];
                                      items[idx] = { ...items[idx], date: e.target.value };
                                      return { ...p, timeline: { ...p.timeline, items } };
                                    })
                                  }
                                />
                                <input
                                  className={inputCls}
                                  placeholder="Category"
                                  maxLength={40}
                                  value={item.category}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.timeline.items];
                                      items[idx] = { ...items[idx], category: e.target.value };
                                      return { ...p, timeline: { ...p.timeline, items } };
                                    })
                                  }
                                />
                              </div>
                              <textarea
                                rows={2}
                                className={inputCls}
                                placeholder="Description"
                                maxLength={500}
                                value={item.description}
                                onChange={(e) =>
                                  updateDraft((p) => {
                                    const items = [...p.timeline.items];
                                    items[idx] = { ...items[idx], description: e.target.value };
                                    return { ...p, timeline: { ...p.timeline, items } };
                                  })
                                }
                              />
                            </div>
                          ))}
                        </div>
                        {draft.timeline.items.length < SITE_CONTENT_LIMITS.timelineItems && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                timeline: {
                                  ...p.timeline,
                                  items: [
                                    {
                                      title: 'New Milestone',
                                      date: '2026',
                                      category: 'Development',
                                      description: 'Describe your achievement or role.',
                                    },
                                    ...p.timeline.items,
                                  ],
                                },
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-dashed border-violet-500/50 text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 cursor-pointer"
                          >
                            <Plus size={14} /> Add Milestone
                          </button>
                        )}
                      </div>
                    )}

                    {/* ACHIEVEMENTS TAB */}
                    {adminTab === 'achievements' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.achievements.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  achievements: { ...p.achievements, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.achievements.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  achievements: {
                                    ...p.achievements,
                                    headingAccent: e.target.value,
                                  },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            maxLength={300}
                            value={draft.achievements.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                achievements: { ...p.achievements, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {draft.achievements.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/60 border border-black/10 dark:border-white/10 space-y-2.5"
                            >
                              <div className="flex justify-between items-center">
                                <select
                                  value={item.icon}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.achievements.items];
                                      items[idx] = {
                                        ...items[idx],
                                        icon: e.target.value as AchievementIconKey,
                                      };
                                      return { ...p, achievements: { ...p.achievements, items } };
                                    })
                                  }
                                  className="text-xs rounded-lg px-2 py-1 bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10"
                                >
                                  <option value="target">Target</option>
                                  <option value="zap">Zap</option>
                                  <option value="award">Award</option>
                                  <option value="trophy">Trophy</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraft((p) => ({
                                      ...p,
                                      achievements: {
                                        ...p.achievements,
                                        items: p.achievements.items.filter((_, i) => i !== idx),
                                      },
                                    }))
                                  }
                                  className="text-neutral-400 hover:text-red-500 cursor-pointer"
                                  aria-label="Remove achievement"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                              <div className="flex gap-2">
                                <input
                                  className="w-24 bg-white dark:bg-neutral-950/70 border border-black/10 dark:border-white/10 rounded-xl px-3 py-2 text-sm font-bold text-neutral-900 dark:text-white"
                                  placeholder="20+"
                                  maxLength={30}
                                  value={item.value}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.achievements.items];
                                      items[idx] = { ...items[idx], value: e.target.value };
                                      return { ...p, achievements: { ...p.achievements, items } };
                                    })
                                  }
                                />
                                <input
                                  className={inputCls}
                                  placeholder="Title"
                                  maxLength={80}
                                  value={item.title}
                                  onChange={(e) =>
                                    updateDraft((p) => {
                                      const items = [...p.achievements.items];
                                      items[idx] = { ...items[idx], title: e.target.value };
                                      return { ...p, achievements: { ...p.achievements, items } };
                                    })
                                  }
                                />
                              </div>
                              <textarea
                                rows={2}
                                className={inputCls}
                                placeholder="Description"
                                maxLength={300}
                                value={item.description}
                                onChange={(e) =>
                                  updateDraft((p) => {
                                    const items = [...p.achievements.items];
                                    items[idx] = { ...items[idx], description: e.target.value };
                                    return { ...p, achievements: { ...p.achievements, items } };
                                  })
                                }
                              />
                            </div>
                          ))}
                        </div>
                        {draft.achievements.items.length < SITE_CONTENT_LIMITS.achievements && (
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                achievements: {
                                  ...p.achievements,
                                  items: [
                                    ...p.achievements.items,
                                    {
                                      value: '10+',
                                      title: 'New Achievement',
                                      description: 'Short description.',
                                      icon: 'trophy',
                                    },
                                  ],
                                },
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-dashed border-violet-500/50 text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-500/10 cursor-pointer"
                          >
                            <Plus size={14} /> Add Achievement
                          </button>
                        )}
                      </div>
                    )}

                    {/* CONTACT TAB */}
                    {adminTab === 'contact' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Heading</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.contact.heading}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, heading: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Heading Accent</label>
                            <input
                              className={inputCls}
                              maxLength={60}
                              value={draft.contact.headingAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, headingAccent: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Subtitle</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            maxLength={400}
                            value={draft.contact.subtitle}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                contact: { ...p.contact, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Email Display Text</label>
                            <input
                              className={inputCls}
                              maxLength={160}
                              value={draft.contact.emailDisplay}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, emailDisplay: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Email Link (mailto:...)</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.contact.emailHref}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, emailHref: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>GitHub Label</label>
                            <input
                              className={inputCls}
                              maxLength={100}
                              value={draft.contact.githubLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, githubLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>GitHub URL</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.contact.githubUrl}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, githubUrl: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>LinkedIn Label</label>
                            <input
                              className={inputCls}
                              maxLength={100}
                              value={draft.contact.linkedinLabel}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, linkedinLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>LinkedIn URL</label>
                            <input
                              className={inputCls}
                              maxLength={500}
                              value={draft.contact.linkedinUrl}
                              onChange={(e) =>
                                updateDraft((p) => ({
                                  ...p,
                                  contact: { ...p.contact, linkedinUrl: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BRAND & FOOTER TAB */}
                    {adminTab === 'brand' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Navbar Brand Prefix</label>
                            <input
                              className={inputCls}
                              maxLength={16}
                              value={draft.brandPrefix}
                              onChange={(e) =>
                                updateDraft((p) => ({ ...p, brandPrefix: e.target.value }))
                              }
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Navbar Brand Accent</label>
                            <input
                              className={inputCls}
                              maxLength={16}
                              value={draft.brandAccent}
                              onChange={(e) =>
                                updateDraft((p) => ({ ...p, brandAccent: e.target.value }))
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Footer Copyright Text</label>
                          <input
                            className={inputCls}
                            maxLength={200}
                            value={draft.footer.copyrightText}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                footer: { copyrightText: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action bar for CMS editing tabs */}
                  {isContentTab && (
                    <div className="px-5 sm:px-6 py-3.5 border-t border-black/10 dark:border-white/10 bg-neutral-50/80 dark:bg-neutral-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
                      <div>
                        {confirmReset ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-red-600 dark:text-red-400">
                              Reset all sections to default?
                            </span>
                            <button
                              type="button"
                              disabled={resetting}
                              onClick={() => void handleReset()}
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                            >
                              {resetting ? 'Resetting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmReset(false)}
                              className="px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmReset(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <RotateCcw size={13} />
                            Reset to Default
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        {dirty && (
                          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                            Unsaved changes
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={saving || !dirty}
                          onClick={() => void handleSave()}
                          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                        >
                          {saving ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Save size={15} />
                          )}
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
