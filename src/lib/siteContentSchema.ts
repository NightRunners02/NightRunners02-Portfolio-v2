export const SITE_CONTENT_COLLECTION = 'siteContent';
export const SITE_CONTENT_DOC_ID = 'main';

export type AchievementIconKey = 'target' | 'zap' | 'award' | 'trophy';

export interface SkillItem {
  name: string;
  level: number;
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export interface TimelineItem {
  title: string;
  date: string;
  description: string;
  category: string;
}

export interface AchievementItem {
  title: string;
  value: string;
  description: string;
  icon: AchievementIconKey;
}

export interface SiteContentData {
  brandPrefix: string;
  brandAccent: string;
  hero: {
    badge: string;
    greeting: string;
    name: string;
    backgroundUrl: string;
    roles: string[];
    primaryCtaLabel: string;
    primaryCtaHref: string;
    githubLabel: string;
    githubUrl: string;
    contactLabel: string;
  };
  about: {
    heading: string;
    headingAccent: string;
    bio: string;
    imageUrl: string;
    educationTitle: string;
    educationValue: string;
    focusHeading: string;
    interests: string[];
  };
  skills: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    groups: SkillGroup[];
  };
  projects: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    githubUsername: string;
    viewAllLabel: string;
  };
  github: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    githubUsername: string;
    statusText: string;
  };
  timeline: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    items: TimelineItem[];
  };
  achievements: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    items: AchievementItem[];
  };
  contact: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    emailDisplay: string;
    emailHref: string;
    githubLabel: string;
    githubUrl: string;
    linkedinLabel: string;
    linkedinUrl: string;
  };
  footer: {
    copyrightText: string;
  };
}

export const SITE_CONTENT_LIMITS = {
  roles: 8,
  interests: 12,
  skillGroups: 10,
  skillsPerGroup: 10,
  timelineItems: 15,
  achievements: 8,
} as const;

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  brandPrefix: 'NR',
  brandAccent: '02',
  hero: {
    badge: 'Available for new opportunities',
    greeting: "Hi, I'm",
    name: 'NightRunners02',
    backgroundUrl: 'https://i.ibb.co.com/8nVrkwWV/mita.gif',
    roles: [
      'Software Developer',
      'AI Enthusiast',
      'Machine Learning Student',
      'Full Stack Developer',
    ],
    primaryCtaLabel: 'View Projects',
    primaryCtaHref: '#projects',
    githubLabel: 'GitHub Profile',
    githubUrl: 'https://github.com/NightRunners02',
    contactLabel: 'Contact Me',
  },
  about: {
    heading: 'About',
    headingAccent: 'Me',
    bio: 'I am a passionate Software Developer and AI Enthusiast, currently a student focusing on Machine Learning and full-stack development. I build intelligent applications that merge modern web technologies with the power of artificial intelligence.',
    imageUrl: 'https://i.ibb.co.com/N2KZ2gSF/Rimuruu.gif',
    educationTitle: 'Education',
    educationValue: 'Teknik Informatika',
    focusHeading: 'Areas of Focus',
    interests: [
      'Artificial Intelligence',
      'Machine Learning',
      'Deep Learning',
      'NLP',
      'Data Science',
      'IoT',
      'Software Engineering',
      'Web Development',
    ],
  },
  skills: {
    heading: 'Technical',
    headingAccent: 'Skills',
    subtitle:
      'A comprehensive overview of my technical toolkit, from crafting interactive user interfaces to training AI models.',
    groups: [
      {
        category: 'Frontend',
        items: [
          { name: 'React', level: 92 },
          { name: 'Next.js', level: 85 },
          { name: 'TypeScript', level: 88 },
          { name: 'Tailwind CSS', level: 94 },
          { name: 'Framer Motion', level: 84 },
        ],
      },
      {
        category: 'Backend',
        items: [
          { name: 'Node.js', level: 86 },
          { name: 'Express', level: 85 },
          { name: 'Python', level: 91 },
          { name: 'REST APIs', level: 88 },
        ],
      },
      {
        category: 'Machine Learning',
        items: [
          { name: 'TensorFlow', level: 84 },
          { name: 'PyTorch', level: 82 },
          { name: 'Scikit-Learn', level: 90 },
          { name: 'Pandas', level: 92 },
          { name: 'NumPy', level: 90 },
        ],
      },
      {
        category: 'NLP & Deep Learning',
        items: [
          { name: 'Hugging Face', level: 85 },
          { name: 'LLMs', level: 86 },
          { name: 'Neural Networks', level: 84 },
          { name: 'Computer Vision', level: 80 },
        ],
      },
      {
        category: 'Database & Cloud',
        items: [
          { name: 'PostgreSQL', level: 82 },
          { name: 'MongoDB', level: 80 },
          { name: 'AWS', level: 78 },
          { name: 'Firebase', level: 88 },
        ],
      },
      {
        category: 'DevOps & Tools',
        items: [
          { name: 'Git', level: 92 },
          { name: 'GitHub Actions', level: 82 },
          { name: 'Docker', level: 80 },
          { name: 'Linux', level: 86 },
        ],
      },
    ],
  },
  projects: {
    heading: 'Featured',
    headingAccent: 'Projects',
    subtitle: 'A selection of my recent open-source work directly from GitHub.',
    githubUsername: 'NightRunners02',
    viewAllLabel: 'View all repositories',
  },
  github: {
    heading: 'GitHub',
    headingAccent: 'Analytics',
    subtitle:
      'Live statistics and open source contributions fetched directly from my GitHub profile.',
    githubUsername: 'NightRunners02',
    statusText: 'Active',
  },
  timeline: {
    heading: 'Experience &',
    headingAccent: 'Timeline',
    subtitle: 'A journey through my academic and technical milestones.',
    items: [
      {
        title: 'Software Development Projects',
        date: '2023 - Present',
        description:
          'Developing full-stack applications using modern frameworks like React, Next.js, and Express.',
        category: 'Development',
      },
      {
        title: 'Machine Learning Projects',
        date: '2023 - Present',
        description:
          'Implementing predictive models, classification systems, and working with deep learning frameworks.',
        category: 'AI/ML',
      },
      {
        title: 'Data Science Endeavors',
        date: '2022 - 2023',
        description:
          'Extracting insights from complex datasets, performing statistical analysis, visualization, and building data pipelines.',
        category: 'Data Science',
      },
      {
        title: 'NLP Research Projects',
        date: '2022 - 2023',
        description:
          'Exploring Natural Language Processing, text generation, and understanding using Large Language Models.',
        category: 'Research',
      },
      {
        title: 'Academic Projects',
        date: '2020 - 2022',
        description:
          'Foundational computer science projects focusing on algorithms, data structures, and core software engineering principles.',
        category: 'Education',
      },
    ],
  },
  achievements: {
    heading: 'Milestones &',
    headingAccent: 'Achievements',
    subtitle: 'A quick overview of my track record and technical growth.',
    items: [
      {
        title: 'Completed Projects',
        value: '20+',
        description: 'Successfully delivered software applications and ML models.',
        icon: 'target',
      },
      {
        title: 'GitHub Contributions',
        value: '500+',
        description: 'Commits, code reviews, and open-source contributions this year.',
        icon: 'zap',
      },
      {
        title: 'Technical Skills',
        value: '15+',
        description: 'Proficient in languages, frameworks, and deployment tools.',
        icon: 'award',
      },
      {
        title: 'Research Activities',
        value: '3',
        description: 'Involved in NLP and Deep Learning research projects.',
        icon: 'trophy',
      },
    ],
  },
  contact: {
    heading: 'Get In',
    headingAccent: 'Touch',
    subtitle:
      "I'm currently looking for new opportunities. Whether you have a question or just want to say hi, I'll try my best to get back to you!",
    emailDisplay: 'NightRunners02@github.com',
    emailHref: 'mailto:contact@example.com',
    githubLabel: 'NightRunners02',
    githubUrl: 'https://github.com/NightRunners02',
    linkedinLabel: 'NightRunners02',
    linkedinUrl: '#',
  },
  footer: {
    copyrightText: '© 2026 NightRunners02. All rights reserved.',
  },
};

function isSafeLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  return (
    trimmed === '#' ||
    /^#[a-zA-Z0-9_-]+$/.test(trimmed) ||
    /^https?:\/\/.+/.test(trimmed) ||
    /^mailto:.+/.test(trimmed)
  );
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length > 500) return false;
  return trimmed === '' || /^https:\/\/.+/.test(trimmed) || /^\/.+/.test(trimmed);
}

function isSafeGitHubUsername(username: string): boolean {
  const trimmed = username.trim();
  return (
    trimmed.length >= 1 &&
    trimmed.length <= 60 &&
    /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,58}[a-zA-Z0-9])?$/.test(trimmed)
  );
}

export function sanitizeSiteContent(raw: SiteContentData): SiteContentData {
  return {
    brandPrefix: raw.brandPrefix.trim().slice(0, 16) || 'NR',
    brandAccent: raw.brandAccent.trim().slice(0, 16),
    hero: {
      badge: raw.hero.badge.trim().slice(0, 100),
      greeting: raw.hero.greeting.trim().slice(0, 60),
      name: raw.hero.name.trim().slice(0, 80),
      backgroundUrl: raw.hero.backgroundUrl.trim().slice(0, 500),
      roles: raw.hero.roles
        .map((r) => r.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, SITE_CONTENT_LIMITS.roles),
      primaryCtaLabel: raw.hero.primaryCtaLabel.trim().slice(0, 50),
      primaryCtaHref: raw.hero.primaryCtaHref.trim().slice(0, 500),
      githubLabel: raw.hero.githubLabel.trim().slice(0, 50),
      githubUrl: raw.hero.githubUrl.trim().slice(0, 500),
      contactLabel: raw.hero.contactLabel.trim().slice(0, 50),
    },
    about: {
      heading: raw.about.heading.trim().slice(0, 60),
      headingAccent: raw.about.headingAccent.trim().slice(0, 60),
      bio: raw.about.bio.trim().slice(0, 1500),
      imageUrl: raw.about.imageUrl.trim().slice(0, 500),
      educationTitle: raw.about.educationTitle.trim().slice(0, 80),
      educationValue: raw.about.educationValue.trim().slice(0, 160),
      focusHeading: raw.about.focusHeading.trim().slice(0, 80),
      interests: raw.about.interests
        .map((i) => i.trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, SITE_CONTENT_LIMITS.interests),
    },
    skills: {
      heading: raw.skills.heading.trim().slice(0, 60),
      headingAccent: raw.skills.headingAccent.trim().slice(0, 60),
      subtitle: raw.skills.subtitle.trim().slice(0, 300),
      groups: raw.skills.groups.slice(0, SITE_CONTENT_LIMITS.skillGroups).map((g) => ({
        category: g.category.trim().slice(0, 60),
        items: g.items
          .slice(0, SITE_CONTENT_LIMITS.skillsPerGroup)
          .map((item) => ({
            name: item.name.trim().slice(0, 50),
            level: Math.min(100, Math.max(0, Math.round(Number(item.level) || 0))),
          }))
          .filter((item) => item.name.length > 0),
      })),
    },
    projects: {
      heading: raw.projects.heading.trim().slice(0, 60),
      headingAccent: raw.projects.headingAccent.trim().slice(0, 60),
      subtitle: raw.projects.subtitle.trim().slice(0, 300),
      githubUsername: raw.projects.githubUsername.trim().slice(0, 60),
      viewAllLabel: raw.projects.viewAllLabel.trim().slice(0, 60),
    },
    github: {
      heading: raw.github.heading.trim().slice(0, 60),
      headingAccent: raw.github.headingAccent.trim().slice(0, 60),
      subtitle: raw.github.subtitle.trim().slice(0, 300),
      githubUsername: raw.github.githubUsername.trim().slice(0, 60),
      statusText: raw.github.statusText.trim().slice(0, 40),
    },
    timeline: {
      heading: raw.timeline.heading.trim().slice(0, 60),
      headingAccent: raw.timeline.headingAccent.trim().slice(0, 60),
      subtitle: raw.timeline.subtitle.trim().slice(0, 300),
      items: raw.timeline.items.slice(0, SITE_CONTENT_LIMITS.timelineItems).map((item) => ({
        title: item.title.trim().slice(0, 100),
        date: item.date.trim().slice(0, 60),
        description: item.description.trim().slice(0, 500),
        category: item.category.trim().slice(0, 40),
      })),
    },
    achievements: {
      heading: raw.achievements.heading.trim().slice(0, 60),
      headingAccent: raw.achievements.headingAccent.trim().slice(0, 60),
      subtitle: raw.achievements.subtitle.trim().slice(0, 300),
      items: raw.achievements.items.slice(0, SITE_CONTENT_LIMITS.achievements).map((item) => ({
        title: item.title.trim().slice(0, 80),
        value: item.value.trim().slice(0, 30),
        description: item.description.trim().slice(0, 300),
        icon: (['target', 'zap', 'award', 'trophy'].includes(item.icon)
          ? item.icon
          : 'trophy') as AchievementIconKey,
      })),
    },
    contact: {
      heading: raw.contact.heading.trim().slice(0, 60),
      headingAccent: raw.contact.headingAccent.trim().slice(0, 60),
      subtitle: raw.contact.subtitle.trim().slice(0, 400),
      emailDisplay: raw.contact.emailDisplay.trim().slice(0, 160),
      emailHref: raw.contact.emailHref.trim().slice(0, 500),
      githubLabel: raw.contact.githubLabel.trim().slice(0, 100),
      githubUrl: raw.contact.githubUrl.trim().slice(0, 500),
      linkedinLabel: raw.contact.linkedinLabel.trim().slice(0, 100),
      linkedinUrl: raw.contact.linkedinUrl.trim().slice(0, 500),
    },
    footer: {
      copyrightText: raw.footer.copyrightText.trim().slice(0, 200),
    },
  };
}

export function validateSiteContent(data: SiteContentData): string | null {
  if (!data.brandPrefix) return 'Brand prefix is required.';
  if (!data.hero.badge) return 'Hero badge text is required.';
  if (!data.hero.greeting) return 'Hero greeting is required.';
  if (!data.hero.name) return 'Hero name is required.';
  if (!isSafeImageUrl(data.hero.backgroundUrl)) {
    return 'Hero background URL must start with https:// or / (or be empty).';
  }
  if (data.hero.roles.length === 0) return 'Add at least one rotating role in Hero.';
  if (!isSafeLink(data.hero.primaryCtaHref)) {
    return 'Hero primary button link must be a valid https://, http://, mailto:, or #anchor URL.';
  }
  if (!isSafeLink(data.hero.githubUrl)) {
    return 'Hero GitHub URL must be a valid URL.';
  }
  if (!data.about.heading || !data.about.bio) return 'About heading and bio are required.';
  if (!isSafeImageUrl(data.about.imageUrl)) {
    return 'About image URL must start with https:// or / (or be empty).';
  }
  if (!data.about.educationTitle || !data.about.educationValue) {
    return 'About education fields are required.';
  }
  if (!data.about.focusHeading) return 'About focus heading is required.';
  if (!isSafeGitHubUsername(data.projects.githubUsername)) {
    return 'Projects GitHub username contains invalid characters.';
  }
  if (!isSafeGitHubUsername(data.github.githubUsername)) {
    return 'GitHub Analytics username contains invalid characters.';
  }
  for (const g of data.skills.groups) {
    if (!g.category) return 'Every skill category needs a name.';
  }
  for (const t of data.timeline.items) {
    if (!t.title || !t.date || !t.description || !t.category) {
      return 'Every timeline item must have title, date, category, and description.';
    }
  }
  for (const a of data.achievements.items) {
    if (!a.title || !a.value || !a.description) {
      return 'Every achievement card must have value, title, and description.';
    }
  }
  if (!isSafeLink(data.contact.emailHref)) {
    return 'Contact email link must start with mailto: or https://.';
  }
  if (!isSafeLink(data.contact.githubUrl)) {
    return 'Contact GitHub URL must be a valid URL.';
  }
  if (!isSafeLink(data.contact.linkedinUrl)) {
    return 'Contact LinkedIn URL must be a valid URL or #.';
  }
  if (!data.footer.copyrightText) return 'Footer copyright text is required.';
  return null;
}

export function mergeSiteContent(remote: Partial<SiteContentData> | null | undefined): SiteContentData {
  if (!remote || typeof remote !== 'object') return DEFAULT_SITE_CONTENT;
  return {
    brandPrefix: remote.brandPrefix ?? DEFAULT_SITE_CONTENT.brandPrefix,
    brandAccent: remote.brandAccent ?? DEFAULT_SITE_CONTENT.brandAccent,
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(remote.hero ?? {}) },
    about: { ...DEFAULT_SITE_CONTENT.about, ...(remote.about ?? {}) },
    skills: { ...DEFAULT_SITE_CONTENT.skills, ...(remote.skills ?? {}) },
    projects: { ...DEFAULT_SITE_CONTENT.projects, ...(remote.projects ?? {}) },
    github: { ...DEFAULT_SITE_CONTENT.github, ...(remote.github ?? {}) },
    timeline: { ...DEFAULT_SITE_CONTENT.timeline, ...(remote.timeline ?? {}) },
    achievements: { ...DEFAULT_SITE_CONTENT.achievements, ...(remote.achievements ?? {}) },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...(remote.contact ?? {}) },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(remote.footer ?? {}) },
  };
}
