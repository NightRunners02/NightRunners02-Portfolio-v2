import type { Timestamp } from 'firebase/firestore';

export const RATINGS_COLLECTION = 'siteRatings';
export const RATINGS_QUERY_LIMIT = 50;

/**
 * Constraints synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const RATING_CONSTRAINTS = {
  name: { minLength: 2, maxLength: 80 },
  rating: { min: 1, max: 5 },
  comment: { minLength: 0, maxLength: 1000 },
  adminReply: { minLength: 0, maxLength: 1000 },
} as const;

export interface SiteRatingRecord {
  id: string;
  name: string;
  rating: number;
  comment: string;
  adminReply: string;
  adminReplyAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface RatingFormInput {
  name: string;
  rating: number;
  comment: string;
}

export interface RatingFormErrors {
  name?: string;
  rating?: string;
  comment?: string;
}

export interface RatingStats {
  average: number;
  total: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function sanitizeRatingInput(input: RatingFormInput): RatingFormInput {
  const trimmedName = input.name.trim();
  return {
    name: trimmedName.length > 0 ? trimmedName.slice(0, RATING_CONSTRAINTS.name.maxLength) : 'Anonymous',
    rating: Math.round(input.rating),
    comment: input.comment.trim().slice(0, RATING_CONSTRAINTS.comment.maxLength),
  };
}

export function validateRatingInput(input: RatingFormInput): RatingFormErrors {
  const errors: RatingFormErrors = {};
  const trimmedName = input.name.trim();

  if (
    trimmedName.length > 0 &&
    (trimmedName.length < RATING_CONSTRAINTS.name.minLength ||
      trimmedName.length > RATING_CONSTRAINTS.name.maxLength)
  ) {
    errors.name = `Name must be ${RATING_CONSTRAINTS.name.minLength}–${RATING_CONSTRAINTS.name.maxLength} characters (or leave blank for Anonymous).`;
  }

  const intRating = Math.round(input.rating);
  if (
    !Number.isFinite(input.rating) ||
    intRating < RATING_CONSTRAINTS.rating.min ||
    intRating > RATING_CONSTRAINTS.rating.max
  ) {
    errors.rating = 'Please select a rating from 1 to 5 stars.';
  }

  if (input.comment.trim().length > RATING_CONSTRAINTS.comment.maxLength) {
    errors.comment = `Review cannot exceed ${RATING_CONSTRAINTS.comment.maxLength} characters.`;
  }

  return errors;
}

export function computeRatingStats(items: SiteRatingRecord[]): RatingStats {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  if (items.length === 0) {
    return { average: 0, total: 0, distribution };
  }

  let sum = 0;
  for (const item of items) {
    const star = Math.min(5, Math.max(1, Math.round(item.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[star] += 1;
    sum += star;
  }

  return {
    average: Number((sum / items.length).toFixed(1)),
    total: items.length,
    distribution,
  };
}
