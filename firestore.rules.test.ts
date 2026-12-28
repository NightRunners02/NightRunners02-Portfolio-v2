/**
 * Security contract verification suite mirroring firestore.rules for
 * contactMessages, siteContent, and siteRatings. Evaluates all Dirty Dozen
 * attack payloads documented in security_spec.md.
 */
import assert from 'node:assert/strict';

interface AuthContext {
  uid: string;
  email?: string;
  emailVerified?: boolean;
}

const ADMIN_EMAIL = 'funxyle@gmail.com';
const SERVER_TIME = '2026-12-28T00:00:00.000Z';

const CONTACT_KEYS = ['name', 'email', 'subject', 'message', 'status', 'createdAt', 'updatedAt'];
const VALID_STATUSES = new Set(['new', 'read', 'replied', 'archived']);
const RATING_KEYS = [
  'name',
  'rating',
  'comment',
  'adminReply',
  'adminReplyAt',
  'createdAt',
  'updatedAt',
];
const CMS_KEYS = [
  'brandPrefix',
  'brandAccent',
  'hero',
  'about',
  'skills',
  'projects',
  'github',
  'timeline',
  'achievements',
  'contact',
  'footer',
  'updatedAt',
  'updatedBy',
];

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isAdmin(auth: AuthContext | null): boolean {
  return Boolean(auth && auth.emailVerified === true && auth.email === ADMIN_EMAIL);
}

function isSafeLink(url: unknown): boolean {
  if (typeof url !== 'string' || url.length < 1 || url.length > 500) return false;
  return (
    url === '#' ||
    /^#[a-zA-Z0-9_-]+$/.test(url) ||
    /^https?:\/\/.+/.test(url) ||
    /^mailto:.+/.test(url)
  );
}

function isValidContactMessage(data: Record<string, unknown>): boolean {
  const keys = Object.keys(data);
  if (CONTACT_KEYS.some((k) => !keys.includes(k))) return false;
  if (keys.some((k) => !CONTACT_KEYS.includes(k))) return false;
  const { name, email, subject, message, status, createdAt, updatedAt } = data;
  if (typeof name !== 'string' || name.length < 2 || name.length > 100) return false;
  if (
    typeof email !== 'string' ||
    email.length < 5 ||
    email.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return false;
  }
  if (typeof subject !== 'string' || subject.length < 2 || subject.length > 150) return false;
  if (typeof message !== 'string' || message.length < 10 || message.length > 3000) return false;
  if (typeof status !== 'string' || !VALID_STATUSES.has(status)) return false;
  return typeof createdAt === 'string' && typeof updatedAt === 'string';
}

function isValidSiteRating(data: Record<string, unknown>): boolean {
  const keys = Object.keys(data);
  if (RATING_KEYS.some((k) => !keys.includes(k))) return false;
  if (keys.some((k) => !RATING_KEYS.includes(k))) return false;
  const { name, rating, comment, adminReply, adminReplyAt, createdAt, updatedAt } = data;
  if (typeof name !== 'string' || name.length < 2 || name.length > 80) return false;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return false;
  }
  if (typeof comment !== 'string' || comment.length > 1000) return false;
  if (typeof adminReply !== 'string' || adminReply.length > 1000) return false;
  if (adminReplyAt !== null && typeof adminReplyAt !== 'string') return false;
  return typeof createdAt === 'string' && typeof updatedAt === 'string';
}

function canCreateContact(id: string, data: Record<string, unknown>): boolean {
  return (
    isValidId(id) &&
    isValidContactMessage(data) &&
    data.status === 'new' &&
    data.createdAt === SERVER_TIME &&
    data.updatedAt === SERVER_TIME
  );
}

function canReadContact(auth: AuthContext | null, id?: string): boolean {
  return isAdmin(auth) && (id === undefined || isValidId(id));
}

function canListRatings(queryLimit: number | null): boolean {
  return queryLimit !== null && queryLimit <= 100;
}

function canCreateRating(id: string, data: Record<string, unknown>): boolean {
  return (
    isValidId(id) &&
    isValidSiteRating(data) &&
    data.adminReply === '' &&
    data.adminReplyAt === null &&
    data.createdAt === SERVER_TIME &&
    data.updatedAt === SERVER_TIME
  );
}

function canUpdateRating(
  auth: AuthContext | null,
  id: string,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
): boolean {
  if (!isValidSiteRating(incoming)) return false;
  if (!isAdmin(auth) || !isValidId(id)) return false;
  const affected = Object.keys({ ...existing, ...incoming }).filter(
    (k) => existing[k] !== incoming[k],
  );
  if (affected.some((k) => k !== 'adminReply' && k !== 'adminReplyAt' && k !== 'updatedAt')) {
    return false;
  }
  if (
    incoming.name !== existing.name ||
    incoming.rating !== existing.rating ||
    incoming.comment !== existing.comment ||
    incoming.createdAt !== existing.createdAt ||
    incoming.updatedAt !== SERVER_TIME
  ) {
    return false;
  }
  const reply = incoming.adminReply as string;
  return (
    (reply === '' && incoming.adminReplyAt === null) ||
    (reply.length > 0 && incoming.adminReplyAt === SERVER_TIME)
  );
}

function canReadSiteContent(docId: string, isList = false): boolean {
  if (isList) return false;
  return isValidId(docId) && docId === 'main';
}

function canWriteSiteContent(
  auth: AuthContext | null,
  docId: string,
  data: Record<string, unknown>,
): boolean {
  if (!isAdmin(auth) || !isValidId(docId) || docId !== 'main') return false;
  const keys = Object.keys(data);
  if (CMS_KEYS.some((k) => !keys.includes(k))) return false;
  if (keys.some((k) => !CMS_KEYS.includes(k))) return false;
  if (data.updatedAt !== SERVER_TIME) return false;
  if (data.updatedBy !== auth?.uid) return false;
  const hero = data.hero as Record<string, unknown> | undefined;
  if (!hero || !isSafeLink(hero.primaryCtaHref) || !isSafeLink(hero.githubUrl)) return false;
  return true;
}

const validContact: Record<string, unknown> = {
  name: 'Alice Dev',
  email: 'alice@example.com',
  subject: 'Collaboration Inquiry',
  message: 'Hello! I would love to collaborate on a project.',
  status: 'new',
  createdAt: SERVER_TIME,
  updatedAt: SERVER_TIME,
};

const validRating: Record<string, unknown> = {
  name: 'Budi Visitor',
  rating: 5,
  comment: 'Portofolio sangat rapi dan cepat!',
  adminReply: '',
  adminReplyAt: null,
  createdAt: SERVER_TIME,
  updatedAt: SERVER_TIME,
};

const validCms: Record<string, unknown> = {
  brandPrefix: 'NR',
  brandAccent: '02',
  hero: { primaryCtaHref: '#projects', githubUrl: 'https://github.com/NightRunners02' },
  about: {},
  skills: {},
  projects: {},
  github: {},
  timeline: {},
  achievements: {},
  contact: {},
  footer: {},
  updatedAt: SERVER_TIME,
  updatedBy: 'admin-1',
};

const adminAuth: AuthContext = { uid: 'admin-1', email: ADMIN_EMAIL, emailVerified: true };
const otherAuth: AuthContext = { uid: 'user-2', email: 'attacker@example.com', emailVerified: true };
const spoofAuth: AuthContext = { uid: 'user-3', email: ADMIN_EMAIL, emailVerified: false };

// Happy paths
assert.equal(canCreateContact('msg_001', validContact), true);
assert.equal(canReadContact(adminAuth, 'msg_001'), true);
assert.equal(canReadSiteContent('main'), true);
assert.equal(canWriteSiteContent(adminAuth, 'main', validCms), true);
assert.equal(canListRatings(50), true);
assert.equal(canCreateRating('rat_001', validRating), true);
assert.equal(
  canUpdateRating(adminAuth, 'rat_001', validRating, {
    ...validRating,
    adminReply: 'Terima kasih banyak!',
    adminReplyAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  }),
  true,
);

// Dirty Dozen denials
assert.equal(canCreateContact('msg_001', { ...validContact, isAdmin: true }), false, '1. Shadow field');
assert.equal(canCreateContact('msg_001', { ...validContact, status: 'replied' }), false, '2. Status');
assert.equal(
  canCreateRating('rat_001', { ...validRating, createdAt: '2020-01-01T00:00:00Z' }),
  false,
  '3. Forged timestamp',
);
assert.equal(
  canCreateRating('rat_001', { ...validRating, comment: 'x'.repeat(1001) }),
  false,
  '4. Oversized comment',
);
assert.equal(canCreateRating('../admin', validRating), false, '5. ID traversal');
assert.equal(canCreateContact('msg_001', { ...validContact, email: 'bad-email' }), false, '6. Email');
assert.equal(canReadContact(null, 'msg_001'), false, '7. Unauth PII read');
assert.equal(canWriteSiteContent(spoofAuth, 'main', validCms), false, '8. Spoofed admin');
assert.equal(canWriteSiteContent(otherAuth, 'main', validCms), false, '9. Non-admin CMS write');
assert.equal(
  canWriteSiteContent(adminAuth, 'main', {
    ...validCms,
    hero: { primaryCtaHref: 'javascript:alert(1)', githubUrl: 'https://github.com/NightRunners02' },
  }),
  false,
  '10. CMS XSS URL',
);
assert.equal(
  canCreateRating('rat_001', { ...validRating, adminReply: 'Fake reply' }),
  false,
  '11a. Forged admin reply on create',
);
assert.equal(
  canCreateRating('rat_001', { ...validRating, adminReplyAt: SERVER_TIME }),
  false,
  '11b. Forged adminReplyAt on create',
);
assert.equal(canCreateRating('rat_001', { ...validRating, rating: 6 }), false, '12a. Rating > 5');
assert.equal(canCreateRating('rat_001', { ...validRating, rating: 0 }), false, '12b. Rating < 1');
assert.equal(canCreateRating('rat_001', { ...validRating, rating: 4.5 }), false, '12c. Float rating');
assert.equal(
  canUpdateRating(otherAuth, 'rat_001', validRating, {
    ...validRating,
    adminReply: 'Hacked',
    adminReplyAt: SERVER_TIME,
  }),
  false,
  '12d. Non-admin reply update',
);
assert.equal(
  canUpdateRating(adminAuth, 'rat_001', validRating, {
    ...validRating,
    rating: 1,
    adminReply: 'Edited rating',
    adminReplyAt: SERVER_TIME,
  }),
  false,
  '12e. Admin mutating immutable rating',
);
assert.equal(canListRatings(null), false, '12f. Unbounded ratings list');
assert.equal(canListRatings(150), false, '12g. Ratings list > 100');

console.log('All contactMessages, siteContent & siteRatings security contract checks passed.');
