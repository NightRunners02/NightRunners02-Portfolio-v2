import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

export default function Timeline() {
  const { content } = useSiteContent();
  const { timeline } = content;

  return (
    <section
      id="experience"
      className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-950/50 transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            {timeline.heading} <span className="text-gradient">{timeline.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400">{timeline.subtitle}</p>
        </motion.div>

        <div className="relative border-l border-black/10 dark:border-white/10 ml-4 md:ml-0 md:pl-0">
          {timeline.items.map((exp, index) => (
            <motion.div
              key={`${exp.title}-${index}`}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="mb-10 ml-8 md:ml-0 flex flex-col md:flex-row items-start md:items-center relative"
            >
              <div className="hidden md:flex flex-1 justify-end pr-8 text-right">
                <div>
                  <h4 className="text-lg font-bold text-neutral-900 dark:text-white">
                    {exp.title}
                  </h4>
                  <p className="text-sm font-mono text-violet-600 dark:text-violet-400 mt-1 flex items-center justify-end gap-2">
                    {exp.date} <Calendar size={14} />
                  </p>
                </div>
              </div>

              <div className="absolute left-[-41px] md:relative md:left-auto w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-900 border-4 border-white dark:border-neutral-950 flex items-center justify-center z-10 shrink-0">
                <div className="w-3 h-3 rounded-full bg-violet-500"></div>
              </div>

              <div className="flex-1 md:pl-8 mt-2 md:mt-0">
                <div className="md:hidden mb-2">
                  <h4 className="text-lg font-bold text-neutral-900 dark:text-white">
                    {exp.title}
                  </h4>
                  <p className="text-sm font-mono text-violet-600 dark:text-violet-400 mt-1 flex items-center gap-2">
                    <Calendar size={14} /> {exp.date}
                  </p>
                </div>
                <div className="glass-panel p-5 rounded-xl">
                  <span className="inline-block px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs mb-3 font-medium">
                    {exp.category}
                  </span>
                  <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
