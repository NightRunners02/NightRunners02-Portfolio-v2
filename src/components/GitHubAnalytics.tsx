import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { GitBranch, Star, BookMarked, Code } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

export default function GitHubAnalytics() {
  const { content } = useSiteContent();
  const { github } = content;
  const username = encodeURIComponent(github.githubUsername || 'NightRunners02');

  const [stats, setStats] = useState({
    repos: 0,
    stars: 0,
    topLanguage: 'Loading...',
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const userRes = await fetch(`https://api.github.com/users/${username}`);
        const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);

        if (userRes.ok && reposRes.ok) {
          const user = await userRes.json();
          const repos = await reposRes.json();

          let totalStars = 0;
          const languages: Record<string, number> = {};

          repos.forEach((repo: { stargazers_count: number; language: string | null }) => {
            totalStars += repo.stargazers_count;
            if (repo.language) {
              languages[repo.language] = (languages[repo.language] || 0) + 1;
            }
          });

          let topLanguage = 'N/A';
          let maxCount = 0;
          for (const [lang, count] of Object.entries(languages)) {
            if (count > maxCount) {
              topLanguage = lang;
              maxCount = count;
            }
          }

          setStats({
            repos: user.public_repos,
            stars: totalStars,
            topLanguage,
          });
        } else {
          throw new Error('API limit');
        }
      } catch {
        setStats({
          repos: 24,
          stars: 128,
          topLanguage: 'TypeScript',
        });
      }
    };
    void fetchStats();
  }, [username]);

  return (
    <section className="py-24 px-6 relative z-10 bg-neutral-100/50 dark:bg-neutral-900/30 border-y border-black/5 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            {github.heading} <span className="text-gradient">{github.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            {github.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-panel p-6 rounded-2xl text-center"
          >
            <BookMarked size={24} className="text-violet-600 dark:text-violet-400 mx-auto mb-3" />
            <div className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">
              {stats.repos}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">Total Repositories</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-6 rounded-2xl text-center"
          >
            <Star size={24} className="text-violet-600 dark:text-violet-400 mx-auto mb-3" />
            <div className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">
              {stats.stars}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">Total Stars</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="glass-panel p-6 rounded-2xl text-center"
          >
            <Code size={24} className="text-violet-600 dark:text-violet-400 mx-auto mb-3" />
            <div className="text-xl font-bold text-neutral-900 dark:text-white mb-1 mt-2">
              {stats.topLanguage}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">Top Language</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="glass-panel p-6 rounded-2xl text-center"
          >
            <GitBranch size={24} className="text-violet-600 dark:text-violet-400 mx-auto mb-3" />
            <div className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">
              {github.statusText}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              Contribution Status
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="glass-panel p-6 md:p-8 rounded-3xl overflow-hidden"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
              Contribution Graph
            </h3>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300"
            >
              View strictly on GitHub →
            </a>
          </div>
          <div className="w-full overflow-x-auto custom-scrollbar pb-4 min-h-[150px] flex items-center justify-center bg-white/50 dark:bg-neutral-900/50 rounded-xl transition-colors">
            <img
              src={`https://ghchart.rshah.org/8b5cf6/${username}`}
              alt={`${github.githubUsername}'s GitHub chart`}
              className="min-w-[700px] w-full h-auto opacity-80 hover:opacity-100 transition-opacity"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
