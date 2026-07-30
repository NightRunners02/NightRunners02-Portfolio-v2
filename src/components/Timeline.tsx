import { motion } from 'motion/react';
import { Calendar, Briefcase } from 'lucide-react';

const experiences = [
  {
    title: "Software Development Projects",
    date: "2023 - Present",
    description: "Developing full-stack applications using modern frameworks like React, Next.js, and Express.",
    category: "Development"
  },
  {
    title: "Machine Learning Projects",
    date: "2023 - Present",
    description: "Implementing predictive models, classification systems, and working with deep learning frameworks.",
    category: "AI/ML"
  },
  {
    title: "Data Science Endeavors",
    date: "2022 - 2023",
    description: "Extracting insights from complex datasets, performing statistical analysis, visualization, and building data pipelines.",
    category: "Data Science"
  },
  {
    title: "NLP Research Projects",
    date: "2022 - 2023",
    description: "Exploring Natural Language Processing, text generation, and understanding using Large Language Models.",
    category: "Research"
  },
  {
    title: "Academic Projects",
    date: "2020 - 2022",
    description: "Foundational computer science projects focusing on algorithms, data structures, and core software engineering principles.",
    category: "Education"
  }
];

export default function Timeline() {
  return (
    <section id="experience" className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-950/50 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">Experience & <span className="text-gradient">Timeline</span></h2>
          <p className="text-neutral-600 dark:text-neutral-400">A journey through my academic and technical milestones.</p>
        </motion.div>

        <div className="relative border-l border-black/10 dark:border-white/10 ml-4 md:ml-0 md:pl-0">
          {experiences.map((exp, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="mb-10 ml-8 md:ml-0 flex flex-col md:flex-row items-start md:items-center relative"
            >
              <div className="hidden md:flex flex-1 justify-end pr-8 text-right">
                <div>
                  <h4 className="text-lg font-bold text-neutral-900 dark:text-white">{exp.title}</h4>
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
                  <h4 className="text-lg font-bold text-neutral-900 dark:text-white">{exp.title}</h4>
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
