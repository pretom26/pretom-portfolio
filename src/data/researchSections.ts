export type Visual =
  | 'brain'
  | 'lungs'
  | 'eye'
  | 'music'
  | 'protein'
  | 'voice'
  | 'city'
  | 'campus'
  | 'health'
  | 'terminal'
  | 'analytics'

export type ProjectLink = {
  label: string
  href: string
  primary?: boolean
}

export type Project = {
  id: string
  title: string
  subtitle: string
  description: string
  tags: string[]
  visual: Visual
  accent: string
  links?: ProjectLink[]
  cover?: string
  highlights?: string[]
  featured?: boolean
  note?: string
}

export type Section = {
  id: string
  number: string
  title: string
  eyebrow: string
  description: string
  projects: Project[]
}

// ============================================
// ALL RESEARCH AND PROJECT DATA
// ============================================

export const sections: Section[] = [
  {
    id: 'research-experience',
    number: '01',
    title: 'Research Experience',
    eyebrow: 'Completed undergraduate thesis',

    description:
      'Multimodal machine learning and healthcare-focused undergraduate research.',

    projects: [
      {
        id: 'neuroventura',
        title: 'NeuroVentura',
        subtitle: 'Undergraduate Thesis · Completed 2026',

        visual: 'brain',
        accent: '#8b5cf6',
        featured: true,

        description:
          'A Modern Approach to Predict Alzheimer’s Disease Risk and Progression Through Multimodal Machine Learning Models. Developed a late-fusion framework combining a frozen MONAI 3D DenseNet-121 MRI branch, XGBoost on MMSE, age and gender, and a residual MLP on a matched cohort.',

        highlights: [
          'Supervisor: Md. Saiful Bari Siddiqui',
          'Co-supervisor: Dr. Swakkhar Shatabda',
          'Completed at BRAC University'
        ],

        tags: [
          'MONAI',
          '3D DenseNet-121',
          'XGBoost',
          'PyTorch',
          'Multimodal ML'
        ],

        note:
          'Completed undergraduate thesis; no publication is claimed.'
      }
    ]
  },

  {
    id: 'machine-learning',
    number: '02',
    title: 'Machine Learning & AI',
    eyebrow: 'Academic and personal projects',

    description:
      'Computer vision, biological data analysis, neural networks, and AI-powered applications.',

    projects: [
      {
        id: 'lungcare',
        title: 'LungCare',
        subtitle: 'Lung Cancer Detection · Conference Project 2025',

        visual: 'lungs',
        accent: '#0ea5e9',

        description:
          'A deep learning pipeline for lung cancer subtype classification using histopathology images, including image preprocessing and prediction visualization. Associated with the International Biotechnology Conference 2025.',

        tags: [
          'Deep Learning',
          'Histopathology',
          'Computer Vision'
        ],

        note:
          'Conference-associated project; publication is not claimed.'
      },

      {
        id: 'retinopathy',
        title: 'Diabetic Retinopathy Severity Classification',
        subtitle: 'CSE427 · Machine Learning',

        visual: 'eye',
        accent: '#14b8a6',

        description:
          'Four-class diabetic retinopathy severity classification using ResNet50 transfer learning, class-weighted training, and Grad-CAM visualizations.',

        tags: [
          'ResNet50',
          'Transfer Learning',
          'Grad-CAM'
        ],

        links: [
          {
            label: 'View GitHub Repository',
            href:
              'https://github.com/pretom26/Automated-Diabetic-Retinopathy-Severity-Classification-Using-Retinal-Fundus-Images',
            primary: true
          }
        ]
      },

      {
        id: 'music-generation',
        title: 'Music Generation Using Unsupervised Learning',
        subtitle: 'CSE425 · Neural Networks',

        visual: 'music',
        accent: '#ec4899',

        description:
          'Compared LSTM autoencoder, VAE, and Transformer approaches using MAESTRO v3.0.0 MIDI files and piano-roll representations.',

        tags: [
          'LSTM',
          'VAE',
          'Transformer',
          'MIDI'
        ],

        links: [
          {
            label: 'View GitHub Repository',
            href:
              'https://github.com/pretom26/CSE425-Neural-Network-Project-Music-Generation-Using-Unsupervised-Learning',
            primary: true
          }
        ]
      },

      {
        id: 'mice-protein',
        title: 'Mice Protein Expression Classifier',
        subtitle: 'CSE422 · Machine Learning',

        visual: 'protein',
        accent: '#84cc16',

        description:
          'Machine learning classification workflows for mouse protein-expression data using preprocessing, feature engineering, and supervised learning algorithms.',

        tags: [
          'Python',
          'Biological Data',
          'Classification'
        ],

        links: [
          {
            label: 'Open Google Colab',
            href:
              'https://colab.research.google.com/drive/1lE0DurX6ReGAsOw1PTHVa3rryiqlcn3e',
            primary: true
          }
        ]
      },

      {
        id: 'pretbuddy',
        title: 'PretBuddy — AI Voice Assistant',
        subtitle: 'Personal Project',

        visual: 'voice',
        accent: '#a78bfa',

        description:
          'A real-time Python AI voice assistant using AssemblyAI, Groq-powered web search, and ElevenLabs.',

        tags: [
          'Python',
          'AssemblyAI',
          'Groq',
          'ElevenLabs'
        ],

        links: [
          {
            label: 'View GitHub Repository',
            href:
              'https://github.com/pretom26/PretBuddy_Realtime_AI_Chat_Voice_Assistant',
            primary: true
          }
        ]
      }
    ]
  },

  {
    id: 'software-engineering',
    number: '03',
    title: 'Software Engineering',
    eyebrow: 'Web applications and developer tools',

    description:
      'Full-stack platforms, healthcare software, and tested Python developer tools.',

    projects: [
      {
        id: 'abar-nosto',
        title: 'Abar Nosto!',
        subtitle: 'CSE471 · MERN · Deployed Application',

        visual: 'city',
        accent: '#f59e0b',

        description:
          'A community issue monitoring platform featuring issue reporting, an activity feed, a reputation system, offline drafts, and administrative tools. Deployed on Vercel.',

        tags: [
          'MongoDB',
          'Express',
          'React',
          'Node.js'
        ],

        links: [
          {
            label: 'Open Live Application',
            href:
              'https://abar-nosto-a-community-issue-monito.vercel.app/login',
            primary: true
          }
        ]
      },

      {
        id: 'student-hub',
        title: 'BRACU Student Hub',
        subtitle: 'CSE470 · Software Engineering',

        visual: 'campus',
        accent: '#6366f1',

        description:
          'A MERN-based academic platform for resources, exam deadlines, calendar features, faculty reviews, and administrator-led content management.',

        tags: [
          'MERN',
          'React',
          'MongoDB'
        ],

        links: [
          {
            label: 'View Team Repository',
            href:
              'https://github.com/sora-rara/bracu-student-hub',
            primary: true
          }
        ]
      },

      {
        id: 'aidtrack',
        title: 'AidTrack',
        subtitle: 'CSE370 · Database Management',

        visual: 'health',
        accent: '#f43f5e',

        description:
          'A database-backed healthcare management platform for appointments, patient records, and doctor–patient communication using PHP, HTML, and CSS.',

        tags: [
          'PHP',
          'HTML',
          'CSS',
          'Databases'
        ]
      },

      {
        id: 'weather-cli',
        title: 'Weather CLI',
        subtitle: 'Python Package · Personal Project',

        visual: 'terminal',
        accent: '#22c55e',

        description:
          'A typed Python command-line application featuring TTL caching, rich terminal output, pytest tests with 94% reported coverage, and GitHub Actions CI.',

        tags: [
          'Python',
          'Pytest',
          'GitHub Actions',
          'Caching'
        ],

        links: [
          {
            label: 'View GitHub Repository',
            href:
              'https://github.com/pretom26/weather-cli',
            primary: true
          }
        ]
      }
    ]
  },

  {
    id: 'industry-project',
    number: '04',
    title: 'Professional ML Project',
    eyebrow: 'FlyRank AI · July–October 2026',

    description:
      'Practical machine learning, search analytics, and leakage-aware model evaluation.',

    projects: [
      {
        id: 'flyrank',
        title: 'Google Search Ranking & Discoverability',
        subtitle:
          'FlyRank AI · Machine Learning Engineering Internship',

        visual: 'analytics',
        accent: '#38bdf8',
        featured: true,

        description:
          'A content-opportunity scoring capstone using approximately 30,000 Google Search Console and GA4 records. Applied data wrangling, embeddings, clustering, and opportunity modeling, and corrected overly optimistic evaluation using client-grouped train/test splits.',

        highlights: [
          'Initial Precision@10: 0.70',
          'Leakage-aware out-of-sample Precision@10: 0.40',
          'Capstone accepted by the lead track mentor'
        ],

        tags: [
          'Machine Learning',
          'Embeddings',
          'Clustering',
          'Evaluation'
        ],

        links: [
          {
            label: 'View Internship Capstone',
            href:
              'https://github.com/pretom26/ml_internship_flyrankAI',
            primary: true
          }
        ]
      }
    ]
  }
]
