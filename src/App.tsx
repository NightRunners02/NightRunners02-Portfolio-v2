/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import GitHubAnalytics from './components/GitHubAnalytics';
import Achievements from './components/Achievements';
import Ratings from './components/Ratings';
import Timeline from './components/Timeline';
import Contact from './components/Contact';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import ParticlesBackground from './components/ParticlesBackground';
import { motion, useScroll, useSpring } from 'motion/react';
import { SiteContentProvider } from './contexts/SiteContentContext';
import AdminDashboardModal from './components/AdminDashboardModal';

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <SiteContentProvider>
      <div className="relative min-h-screen font-sans selection:bg-violet-500/30">
        <motion.div
          className="fixed top-0 left-0 right-0 h-1.5 bg-violet-600 dark:bg-violet-500 origin-left z-[100]"
          style={{ scaleX }}
        />
        <ParticlesBackground />
        <Navigation />
        <main>
          <Hero />
          <About />
          <Skills />
          <Projects />
          <GitHubAnalytics />
          <Timeline />
          <Achievements />
          <Ratings />
          <Contact />
        </main>
        <Footer />
        <AdminDashboardModal />
      </div>
    </SiteContentProvider>
  );
}
