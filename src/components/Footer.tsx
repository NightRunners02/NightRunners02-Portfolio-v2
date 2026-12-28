import { ArrowUp, Lock, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

export default function Footer() {
  const { content, isAdmin, openAdmin } = useSiteContent();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-8 px-6 border-t border-black/5 dark:border-white/5 relative z-10 bg-white dark:bg-neutral-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <p className="text-neutral-500 text-sm">{content.footer.copyrightText}</p>
          <button
            type="button"
            onClick={() => openAdmin(isAdmin ? 'hero' : 'inbox')}
            title={isAdmin ? 'Admin Dashboard' : 'Admin Login'}
            aria-label={isAdmin ? 'Open Admin Dashboard' : 'Admin Login'}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isAdmin
                ? 'text-violet-600 dark:text-violet-400 bg-violet-500/10 hover:bg-violet-500/20'
                : 'text-neutral-400/70 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {isAdmin ? <ShieldCheck size={13} /> : <Lock size={12} />}
          </button>
        </div>

        <button
          onClick={scrollToTop}
          className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors group cursor-pointer"
          aria-label="Back to top"
        >
          <ArrowUp size={20} className="group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>
    </footer>
  );
}
