// Environment configuration for B2B Admin app
const DEFAULT_ORIGIN =
  typeof window !== "undefined" && window.location?.origin
    ? window.location.origin
    : "http://localhost:3000";

// In dev, prefer same-origin and rely on Vite proxy for /api + /socket.io.
// In prod, set VITE_API_BASE_URL to your backend (or keep same-origin behind a reverse proxy).
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_ORIGIN;

// Admin app configuration
export const ADMIN_CONFIG = {
  APP_NAME: 'AstroAI Admin',
  APP_VERSION: '1.0.0',
  
  // Dashboard refresh intervals (in milliseconds)
  DASHBOARD_REFRESH_INTERVAL: 30000, // 30 seconds
  ANALYTICS_REFRESH_INTERVAL: 60000, // 1 minute

  // Realtime dashboard updates (Socket.IO + polling fallback)
  REALTIME: {
    ENABLED: true,
    // Debounce bursty events into a single refresh
    REFRESH_DEBOUNCE_MS: 1200,
    // Extra safety polling even when socket is connected
    FALLBACK_POLL_MS: 30000
  },
  
  // Pagination defaults
  DEFAULT_PAGE_SIZE: 25,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  
  // Chart configurations
  CHART_COLORS: {
    primary: '#1976d2',
    secondary: '#dc004e',
    success: '#2e7d32',
    warning: '#ed6c02',
    error: '#d32f2f',
    info: '#0288d1'
  },
  
  // Data export limits
  MAX_EXPORT_RECORDS: 10000,
  
  // File upload limits
  MAX_FILE_SIZE: 10485760, // 10MB
  ALLOWED_FILE_TYPES: ['.csv', '.xlsx', '.json', '.pdf'],
  
  // Session management
  SESSION_TIMEOUT: 3600000, // 1 hour
  IDLE_WARNING_TIME: 300000, // 5 minutes before timeout
  
  // Admin permissions
  ROLES: {
    SUPER_ADMIN: 'super_admin',
    ADMIN: 'admin',
    MANAGER: 'manager',
    OPERATOR: 'operator'
  },
  
  // Feature flags for admin
  FEATURES: {
    USER_MANAGEMENT: true,
    AGENT_MANAGEMENT: true,
    FRAMEWORK_MANAGEMENT: true,
    ANALYTICS_DASHBOARD: true,
    SYSTEM_MONITORING: true,
    BACKUP_RESTORE: true,
    AUDIT_LOGS: true,
    API_MANAGEMENT: true
  }
};

// Environment-specific configurations
export const ENV_CONFIG = {
  development: {
    DEBUG_MODE: true,
    LOG_LEVEL: 'debug',
    MOCK_DATA: true
  },
  staging: {
    DEBUG_MODE: true,
    LOG_LEVEL: 'info',
    MOCK_DATA: false
  },
  production: {
    DEBUG_MODE: false,
    LOG_LEVEL: 'error',
    MOCK_DATA: false
  }
};

// Get current environment config
export const getCurrentEnvConfig = () => {
  const env = import.meta.env.MODE || 'development';
  return ENV_CONFIG[env] || ENV_CONFIG.development;
};

// API endpoints configuration
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/admin/refresh',
    PROFILE: '/api/auth/admin/profile'
  },
  
  // User management
  USERS: {
    LIST: '/api/admin/users',
    DETAIL: '/api/admin/users/:id',
    CREATE: '/api/admin/users',
    UPDATE: '/api/admin/users/:id',
    DELETE: '/api/admin/users/:id',
    BULK_ACTION: '/api/admin/users/bulk'
  },
  
  // Agent management
  AGENTS: {
    LIST: '/api/admin/agents',
    DETAIL: '/api/admin/agents/:id',
    CREATE: '/api/admin/agents',
    UPDATE: '/api/admin/agents/:id',
    DELETE: '/api/admin/agents/:id',
    ASSIGN_FRAMEWORKS: '/api/admin/agents/:id/frameworks'
  },
  
  // Framework management
  FRAMEWORKS: {
    LIST: '/api/admin/frameworks',
    DETAIL: '/api/admin/frameworks/:id',
    CREATE: '/api/admin/frameworks',
    UPDATE: '/api/admin/frameworks/:id',
    DELETE: '/api/admin/frameworks/:id',
    EVALUATE: '/api/admin/frameworks/:id/evaluate'
  },
  
  // Analytics and reporting
  ANALYTICS: {
    DASHBOARD: '/api/admin/dashboard',
    USAGE: '/api/admin/analytics/usage',
    USERS: '/api/admin/analytics/users',
    AGENTS: '/api/admin/analytics/agents',
    REVENUE: '/api/admin/analytics/revenue',
    EXPORT: '/api/admin/analytics/export'
  },
  
  // System management
  SYSTEM: {
    STATUS: '/api/admin/system/status',
    LOGS: '/api/admin/system/logs',
    BACKUP: '/api/admin/system/backup',
    RESTORE: '/api/admin/system/restore',
    SETTINGS: '/api/admin/system/settings'
  },

  // Token management
  TOKENS: {
    PACKAGES: '/api/admin/packages',
    PACKAGE_DETAIL: '/api/admin/packages/:id',
    TRANSACTIONS: '/api/admin/transactions',
    CREDIT_TOKENS: '/api/admin/users/:id/credit-tokens',
    DEBIT_TOKENS: '/api/admin/users/:id/debit-tokens'
  }
};

// Navigation menu configuration
export const NAVIGATION_MENU = [
  {
    id: 'dashboard',
    title: 'Business Dashboard',
    icon: 'DashboardIcon',
    path: '/',
    roles: ['super_admin', 'admin', 'manager', 'operator']
  },
  {
    id: 'legacy-dashboard',
    title: 'Knowledge Database',
    icon: 'StorageIcon',
    path: '/legacy-dashboard',
    roles: ['super_admin', 'admin', 'manager', 'operator']
  },
  {
    id: 'users',
    title: 'User Management',
    icon: 'PeopleIcon',
    path: '/users',
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    id: 'agents',
    title: 'Agent Management',
    icon: 'SmartToyIcon',
    path: '/agents',
    roles: ['super_admin', 'admin']
  },
  {
    id: 'frameworks',
    title: 'Frameworks',
    icon: 'AccountTreeIcon',
    path: '/frameworks',
    roles: ['super_admin', 'admin']
  },
  {
    id: 'agent-framework-mapping',
    title: 'Agent-Framework Mapping',
    icon: 'TimelineIcon',
    path: '/agent-framework-mapping',
    roles: ['super_admin', 'admin']
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: 'AnalyticsIcon',
    path: '/analytics',
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    id: 'revenue-analytics',
    title: 'Revenue Analytics',
    icon: 'MonetizationOnIcon',
    path: '/revenue-analytics',
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    id: 'tokens',
    title: 'Token Management',
    icon: 'TokenIcon',
    path: '/tokens',
    roles: ['super_admin', 'admin', 'manager']
  },
  {
    id: 'system',
    title: 'System',
    icon: 'SettingsIcon',
    path: '/system',
    roles: ['super_admin', 'admin']
  }
];

// Theme configuration
export const THEME_CONFIG = {
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0'
    },
    secondary: {
      main: '#dc004e',
      light: '#f48fb1',
      dark: '#9a0036'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600
    },
    h5: {
      fontWeight: 600
    },
    h6: {
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 8
  }
};
