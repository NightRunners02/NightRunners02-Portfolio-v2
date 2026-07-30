# 🌌 NightRunners02 Personal Portfolio

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer-Black?style=for-the-badge&logo=framer&logoColor=blue)

Welcome to the official repository of my personal developer portfolio! This project is a modern, highly responsive, and interactive web application designed to showcase my journey, technical skills, and projects spanning **Software Engineering, Data Science, and AI/ML**.

---

## ✨ Features

- **🚀 Interactive Hero Section:** A striking first impression with animated typography, responsive layout, and an engaging particle background.
- **📱 Fully Responsive Design:** Meticulously crafted for all screen sizes. Features custom 2x2 grid layouts optimized for mobile devices and seamless mobile navigation.
- **📊 Live GitHub Integration:** Automatically fetches and displays real-time GitHub repository data and account analytics using the GitHub REST API. Includes fallback data handling for rate limits.
- **✨ Advanced Animations:** Fluid page transitions, scroll-linked progress bars, and staggered entrance animations powered by Framer Motion.
- **💼 Detailed Experience Timeline:** A chronological showcase of educational background (Teknik Informatika) and professional endeavors, particularly in Data Science and NLP Research.
- **🛠️ Dynamic Skills Showcase:** Categorized technical skills (Frontend, Backend, AI/ML, Data Science) visualized with animated progress bars.
- **🎨 Modern Glassmorphism UI:** Clean, sophisticated aesthetic utilizing Tailwind CSS, translucent glass cards, and a cohesive violet color palette.

---

## 🛠️ Tech Stack

This project is built with modern web technologies to ensure optimal performance, developer experience, and scalability:

### **Frontend**
*   **[React 18](https://react.dev/)** - Core UI library (Functional components & Hooks)
*   **[TypeScript](https://www.typescriptlang.org/)** - Static typing for robust code
*   **[Vite](https://vitejs.dev/)** - Lightning-fast build tool and development server

### **Styling & Animation**
*   **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework for rapid UI development
*   **[Framer Motion](https://www.framer.com/motion/)** - Production-ready animation library for React
*   **[Lucide React](https://lucide.dev/)** - Beautiful & consistent iconography

### **APIs**
*   **[GitHub REST API](https://docs.github.com/en/rest)** - Used for fetching live repository data and user statistics.

---

## 📂 Project Structure

```text
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── About.tsx          # About me & education section
│   │   ├── Contact.tsx        # Contact form and social links
│   │   ├── Footer.tsx         # Page footer
│   │   ├── GitHubAnalytics.tsx# Live GitHub stats tracker
│   │   ├── Hero.tsx           # Main landing section
│   │   ├── Navigation.tsx     # Responsive top navbar & mobile menu
│   │   ├── ParticlesBackground.tsx # Interactive background
│   │   ├── Projects.tsx       # GitHub repos showcase (dynamic grid)
│   │   └── Skills.tsx         # Technical skills with progress bars
│   │   └── Timeline.tsx       # Experience timeline
│   ├── App.tsx                # Main application component & layout wrapper
│   ├── main.tsx               # Entry point
│   ├── index.css              # Global styles & Tailwind configuration
├── index.html                 # HTML template
├── package.json               # Project metadata and dependencies
├── tailwind.config.js         # Tailwind configuration
├── tsconfig.json              # TypeScript configuration
└── vite.config.ts             # Vite configuration
```

---

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/NightRunners02/portfolio-v2.git
   ```
2. **Navigate to the project directory**
   ```bash
   cd portfolio-v2
   ```
3. **Install dependencies**
   ```bash
   npm install
   ```
4. **Start the development server**
   ```bash
   npm run dev
   ```
5. **Open your browser**
   Navigate to `http://localhost:3000` to view the application.

---

## 🔧 Building for Production

To create an optimized production build:

```bash
npm run build
```
This will generate a `dist/` directory containing the minified and optimized assets ready for deployment.

To preview the production build locally:
```bash
npm run preview
```

---

## 💡 Key Implementations

*   **Scroll Progress Bar:** A fixed progress bar at the top of the viewport tracks the user's scroll position, implemented using Framer Motion's `useScroll` and `useSpring` hooks.
*   **Graceful API Degradation:** The `Projects` and `GitHubAnalytics` components include robust error handling. If the GitHub API rate limit is reached, the application gracefully falls back to a predefined set of dummy data, ensuring the UI remains populated and functional.
*   **Mobile-First Grids:** The UI extensively uses Tailwind's responsive prefixes (`md:`, `lg:`) to restructure dense data (like the 2x2 skills grid on mobile) into wider layouts on desktop monitors.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Designed & Built by [NightRunners02](https://github.com/NightRunners02)*
