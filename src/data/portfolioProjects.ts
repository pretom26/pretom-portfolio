export type ProjectIcon = 'Brain' | 'Building2' | 'BarChart3' | 'Activity' | 'Eye' | 'Music2' | 'Dna' | 'Mic' | 'GraduationCap' | 'HeartPulse' | 'Terminal'

export type Track = 'research' | 'ai' | 'software' | 'industry'

export type ProjectAction = {
  label: string
  href: string
  kind: 'code' | 'demo' | 'notebook'
}

export type Project = {
  id: string
  title: string
  eyebrow: string
  description: string
  track: Track
  technologies: string[]
  icon: ProjectIcon
  accent: string
  featured?: boolean
  highlights?: string[]
  actions?: ProjectAction[]
  cover?: string
}

// ============================================
// PROJECT DATA — BASED ON RESUME
// ============================================

export const projects: Project[] = [
  {
    id: 'neuroventura',
    title: 'NeuroVentura',
    eyebrow: 'Completed Undergraduate Thesis · 2026',

    description:
      'Multimodal Alzheimer’s disease risk and progression prediction using a frozen MONAI 3D DenseNet-121 MRI branch, XGBoost on clinical features (MMSE, age, gender), and a residual late-fusion MLP on a matched cohort.',

    track: 'research',

    technologies: [
      'PyTorch',
      'MONAI',
      'DenseNet-121',
      'XGBoost',
      'Multimodal ML'
    ],

    icon: 'Brain',
    accent: '#a78bfa',
    featured: true,

    highlights: [
      'Completed thesis, BRAC University',
      'Supervisor: Md. Saiful Bari Siddiqui',
      'Co-supervisor: Dr. Swakkhar Shatabda'
    ]
  },

  {
    id: 'abar-nosto',
    title: 'Abar Nosto!',
    eyebrow: 'Full-stack Application · CSE471',

    description:
      'MERN community issue monitoring platform with reporting, an activity feed, reputation features, offline drafts, and administrative tools.',

    track: 'software',

    technologies: [
      'MongoDB',
      'Express',
      'React',
      'Node.js',
      'Vercel'
    ],

    icon: 'Building2',
    accent: '#f59e0b',
    featured: true,

    highlights: [
      'Live application deployed on Vercel',
      'Community reporting and moderation tools'
    ],

    actions: [
      {
        label: 'Live application',
        href:
          'https://abar-nosto-a-community-issue-monito.vercel.app/login',
        kind: 'demo'
      }
    ]
  },

  {
    id: 'flyrank',
    title: 'Search Ranking & Discoverability',
    eyebrow: 'FlyRank AI · ML Engineering Internship · 2026',

    description:
      'Content-opportunity modeling across approximately 30,000 Google Search Console/GA4 records. Improved evaluation using client-grouped train/test splits to reduce leakage.',

    track: 'industry',

    technologies: [
      'Python',
      'Embeddings',
      'Clustering',
      'Model Evaluation'
    ],

    icon: 'BarChart3',
    accent: '#38bdf8',
    featured: true,

    highlights: [
      'Initial Precision@10: 0.70',
      'Leakage-aware out-of-sample Precision@10: 0.40',
      'Capstone accepted by track mentor'
    ],

    actions: [
      {
        label: 'View capstone code',
        href:
          'https://github.com/pretom26/ml_internship_flyrankAI',
        kind: 'code'
      }
    ]
  },

  {
    id: 'lungcare',
    title: 'LungCare',
    eyebrow: 'Healthcare AI · Conference Project · 2025',

    description:
      'Deep learning pipeline for multiclass lung cancer subtype classification from histopathology images, with preprocessing and prediction visualization.',

    track: 'ai',

    technologies: [
      'Deep Learning',
      'Computer Vision',
      'Histopathology'
    ],

    icon: 'Activity',
    accent: '#06b6d4'
  },

  {
    id: 'retinopathy',
    title: 'Diabetic Retinopathy Classification',
    eyebrow: 'Medical Image Classification · CSE427',

    description:
      'Four-class retinal fundus classification using ResNet50 transfer learning, class-weighted training, and Grad-CAM visualizations.',

    track: 'ai',

    technologies: [
      'ResNet50',
      'Transfer Learning',
      'Grad-CAM'
    ],

    icon: 'Eye',
    accent: '#14b8a6',

    actions: [
      {
        label: 'GitHub repository',
        href:
          'https://github.com/pretom26/Automated-Diabetic-Retinopathy-Severity-Classification-Using-Retinal-Fundus-Images',
        kind: 'code'
      }
    ]
  },

  {
    id: 'music-generation',
    title: 'Music Generation Using Unsupervised Learning',
    eyebrow: 'Neural Networks · CSE425',

    description:
      'Compared LSTM autoencoder, VAE, and Transformer approaches on MAESTRO v3.0.0 MIDI sequences and piano-roll representations.',

    track: 'ai',

    technologies: [
      'LSTM',
      'VAE',
      'Transformer',
      'MIDI'
    ],

    icon: 'Music2',
    accent: '#ec4899',

    actions: [
      {
        label: 'GitHub repository',
        href:
          'https://github.com/pretom26/CSE425-Neural-Network-Project-Music-Generation-Using-Unsupervised-Learning',
        kind: 'code'
      }
    ]
  },

  {
    id: 'mice-protein',
    title: 'Mice Protein Expression Classifier',
    eyebrow: 'Biological Data · CSE422',

    description:
      'Supervised classification workflows for mouse protein-expression data, including preprocessing and feature engineering.',

    track: 'ai',

    technologies: [
      'Python',
      'Feature Engineering',
      'Classification'
    ],

    icon: 'Dna',
    accent: '#84cc16',

    actions: [
      {
        label: 'Google Colab notebook',
        href:
          'https://colab.research.google.com/drive/1lE0DurX6ReGAsOw1PTHVa3rryiqlcn3e',
        kind: 'notebook'
      }
    ]
  },

  {
    id: 'pretbuddy',
    title: 'PretBuddy — AI Voice Assistant',
    eyebrow: 'Personal AI Project',

    description:
      'Real-time Python voice assistant using AssemblyAI, Groq-powered web search, and ElevenLabs.',

    track: 'ai',

    technologies: [
      'Python',
      'AssemblyAI',
      'Groq',
      'ElevenLabs'
    ],

    icon: 'Mic',
    accent: '#c084fc',

    actions: [
      {
        label: 'GitHub repository',
        href:
          'https://github.com/pretom26/PretBuddy_Realtime_AI_Chat_Voice_Assistant',
        kind: 'code'
      }
    ]
  },

  {
    id: 'student-hub',
    title: 'BRACU Student Hub',
    eyebrow: 'Software Engineering · CSE470',

    description:
      'MERN academic platform with resources, exam deadlines, calendars, faculty reviews, and administrator-managed content.',

    track: 'software',

    technologies: [
      'MERN',
      'React',
      'MongoDB'
    ],

    icon: 'GraduationCap',
    accent: '#818cf8',

    actions: [
      {
        label: 'Team GitHub repository',
        href:
          'https://github.com/sora-rara/bracu-student-hub',
        kind: 'code'
      }
    ]
  },

  {
    id: 'aidtrack',
    title: 'AidTrack',
    eyebrow: 'Database Management · CSE370',

    description:
      'PHP and database-backed healthcare platform for appointments, patient records, and doctor–patient communication.',

    track: 'software',

    technologies: [
      'PHP',
      'HTML',
      'CSS',
      'Database Management'
    ],

    icon: 'HeartPulse',
    accent: '#fb7185'
  },

  {
    id: 'weather-cli',
    title: 'Weather CLI',
    eyebrow: 'Python Package · Personal Project',

    description:
      'Typed Python CLI with TTL caching, rich terminal output, pytest tests (94% reported coverage), and GitHub Actions CI.',

    track: 'software',

    technologies: [
      'Python',
      'Pytest',
      'GitHub Actions',
      'Caching'
    ],

    icon: 'Terminal',
    accent: '#4ade80',

    actions: [
      {
        label: 'GitHub repository',
        href: 'https://github.com/pretom26/weather-cli',
        kind: 'code'
      }
    ]
  }
]
