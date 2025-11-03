import {
  Send as SendIcon,
  Psychology as PsychologyIcon,
  Person as PersonIcon,
  AutoAwesome as MagicIcon,
  Schedule as ScheduleIcon,
  Favorite as LoveIcon,
  Work as CareerIcon,
  HealthAndSafety as HealthIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  History as HistoryIcon,
  Edit as EditIcon,
  Archive as ArchiveIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon,
  Description as DescriptionIcon,
  Timeline as TimelineIcon,
  Insights as InsightsIcon,
  DataUsage as DataUsageIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon,
  AccountTree as AccountTreeIcon,
  QuestionAnswer as QuestionAnswerIcon,
  TouchApp as TouchAppIcon,
  Favorite,
  Work,
  Menu as MenuIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
const agentLoaderMessages = {
  general: [
    { text: "Consulting the cosmic energies...", icon: <PsychologyIcon /> },
    { text: "Reading your planetary positions...", icon: <StarIcon /> },
    { text: "Analyzing your birth chart wisdom...", icon: <MagicIcon /> },
    { text: "Interpreting celestial influences...", icon: <InsightsIcon /> }
  ],
  marriage: [
    { text: "Searching for your soulmate in the stars...", icon: <LoveIcon /> },
    { text: "Reading Venus for love predictions...", icon: <Favorite /> },
    { text: "Consulting the 7th house for marriage timing...", icon: <ScheduleIcon /> },
    { text: "Analyzing relationship compatibility...", icon: <PersonIcon /> }
  ],
  career: [
    { text: "Mapping your professional destiny...", icon: <CareerIcon /> },
    { text: "Consulting Mercury for career guidance...", icon: <TrendingUpIcon /> },
    { text: "Analyzing your 10th house for success...", icon: <Work /> },
    { text: "Calculating wealth and growth potential...", icon: <DataUsageIcon /> }
  ],
  health: [
    { text: "Scanning your vitality indicators...", icon: <HealthIcon /> },
    { text: "Reading planetary health influences...", icon: <PersonIcon /> },
    { text: "Consulting the 6th house for wellness...", icon: <MagicIcon /> },
    { text: "Analyzing body constitution patterns...", icon: <InsightsIcon /> }
  ],
  timing: [
    { text: "Calculating auspicious moments...", icon: <ScheduleIcon /> },
    { text: "Reading the cosmic clock for you...", icon: <TimelineIcon /> },
    { text: "Finding your perfect timing windows...", icon: <StarIcon /> },
    { text: "Consulting planetary transits...", icon: <RefreshIcon /> }
  ]
};

const suggestionQuestions = {
  general: [
    {
      question: "What does my birth chart reveal about my life purpose?",
      description: "Discover your soul's mission and life direction through planetary analysis",
      category: "Life Purpose",
      icon: <StarIcon />
    },
    {
      question: "What are my strengths according to my chart?",
      description: "Identify your natural talents and abilities from planetary positions",
      category: "Strengths",
      icon: <TrendingUpIcon />
    },
    {
      question: "What challenges should I be aware of?",
      description: "Understand potential obstacles and how to overcome them",
      category: "Challenges",
      icon: <InfoIcon />
    },
    {
      question: "What is my current dasha period indicating?",
      description: "Learn about your current planetary period and its effects",
      category: "Current Period",
      icon: <TimelineIcon />
    }
  ],
  marriage: [
    {
      question: "When will I get married?",
      description: "Timing predictions for marriage based on your chart",
      category: "Timing",
      icon: <ScheduleIcon />
    },
    {
      question: "What kind of spouse will I have?",
      description: "Characteristics and nature of your future life partner",
      category: "Partner Analysis",
      icon: <PersonIcon />
    },
    {
      question: "Will it be love or arranged marriage?",
      description: "Predictions about the nature of your marriage",
      category: "Marriage Type",
      icon: <LoveIcon />
    },
    {
      question: "How will be my married life?",
      description: "Overall happiness and harmony in married life",
      category: "Marital Happiness",
      icon: <Favorite />
    }
  ],
  career: [
    {
      question: "What career suits me best?",
      description: "Identify the most suitable profession based on your chart",
      category: "Career Choice",
      icon: <Work />
    },
    {
      question: "When will I get a job promotion?",
      description: "Timing for career advancement and growth",
      category: "Career Growth",
      icon: <TrendingUpIcon />
    },
    {
      question: "Should I change my job?",
      description: "Guidance on job changes and career transitions",
      category: "Job Change",
      icon: <EditIcon />
    },
    {
      question: "Is business or job better for me?",
      description: "Compare entrepreneurship vs employment for your chart",
      category: "Business vs Job",
      icon: <PsychologyIcon />
    }
  ],
  health: [
    {
      question: "What health issues should I be careful about?",
      description: "Potential health concerns indicated by your chart",
      category: "Health Risks",
      icon: <InfoIcon />
    },
    {
      question: "How is my health in the current period?",
      description: "Current health trends and planetary influences",
      category: "Current Health",
      icon: <HealthIcon />
    },
    {
      question: "What remedies can improve my health?",
      description: "Astrological remedies for better health and vitality",
      category: "Health Remedies",
      icon: <MagicIcon />
    },
    {
      question: "Which body parts need extra care?",
      description: "Specific body parts that require attention based on planets",
      category: "Body Care",
      icon: <PersonIcon />
    }
  ],
  timing: [
    {
      question: "When is the best time to start a new venture?",
      description: "Auspicious timing for new business or projects",
      category: "New Ventures",
      icon: <StarIcon />
    },
    {
      question: "What are my lucky periods this year?",
      description: "Most favorable times for important decisions",
      category: "Lucky Periods",
      icon: <TrendingUpIcon />
    },
    {
      question: "When will my difficult phase end?",
      description: "Timeline for challenging periods to conclude",
      category: "Difficult Phases",
      icon: <TimelineIcon />
    },
    {
      question: "What does my current dasha indicate?",
      description: "Detailed analysis of your current planetary period",
      category: "Current Dasha",
      icon: <ScheduleIcon />
    }
  ]
};

export { agentLoaderMessages, suggestionQuestions };