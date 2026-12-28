import { motion } from 'motion/react';
import { useSiteContent } from '../contexts/SiteContentContext';

export default function Skills() {
  const { content } = useSiteContent();
  const { skills } = content;

  return (
    <section
      id="skills"
      className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-950/50 transition-colors duration-300"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            {skills.heading} <span className="text-gradient">{skills.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            {skills.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {skills.groups.map((skillGroup, index) => (
            <motion.div
              key={`${skillGroup.category}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="glass-panel p-4 md:p-6 rounded-2xl flex flex-col h-full group"
            >
              <h3 className="text-xs md:text-xl font-bold mb-4 md:mb-6 flex flex-col xl:flex-row items-start xl:items-center gap-2 text-neutral-900 dark:text-white">
                <span className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 text-[10px] md:text-sm font-mono shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="tracking-tight leading-tight">{skillGroup.category}</span>
              </h3>

              <div className="space-y-3 md:space-y-4 mt-auto">
                {skillGroup.items.map((item, i) => (
                  <div key={`${item.name}-${i}`}>
                    <div className="flex justify-between items-center mb-1 text-[10px] sm:text-xs md:text-sm gap-1">
                      <span className="text-neutral-700 dark:text-neutral-300 truncate">
                        {item.name}
                      </span>
                      <span className="text-neutral-500 font-mono text-[9px] md:text-xs shrink-0">
                        {item.level}%
                      </span>
                    </div>
                    <div className="h-1.5 md:h-2 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, delay: i * 0.08 }}
                        className="h-full bg-gradient-to-r from-violet-600 to-indigo-400 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
