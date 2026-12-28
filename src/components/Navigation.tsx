import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { Menu, X, Sun, Moon, Lock, ShieldCheck } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

const links = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Ratings', href: '#ratings' },
  { name: 'Contact', href: '#contact' },
];

export default function Navigation() {
  const { content, isAdmin, openAdmin } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'backdrop-blur-md bg-white/80 dark:bg-neutral-950/80 border-b border-black/5 dark:border-white/10 py-4 shadow-sm'
            : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
          <a href="#" className="text-xl font-bold tracking-tighter text-neutral-900 dark:text-white">
            {content.brandPrefix}
            <span className="text-violet-600 dark:text-violet-500">{content.brandAccent}</span>
          </a>

          <div className="hidden md:flex gap-8 items-center">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                onClick={() => openAdmin(isAdmin ? 'hero' : 'inbox')}
                title={isAdmin ? 'Admin Dashboard' : 'Admin Login'}
                aria-label={isAdmin ? 'Open Admin Dashboard' : 'Admin Login'}
                className={`relative p-2 rounded-full transition-colors cursor-pointer ${
                  isAdmin
                    ? 'text-violet-600 dark:text-violet-400 bg-violet-500/10 hover:bg-violet-500/20'
                    : 'text-neutral-400 hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {isAdmin ? <ShieldCheck size={15} /> : <Lock size={14} />}
                {isAdmin && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </button>
            </div>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => openAdmin(isAdmin ? 'hero' : 'inbox')}
              title={isAdmin ? 'Admin Dashboard' : 'Admin Login'}
              aria-label={isAdmin ? 'Open Admin Dashboard' : 'Admin Login'}
              className={`relative p-2 rounded-full transition-colors ${
                isAdmin
                  ? 'text-violet-600 dark:text-violet-400 bg-violet-500/10'
                  : 'text-neutral-400 dark:text-neutral-500'
              }`}
            >
              {isAdmin ? <ShieldCheck size={15} /> : <Lock size={14} />}
            </button>
            <button
              onClick={() => setIsOpen(true)}
              className="p-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[80vw] max-w-sm bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl border-l border-black/5 dark:border-white/10 z-50 md:hidden flex flex-col p-6 shadow-2xl"
            >
              <div className="flex justify-end mb-8 pt-2">
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors bg-black/5 dark:bg-white/5 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.1,
                      delayChildren: 0.1,
                    },
                  },
                }}
                className="flex flex-col gap-3"
              >
                {links.map((link) => (
                  <motion.a
                    variants={{
                      hidden: { opacity: 0, x: 20 },
                      visible: {
                        opacity: 1,
                        x: 0,
                        transition: { type: 'spring', stiffness: 100 },
                      },
                    }}
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center text-xl font-medium text-neutral-800 dark:text-neutral-300 hover:text-violet-600 dark:hover:text-violet-400 p-4 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition-all outline-none group"
                  >
                    <span className="w-8 h-px bg-neutral-300 dark:bg-neutral-700 mr-4 scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-full" />
                    {link.name}
                  </motion.a>
                ))}
              </motion.div>

              <div className="mt-auto pb-8 pt-8 border-t border-black/5 dark:border-white/10 flex items-center justify-between">
                <a href="#" className="text-2xl font-bold tracking-tighter text-neutral-900 dark:text-white">
                  {content.brandPrefix}
                  <span className="text-violet-600 dark:text-violet-500">{content.brandAccent}</span>
                </a>
                <p className="text-xs text-neutral-500 dark:text-neutral-500">
                  © {new Date().getFullYear()}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
