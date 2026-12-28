import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { isVerifiedAdminUser } from '../lib/contactSchema';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  sanitizeSiteContent,
  SITE_CONTENT_COLLECTION,
  SITE_CONTENT_DOC_ID,
  validateSiteContent,
  type SiteContentData,
} from '../lib/siteContentSchema';

export type AdminTab =
  | 'inbox'
  | 'ratings'
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'github'
  | 'timeline'
  | 'achievements'
  | 'contact'
  | 'brand';

interface SiteContentContextValue {
  content: SiteContentData;
  isLoaded: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminOpen: boolean;
  adminTab: AdminTab;
  openAdmin: (tab?: AdminTab) => void;
  closeAdmin: () => void;
  setAdminTab: (tab: AdminTab) => void;
  saveContent: (next: SiteContentData) => Promise<void>;
  resetContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState<AdminTab>('hero');

  const isAdmin = isVerifiedAdminUser(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    const loadContent = async () => {
      const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
      try {
        const snapshot = await getDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID));
        if (active && snapshot.exists()) {
          setContent(mergeSiteContent(snapshot.data() as Partial<SiteContentData>));
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch {
          // Keep default portfolio content rendered gracefully when offline or rules deny
        }
      } finally {
        if (active) setIsLoaded(true);
      }
    };
    void loadContent();
    return () => {
      active = false;
    };
  }, []);

  const openAdmin = useCallback((tab: AdminTab = 'hero') => {
    setAdminTab(tab);
    setAdminOpen(true);
  }, []);

  const closeAdmin = useCallback(() => {
    setAdminOpen(false);
  }, []);

  const saveContent = useCallback(async (next: SiteContentData) => {
    const currentUid = auth.currentUser?.uid;
    if (!currentUid) {
      throw new Error('You must be signed in as admin to save changes.');
    }
    const clean = sanitizeSiteContent(next);
    const validationError = validateSiteContent(clean);
    if (validationError) {
      throw new Error(validationError);
    }

    const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
    try {
      await setDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID), {
        ...clean,
        updatedAt: serverTimestamp(),
        updatedBy: currentUid,
      });
      setContent(clean);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }, []);

  const resetContent = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('You must be signed in as admin to reset content.');
    }
    const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
    try {
      await deleteDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID));
      setContent(DEFAULT_SITE_CONTENT);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content,
        isLoaded,
        user,
        authReady,
        isAdmin,
        adminOpen,
        adminTab,
        openAdmin,
        closeAdmin,
        setAdminTab,
        saveContent,
        resetContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside SiteContentProvider');
  }
  return ctx;
}
