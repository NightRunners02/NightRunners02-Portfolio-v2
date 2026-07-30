import { motion } from 'motion/react';
import { Mail, Github, Linkedin, Send } from 'lucide-react';

export default function Contact() {
  return (
    <section id="contact" className="py-24 px-6 relative z-10">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-neutral-900 dark:text-white">Get In <span className="text-gradient">Touch</span></h2>
          <p className="text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
            I'm currently looking for new opportunities. Whether you have a question or just want to say hi, I'll try my best to get back to you!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-2 space-y-6"
          >
            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Mail size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">Email</h4>
                <a href="mailto:contact@example.com" className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400">NightRunners02@github.com</a>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Github size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">GitHub</h4>
                <a href="https://github.com/NightRunners02" target="_blank" rel="noopener noreferrer" className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400">NightRunners02</a>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                <Linkedin size={24} />
              </div>
              <div>
                <h4 className="text-neutral-900 dark:text-white font-medium">LinkedIn</h4>
                <a href="#" className="text-sm font-mono text-neutral-600 dark:text-neutral-400 hover:text-violet-600 dark:hover:text-violet-400">NightRunners02</a>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-3 glass-panel p-8 rounded-3xl"
          >
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Name</label>
                  <input type="text" id="name" placeholder="John Doe" className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Email</label>
                  <input type="email" id="email" placeholder="john@example.com" className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="subject" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Subject</label>
                <input type="text" id="subject" placeholder="Project Inquiry" className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors" />
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Message</label>
                <textarea id="message" rows={5} placeholder="Hello, I'd like to talk about..." className="w-full bg-white dark:bg-neutral-900/50 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"></textarea>
              </div>

              <button type="submit" className="w-full py-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-medium flex items-center justify-center gap-2 transition-all group">
                Send Message
                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
