import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquareReply,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  db,
  getFirestoreUpgradeUrl,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from '../firebase';
import {
  computeRatingStats,
  RATING_CONSTRAINTS,
  RATING_LABELS,
  RATINGS_COLLECTION,
  RATINGS_QUERY_LIMIT,
  sanitizeRatingInput,
  validateRatingInput,
  type RatingFormErrors,
  type SiteRatingRecord,
} from '../lib/ratingsSchema';
import { useSiteContent } from '../contexts/SiteContentContext';

function formatTimestamp(ts: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return ts.toDate().toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function StarDisplay({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(value)
              ? 'fill-amber-400 text-amber-400'
              : 'text-neutral-300 dark:text-neutral-700'
          }
        />
      ))}
    </div>
  );
}

export default function Ratings() {
  const { isAdmin, openAdmin } = useSiteContent();

  const [ratings, setRatings] = useState<SiteRatingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quotaUrl, setQuotaUrl] = useState<string | null>(null);

  // Submission state
  const [name, setName] = useState('');
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RatingFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadRatings = useCallback(async (isManualRefresh = false) => {
    isManualRefresh ? setRefreshing(true) : setLoading(true);
    setLoadError(null);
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
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setLoadError('Daily Firestore quota exceeded. Please try again after midnight Pacific.');
      } else {
        try {
          handleFirestoreError(error, OperationType.LIST, RATINGS_COLLECTION);
        } catch {
          setLoadError('Unable to load ratings from Firebase right now.');
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadRatings(false);
  }, [loadRatings]);

  const stats = useMemo(() => computeRatingStats(ratings), [ratings]);
  const activeStars = hoveredRating || selectedRating;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors = validateRatingInput({ name, rating: selectedRating, comment });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const clean = sanitizeRatingInput({ name, rating: selectedRating, comment });
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);
    setQuotaUrl(null);

    try {
      const docRef = await addDoc(collection(db, RATINGS_COLLECTION), {
        name: clean.name,
        rating: clean.rating,
        comment: clean.comment,
        adminReply: '',
        adminReplyAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const optimisticRecord: SiteRatingRecord = {
        id: docRef.id,
        name: clean.name,
        rating: clean.rating,
        comment: clean.comment,
        adminReply: '',
        adminReplyAt: null,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      setRatings((prev) => [optimisticRecord, ...prev]);
      setName('');
      setSelectedRating(0);
      setHoveredRating(0);
      setComment('');
      setFieldErrors({});
      setSubmitSuccess(true);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setQuotaUrl(getFirestoreUpgradeUrl());
        setSubmitError(
          'Daily database quota exceeded. Please try again after midnight Pacific.',
        );
      } else {
        try {
          handleFirestoreError(error, OperationType.CREATE, RATINGS_COLLECTION);
        } catch {
          setSubmitError('Failed to save your rating. Please check your input and try again.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="ratings"
      className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-950/50 transition-colors duration-300"
    >
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            Ratings &amp; <span className="text-gradient">Reviews</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
            Rate this portfolio without signing in. Every review is stored permanently in Firebase
            and may receive a reply directly from the owner.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12">
          {/* Live Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 glass-panel p-7 rounded-3xl flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Live Summary
                </span>
                <button
                  type="button"
                  onClick={() => void loadRatings(true)}
                  disabled={refreshing || loading}
                  className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors cursor-pointer disabled:opacity-50"
                  aria-label="Refresh ratings"
                >
                  <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              <div className="flex items-end gap-4 mb-2">
                <span className="text-5xl font-bold text-neutral-900 dark:text-white tabular-nums">
                  {stats.total > 0 ? stats.average.toFixed(1) : '0.0'}
                </span>
                <div className="pb-1.5 space-y-1">
                  <StarDisplay value={stats.average} size={18} />
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {stats.total} {stats.total === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = stats.distribution[star];
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-mono text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                      {star}
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                    </span>
                    <div className="flex-1 h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-violet-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-neutral-500 dark:text-neutral-400">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Public Rating Form (No Login Required) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-3 glass-panel p-7 rounded-3xl"
          >
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">
              Leave a Rating
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-5">
              No account required &mdash; select stars and share your feedback.
            </p>

            <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)} noValidate>
              {submitSuccess && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 size={17} className="shrink-0 mt-0.5 text-emerald-500" />
                  <span>Thank you! Your rating has been saved permanently to Firebase.</span>
                </div>
              )}

              {(submitError || loadError) && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-700 dark:text-red-300">
                  <AlertCircle size={17} className="shrink-0 mt-0.5 text-red-500" />
                  <div className="space-y-1">
                    <p>{submitError || loadError}</p>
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

              {/* Interactive 5-Star Picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    Your Rating
                  </span>
                  <span className="text-xs font-mono text-violet-600 dark:text-violet-400 h-4">
                    {activeStars ? `${activeStars}/5 · ${RATING_LABELS[activeStars]}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStars;
                    return (
                      <button
                        key={star}
                        type="button"
                        disabled={submitting}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => {
                          setSelectedRating(star);
                          setSubmitSuccess(false);
                          if (fieldErrors.rating) {
                            setFieldErrors((prev) => ({ ...prev, rating: undefined }));
                          }
                        }}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        className="p-1.5 rounded-xl hover:bg-amber-400/10 transition-transform active:scale-95 cursor-pointer"
                      >
                        <Star
                          size={30}
                          className={`transition-colors ${
                            filled
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-neutral-300 dark:text-neutral-700'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.rating && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.rating}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rating-name"
                  className="text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
                >
                  Name <span className="text-xs text-neutral-400 font-normal">(optional)</span>
                </label>
                <input
                  id="rating-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  maxLength={RATING_CONSTRAINTS.name.maxLength}
                  disabled={submitting}
                  placeholder="Leave blank to post as Anonymous"
                  className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors disabled:opacity-60"
                />
                {fieldErrors.name && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="rating-comment"
                    className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Comment <span className="text-xs text-neutral-400 font-normal">(optional)</span>
                  </label>
                  <span className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                    {comment.length}/{RATING_CONSTRAINTS.comment.maxLength}
                  </span>
                </div>
                <textarea
                  id="rating-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (fieldErrors.comment) {
                      setFieldErrors((prev) => ({ ...prev, comment: undefined }));
                    }
                  }}
                  maxLength={RATING_CONSTRAINTS.comment.maxLength}
                  disabled={submitting}
                  placeholder="What do you think about this website?"
                  className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors resize-none disabled:opacity-60"
                />
                {fieldErrors.comment && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    {fieldErrors.comment}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Star size={16} className="fill-white" />
                    Submit Rating
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        {/* Real Reviews Feed */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
              Visitor Feedback
            </h3>
            {isAdmin && (
              <button
                type="button"
                onClick={() => openAdmin('ratings')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
              >
                <MessageSquareReply size={14} />
                Manage &amp; Reply in Admin Dashboard
              </button>
            )}
          </div>

          {loading ? (
            <div className="glass-panel rounded-3xl py-12 flex flex-col items-center justify-center gap-3 text-neutral-500">
              <Loader2 size={24} className="animate-spin text-violet-500" />
              <p className="text-sm">Loading reviews from Firebase...</p>
            </div>
          ) : ratings.length === 0 ? (
            <div className="glass-panel rounded-3xl py-12 px-6 text-center space-y-2">
              <Star size={28} className="mx-auto text-neutral-300 dark:text-neutral-700" />
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                No reviews yet
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Be the first visitor to rate this website above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ratings.map((item) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="glass-panel p-5 rounded-2xl space-y-3 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-neutral-900 dark:text-white truncate">
                        {item.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <StarDisplay value={item.rating} size={14} />
                        <span className="text-[11px] font-mono text-neutral-500">
                          {item.rating}.0
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] text-neutral-500 shrink-0">
                      {formatTimestamp(item.createdAt)}
                    </span>
                  </div>

                  {item.comment && (
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap break-words leading-relaxed">
                      {item.comment}
                    </p>
                  )}

                  {item.adminReply && (
                    <div className="mt-auto pt-3">
                      <div className="p-3.5 rounded-xl bg-violet-500/10 border border-violet-500/25 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                            <ShieldCheck size={14} />
                            Admin Reply
                          </span>
                          {item.adminReplyAt && (
                            <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                              {formatTimestamp(item.adminReplyAt)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap break-words leading-relaxed">
                          {item.adminReply}
                        </p>
                      </div>
                    </div>
                  )}

                  {isAdmin && !item.adminReply && (
                    <div className="pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => openAdmin('ratings')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        <MessageSquareReply size={13} />
                        Reply as Admin
                      </button>
                    </div>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
