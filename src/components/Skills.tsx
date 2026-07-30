import { motion } from 'motion/react';

const skills = [
  { category: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { category: "Backend", items: ["Node.js", "Express", "Python", "REST APIs"] },
  { category: "Machine Learning", items: ["TensorFlow", "PyTorch", "Scikit-Learn", "Pandas", "NumPy"] },
  { category: "NLP & Deep Learning", items: ["Hugging Face", "LLMs", "Neural Networks", "Computer Vision"] },
  { category: "Database & Cloud", items: ["PostgreSQL", "MongoDB", "AWS", "Firebase"] },
  { category: "DevOps & Tools", items: ["Git", "GitHub Actions", "Docker", "Linux"] },
];

export default function Skills() {
  return (
    <section id="skills" className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-950/50 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">Technical <span className="text-gradient">Skills</span></h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            A comprehensive overview of my technical toolkit, from crafting interactive user interfaces to training AI models.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {skills.map((skillGroup, index) => (
            <motion.div
              key={skillGroup.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="glass-panel p-4 md:p-6 rounded-2xl flex flex-col h-full group"
            >
              <h3 className="text-xs md:text-xl font-bold mb-4 md:mb-6 flex flex-col xl:flex-row items-start xl:items-center gap-2 text-neutral-900 dark:text-white">
                <span className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 text-[10px] md:text-sm font-mono shrink-0">
                  0{index + 1}
                </span>
                <span className="tracking-tight leading-tight">{skillGroup.category}</span>
              </h3>
              
              <div className="space-y-3 md:space-y-4 mt-auto">
                {skillGroup.items.map((item, i) => (
                  <div key={item}>
                    <div className="flex justify-between items-center mb-1 text-[10px] sm:text-xs md:text-sm gap-1">
                      <span className="text-neutral-700 dark:text-neutral-300 truncate">{item}</span>
                      <span className="text-neutral-500 font-mono text-[9px] md:text-xs shrink-0">{Math.floor(Math.random() * 20 + 80)}%</span>
                    </div>
                    <div className="h-1.5 md:h-2 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.floor(Math.random() * 20 + 80)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: i * 0.1 }}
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
