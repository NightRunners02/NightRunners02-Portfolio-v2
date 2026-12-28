import { motion } from 'motion/react';
import { BookOpen, Code2, Cpu, GraduationCap, BarChart } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

function getInterestIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('nlp') || lower.includes('language') || lower.includes('research')) {
    return <BookOpen size={20} />;
  }
  if (lower.includes('data') || lower.includes('analytic')) {
    return <BarChart size={20} />;
  }
  if (lower.includes('ai') || lower.includes('artificial') || lower.includes('deep') || lower.includes('iot')) {
    return <Cpu size={20} />;
  }
  return <Code2 size={20} />;
}

export default function About() {
  const { content } = useSiteContent();
  const { about } = content;

  return (
    <section id="about" className="py-24 px-6 relative z-10">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="flex-1"
        >
          <div className="relative aspect-square w-full max-w-sm mx-auto group">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-violet-600 to-indigo-500 blur-3xl opacity-20 animate-pulse group-hover:opacity-40 transition-opacity duration-500"></div>
            <div className="glass-panel w-full h-full rounded-3xl p-2 flex items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-bl-full translate-x-8 -translate-y-8 z-0"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-violet-500/20 rounded-tr-full -translate-x-8 translate-y-8 z-0"></div>
              <img
                src={about.imageUrl || 'https://i.ibb.co.com/N2KZ2gSF/Rimuruu.gif'}
                alt="Profile"
                className="w-full h-full object-cover rounded-[1.25rem] z-10 relative"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="flex-1"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-neutral-900 dark:text-white">
            {about.heading} <span className="text-gradient">{about.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 text-lg leading-relaxed mb-8">
            {about.bio}
          </p>

          <div className="flex items-start gap-4 mb-8 glass-card p-4 rounded-xl">
            <GraduationCap className="text-violet-600 dark:text-violet-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-neutral-900 dark:text-white">
                {about.educationTitle}
              </h4>
              <p className="text-neutral-500 dark:text-neutral-400 text-sm">
                {about.educationValue}
              </p>
            </div>
          </div>

          <h3 className="text-xl font-semibold mb-4 text-neutral-900 dark:text-white">
            {about.focusHeading}
          </h3>
          <div className="flex flex-wrap gap-3">
            {about.interests.map((item, i) => (
              <motion.div
                key={`${item}-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="glass-card px-4 py-2 rounded-full flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300"
              >
                <span className="text-violet-600 dark:text-violet-400">
                  {getInterestIcon(item)}
                </span>
                {item}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
