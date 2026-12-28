import { motion } from 'motion/react';
import { ArrowRight, Github, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteContent } from '../contexts/SiteContentContext';

function TypeWriter({ words }: { words: string[] }) {
  const safeWords = words.length > 0 ? words : ['Software Developer'];
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [blink, setBlink] = useState(true);
  const [reverse, setReverse] = useState(false);

  const safeIndex = index % safeWords.length;

  useEffect(() => {
    setIndex(0);
    setSubIndex(0);
    setReverse(false);
  }, [words.join('|')]);

  useEffect(() => {
    const timeout = setTimeout(() => setBlink((prev) => !prev), 500);
    return () => clearTimeout(timeout);
  }, [blink]);

  useEffect(() => {
    const current = safeWords[safeIndex] ?? '';
    if (subIndex === current.length + 1 && !reverse) {
      setReverse(true);
      return;
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % safeWords.length);
      return;
    }

    const timeout = setTimeout(
      () => {
        setSubIndex((prev) => prev + (reverse ? -1 : 1));
      },
      reverse ? 50 : 100,
    );

    return () => clearTimeout(timeout);
  }, [subIndex, safeIndex, reverse, safeWords]);

  return (
    <span className="text-xl md:text-2xl text-neutral-600 dark:text-neutral-400 font-mono h-8 block">
      {`${(safeWords[safeIndex] ?? '').substring(0, subIndex)}${blink ? '|' : ' '}`}
    </span>
  );
}

export default function Hero() {
  const { content } = useSiteContent();
  const { hero } = content;

  return (
    <section className="min-h-screen flex items-center justify-center pt-20 px-6 relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 z-0 opacity-10 dark:opacity-40 select-none pointer-events-none transition-opacity duration-300"
        style={
          hero.backgroundUrl
            ? {
                backgroundImage: `url('${hero.backgroundUrl}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        <div className="absolute inset-0 bg-white/80 dark:bg-neutral-950/60 backdrop-blur-[2px] transition-colors duration-300" />
      </div>

      <div className="max-w-4xl mx-auto text-center z-10 w-full relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-6 inline-block"
        >
          <div className="glass-panel px-4 py-1.5 rounded-full text-sm font-mono text-violet-600 dark:text-violet-300 inline-flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
            </span>
            {hero.badge}
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-4 text-neutral-900 dark:text-white flex flex-col sm:block gap-2"
        >
          <span>{hero.greeting}</span>{' '}
          <span className="text-gradient text-[10.5vw] sm:text-5xl md:text-7xl inline-block">
            {hero.name}
          </span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mb-10"
        >
          <TypeWriter words={hero.roles} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href={hero.primaryCtaHref}
            className="w-full sm:w-auto px-8 py-3 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-medium flex items-center justify-center gap-2 transition-all"
          >
            {hero.primaryCtaLabel} <ArrowRight size={18} />
          </a>
          <a
            href={hero.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-3 rounded-full glass-card text-neutral-900 dark:text-white font-medium flex items-center justify-center gap-2"
          >
            <Github size={18} /> {hero.githubLabel}
          </a>
          <a
            href="#contact"
            className="w-full sm:w-auto px-8 py-3 rounded-full glass-card text-neutral-900 dark:text-white font-medium flex items-center justify-center gap-2"
          >
            <Mail size={18} /> {hero.contactLabel}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
