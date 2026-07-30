import { motion } from 'motion/react';
import { Trophy, Target, Award, Zap } from 'lucide-react';

const achievements = [
  {
    title: "Completed Projects",
    value: "20+",
    description: "Successfully delivered software applications and ML models.",
    icon: <Target size={32} />
  },
  {
    title: "GitHub Contributions",
    value: "500+",
    description: "Commits, code reviews, and open-source contributions this year.",
    icon: <Zap size={32} />
  },
  {
    title: "Technical Skills",
    value: "15+",
    description: "Proficient in languages, frameworks, and deployment tools.",
    icon: <Award size={32} />
  },
  {
    title: "Research Activities",
    value: "3",
    description: "Involved in NLP and Deep Learning research projects.",
    icon: <Trophy size={32} />
  }
];

export default function Achievements() {
  return (
    <section className="py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">Milestones & <span className="text-gradient">Achievements</span></h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            A quick overview of my track record and technical growth.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {achievements.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="glass-panel p-8 rounded-3xl relative overflow-hidden group"
            >
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-violet-200 dark:bg-violet-500/10 rounded-full blur-2xl group-hover:bg-violet-300 dark:group-hover:bg-violet-500/20 transition-colors"></div>
              
              <div className="text-violet-600 dark:text-violet-400 mb-6">{item.icon}</div>
              <h3 className="text-4xl font-bold text-neutral-900 dark:text-white mb-2">{item.value}</h3>
              <h4 className="text-lg font-semibold text-neutral-700 dark:text-neutral-200 mb-3">{item.title}</h4>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
