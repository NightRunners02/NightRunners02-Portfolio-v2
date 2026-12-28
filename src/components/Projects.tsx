import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Github, Star, Calendar, ExternalLink, Dices } from 'lucide-react';
import { useSiteContent } from '../contexts/SiteContentContext';

interface Repo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string;
  updated_at: string;
}

const fallbackRepos: Repo[] = [
  { id: 1, name: 'AI-Chatbot', description: 'Intelligent chatbot built with Node.js and OpenAI API.', html_url: '#', stargazers_count: 45, language: 'TypeScript', updated_at: new Date().toISOString() },
  { id: 2, name: 'Portfolio-V2', description: 'My personal portfolio website with dark mode and animations.', html_url: '#', stargazers_count: 23, language: 'React', updated_at: new Date().toISOString() },
  { id: 3, name: 'Machine-Learning-Models', description: 'A collection of trained ML models for image recognition.', html_url: '#', stargazers_count: 89, language: 'Python', updated_at: new Date().toISOString() },
  { id: 4, name: 'E-commerce-Dashboard', description: 'Admin panel for managing products and orders.', html_url: '#', stargazers_count: 12, language: 'Vue', updated_at: new Date().toISOString() },
  { id: 5, name: 'Rust-CLI-Tool', description: 'Fast command line utility for parsing logs.', html_url: '#', stargazers_count: 67, language: 'Rust', updated_at: new Date().toISOString() },
  { id: 6, name: 'Weather-App', description: 'Real-time weather application using external APIs.', html_url: '#', stargazers_count: 34, language: 'JavaScript', updated_at: new Date().toISOString() },
  { id: 7, name: 'Data-Science-Notebooks', description: 'Jupyter notebooks for data analysis and visualization.', html_url: '#', stargazers_count: 156, language: 'Jupyter Notebook', updated_at: new Date().toISOString() },
  { id: 8, name: 'Neural-Network-From-Scratch', description: 'Simple feedforward neural network implemented without libraries.', html_url: '#', stargazers_count: 112, language: 'Python', updated_at: new Date().toISOString() },
  { id: 9, name: 'IoT-Home-Automation', description: 'Smart home controller system using ESP32.', html_url: '#', stargazers_count: 41, language: 'C++', updated_at: new Date().toISOString() },
  { id: 10, name: 'React-Native-Fitness', description: 'Cross-platform mobile application for tracking workouts.', html_url: '#', stargazers_count: 55, language: 'TypeScript', updated_at: new Date().toISOString() },
];

export default function Projects() {
  const { content } = useSiteContent();
  const { projects } = content;
  const username = encodeURIComponent(projects.githubUsername || 'NightRunners02');

  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [displayCount, setDisplayCount] = useState(4);
  const [isRandomMode, setIsRandomMode] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const fetchRepos = async (count: number, random: boolean) => {
    random ? setIsRefreshing(true) : setLoading(true);
    setErrorStatus(null);
    try {
      if (random) {
        const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);
        if (res.ok) {
          const data = await res.json();
          const shuffled = [...data].sort(() => 0.5 - Math.random());
          setRepos(shuffled.slice(0, count));
          setRefreshCount((prev) => prev + 1);
        } else {
          throw new Error('API Rate Limit or Error');
        }
      } else {
        const res = await fetch(
          `https://api.github.com/users/${username}/repos?sort=updated&per_page=${count}`,
        );
        if (res.ok) {
          const data = await res.json();
          setRepos(data);
        } else {
          throw new Error('API Rate Limit or Error');
        }
      }
    } catch {
      setErrorStatus('GitHub API limit reached. Showing fallback data.');
      let fallbackData = [...fallbackRepos];
      if (random) {
        fallbackData = fallbackData.sort(() => 0.5 - Math.random());
      }
      setRepos(fallbackData.slice(0, count));
      setRefreshCount((prev) => prev + 1);
    } finally {
      random ? setIsRefreshing(false) : setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRepos(displayCount, isRandomMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayCount, username]);

  const handleFetchRandom = () => {
    if (!isRandomMode) setIsRandomMode(true);
    void fetchRepos(displayCount, true);
  };

  return (
    <section id="projects" className="py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">
            {projects.heading} <span className="text-gradient">{projects.headingAccent}</span>
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            {projects.subtitle}
          </p>
        </motion.div>

        <div className="flex justify-center items-center gap-2 mb-10">
          <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Show:</span>
          {[2, 4, 6, 10].map((num) => (
            <button
              key={num}
              onClick={() => {
                setIsRandomMode(false);
                setDisplayCount(num);
              }}
              className={`w-8 h-8 rounded-full text-xs font-medium transition-all cursor-pointer ${
                displayCount === num && !isRandomMode
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'glass-card text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        {errorStatus && (
          <div className="flex justify-center mb-8">
            <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 text-sm font-medium">
              {errorStatus}
            </span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div key={refreshCount} className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-6">
            {repos.map((repo, index) => (
              <motion.div
                key={repo.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card p-4 md:p-6 rounded-2xl flex flex-col h-full group"
              >
                <div className="flex justify-between items-start mb-2 md:mb-4">
                  <h3 className="text-sm md:text-xl font-bold text-neutral-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors truncate pr-2 md:pr-4">
                    {repo.name}
                  </h3>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors shrink-0"
                  >
                    <Github className="w-4 h-4 md:w-5 md:h-5" />
                  </a>
                </div>

                <p className="text-neutral-600 dark:text-neutral-400 text-xs md:text-sm mb-4 md:mb-6 flex-grow line-clamp-2 md:line-clamp-3">
                  {repo.description || 'No description provided.'}
                </p>

                <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between pt-3 md:pt-4 border-t border-black/5 dark:border-white/10 mt-auto gap-2">
                  <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-mono text-neutral-500 dark:text-neutral-400">
                    {repo.language && (
                      <span className="flex items-center gap-1 md:gap-1.5">
                        <span className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 rounded-full bg-violet-500 shrink-0"></span>
                        <span className="truncate">{repo.language}</span>
                      </span>
                    )}
                    <span className="flex items-center gap-1 md:gap-1.5 shrink-0">
                      <Star className="text-yellow-500 w-3 h-3 md:w-3.5 md:h-3.5" />
                      {repo.stargazers_count}
                    </span>
                  </div>

                  <span className="flex items-center gap-1 text-[10px] md:text-xs text-neutral-500 shrink-0">
                    <Calendar className="w-3 h-3" />
                    <span className="hidden md:inline">
                      {new Date(repo.updated_at).toLocaleDateString(undefined, {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="inline md:hidden">
                      {new Date(repo.updated_at).toLocaleDateString(undefined, {
                        month: 'numeric',
                        year: '2-digit',
                      })}
                    </span>
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
          <button
            onClick={handleFetchRandom}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-medium transition-all group disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            <Dices
              size={18}
              className={
                isRefreshing
                  ? 'animate-spin'
                  : 'group-hover:rotate-180 transition-transform duration-500'
              }
            />
            {isRefreshing ? 'Fetching...' : isRandomMode ? 'Randomize Again' : 'Random Projects'}
          </button>

          <a
            href={`https://github.com/${username}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass-card text-neutral-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-300 font-medium transition-all"
          >
            {projects.viewAllLabel} <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
