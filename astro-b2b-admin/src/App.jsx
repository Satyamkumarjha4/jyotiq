import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, createTheme, CssBaseline, ThemeProvider, Snackbar, Alert } from '@mui/material';

// Layout Components
import AdminLayout from './components/layout/AdminLayout';
import LoadingScreen from './components/LoadingScreen';
import AuthModal from './components/auth/AuthModal';
// Pages
import AdminDashboard from './pages/AdminDashboard';
import LandingPage from './pages/LandingPage';
import UserManagement from './pages/UserManagement';
import AgentManagement from './pages/AgentManagement';
// import FrameworkManagement from './pages/FrameworkManagement';
import FrameworkDetail from './pages/FrameworkDetail';
import FrameworkEdit from './pages/FrameworkEdit';
import PlanAwareFrameworkRouter from './pages/PlanAwareFrameworkRouter';
import RuleFrameworkMapping from './pages/RuleFrameworkMapping';
import AgentFrameworkMapping from './pages/AgentFrameworkMapping';
import ThinkingProcessVisualization from './pages/ThinkingProcessVisualization';
import AdminChatInterface from './pages/AdminChatInterface';
import Analytics from './pages/Analytics';
import RevenueAnalytics from './pages/RevenueAnalytics';
import TokenManagement from './pages/TokenManagement';
import SystemSettings from './pages/SystemSettings';
import RulesList from './pages/RulesList';
import RuleDetail from './pages/RuleDetail';
import SearchPage from './pages/SearchPage';
import ValidationDashboard from './pages/ValidationDashboard';
import AgentTesting from './pages/AgentTesting';
import PptxProcessor from './pages/PptxProcessor';
import ProcessedRulesList from './pages/ProcessedRulesList';
import ProcessedFrameworksList from './pages/ProcessedFrameworksList';
import FrameworkEvaluationDashboard from './pages/FrameworkEvaluationDashboard';
import MigrationPage from './pages/MigrationPage';
import PlanManagement from './pages/PlanManagement';

// Service Pages
import AIAgentsPage from './pages/AIAgentsPage';
import AnalysisFrameworksPage from './pages/AnalysisFrameworksPage';
import FrameworkAnalysisPage from './pages/FrameworkAnalysisPage';
import BusinessAnalyticsPage from './pages/BusinessAnalyticsPage';
import ClientManagementPage from './pages/ClientManagementPage';
import LegalCompliancePage from './pages/LegalCompliancePage';
import PricingPage from './pages/PricingPage';

// Showcase Pages (Public - No Login Required)
import AIAgentShowcasePage from './pages/AIAgentShowcase';
import FrameworkShowcasePage from './pages/FrameworkShowcase';
import ClientManagementShowcasePage from './pages/ClientManagementShowcase';
import CertificationProgramPage from './pages/CertificationProgram';
import AstrologerToolsPage from './pages/AstrologerTools';
import DocumentationPage from './pages/Documentation';

// Services and Context
import { adminAuthService } from './services/adminAuthService';
import { AdminUserProvider } from './contexts/AdminUserContext';
import { ADMIN_CONFIG, THEME_CONFIG } from './config';
import FrameworksList from './pages/FrameworksList';

// Admin Review Components
import AdminReviewDashboard from './pages/AdminReview/AdminReviewDashboard';
import UserDetailView from './pages/AdminReview/UserDetailView';
import ChatReviewComponent from './pages/AdminReview/ChatReviewComponent';
import AdminThinkingProcessViewer from './pages/AdminReview/AdminThinkingProcessViewer';
import ThinkingProcessViewer from './pages/ThinkingProcessViewerDetailed';
import AstrologyKnowledgeBase from './pages/AstrologyKnowledgeBase';
import RawInputForm from './pages/RawInputForm';
import ContactPage from './pages/ContactPage';

// Thinking Process Components
// import ThinkingProcessViewer from './pages/ThinkingProcess/ThinkingProcessViewer';

// Create admin theme
const adminTheme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#dc004e',
      light: '#f48fb1',
      dark: '#9a0036',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    success: {
      main: '#2e7d32',
      light: '#4caf50',
      dark: '#1b5e20',
    },
    error: {
      main: '#d32f2f',
      light: '#ef5350',
      dark: '#c62828',
    },
    warning: {
      main: '#ed6c02',
      light: '#ff9800',
      dark: '#e65100',
    },
    info: {
      main: '#0288d1',
      light: '#03a9f4',
      dark: '#01579b',
    },
    text: {
      primary: '#1a202c',
      secondary: '#718096',
    },
    divider: '#e2e8f0',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px 0 rgb(0 0 0 / 0.06)',
          border: '1px solid #e2e8f0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          width: '100%',
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #e2e8f0',
          },
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f8fafc',
            borderBottom: '2px solid #e2e8f0',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 600,
            color: '#374151',
          },
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          width: '100%',
          maxWidth: 'none !important', // Override all maxWidth constraints
          padding: 0,
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'info' });

  // Add global styles for full width
  React.useEffect(() => {
    const globalStyles = `
      * {
        box-sizing: border-box;
      }
      html, body, #root {
        width: 100%;
        margin: 0;
        padding: 0;
        overflow-x: hidden;
      }
    `;

    const styleSheet = document.createElement("style");
    styleSheet.innerText = globalStyles;
    document.head.appendChild(styleSheet);

    return () => {
      document.head.removeChild(styleSheet);
    };
  }, []);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Setup token expiration callback
        adminAuthService.setTokenExpirationCallback(() => {
          setSessionExpiredMessage(true);
          setUser(null);
          setAuthModalOpen(true);
        });

        // Check for existing admin session
        const savedUser = adminAuthService.getCurrentUser();
        console.log('Saved User:', savedUser);
        // savedUser.role = 'admin'
        if (savedUser) {
          // Verify if user has admin privileges
          if (savedUser.role && ['super_admin', 'admin', 'manager', 'operator'].includes(savedUser.role)) {
            setUser(savedUser);
          } else {
            // User doesn't have admin privileges
            adminAuthService.logout();
            showNotification('Access denied. Admin privileges required.', 'error');
            setAuthModalOpen(true);
          }
        }
      } catch (error) {
        console.error('Error initializing admin app:', error);
        showNotification('Failed to initialize application. Please refresh the page.', 'error');
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Handle successful login
  const handleLogin = (userData) => {
    // Verify admin role
    userData.role = 'admin'; // Default to 'admin' if role is missing
    if (!userData.role) {
      console.log('User role:', userData.role);
      showNotification('Accesdds denied. Admin privileges required.', 'error');
      return;
    }

    setUser(userData);
    setAuthModalOpen(false);
    setSessionExpiredMessage(false);
    showNotification(`Welcome back, ${userData.name || userData.userName}!`, 'success');
  };

  // Handle logout
  const handleLogout = () => {
    adminAuthService.logout();
    setUser(null);
    showNotification('You have been logged out successfully', 'info');
  };

  // Handle auth modal close
  const handleAuthModalClose = () => {
    if (user) {
      setAuthModalOpen(false);
    }
    setSessionExpiredMessage(false);
  };

  // Show notification
  const showNotification = (message, severity = 'info') => {
    setNotification({ open: true, message, severity });
  };

  // Handle notification close
  const handleNotificationClose = () => {
    setNotification({ ...notification, open: false });
  };

  // Protected route wrapper with role checking
  const ProtectedRoute = ({ children, requiredRoles = [] }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }

    if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
      console.log('User role:', user.role);
      console.log('Access denied');
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Alert severity="error">
            Access denied. You don't have permission to view this page.
          </Alert>
        </Box>
      );
    }

    return children;
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider theme={adminTheme}>
      <CssBaseline />
      <AdminUserProvider value={{ user, setUser, showNotification }}>
        <Router>

          <Box sx={{ width: '100%', minHeight: '100vh' }}>
            {user ? (
              <AdminLayout user={user} onLogout={handleLogout}>
                <Routes>
                  {/* Main Admin Dashboard */}
                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/input" element={
                    <ProtectedRoute>
                      <RawInputForm />
                    </ProtectedRoute>
                  } />
                  {/* Astrology Knowledge Base */}
                  <Route
                    path="/astrology-knowledge-base"
                    element={
                      <ProtectedRoute>
                        <AstrologyKnowledgeBase />
                      </ProtectedRoute>
                    }
                  />

                  {/* User Management */}
                  <Route
                    path="/users"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin', 'manager']}>
                        <UserManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/thinking-process/:messageId"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <ThinkingProcessViewer />
                      </ProtectedRoute>
                    }
                  />
                  {/* Agent Management */}
                  <Route
                    path="/agents"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <AgentManagement />
                      </ProtectedRoute>
                    }
                  />

                  {/* Framework Management */}
                  <Route
                    path="/frameworks"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <FrameworksList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/frameworks/:id"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <PlanAwareFrameworkRouter />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/frameworks/:id/edit"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <FrameworkEdit />
                      </ProtectedRoute>
                    }
                  />

                  {/* Rule-Framework Mapping */}
                  <Route
                    path="/rule-mapping"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <RuleFrameworkMapping />
                      </ProtectedRoute>
                    }
                  />

                  {/* Agent-Framework Mapping */}
                  <Route
                    path="/agent-framework-mapping"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <AgentFrameworkMapping />
                      </ProtectedRoute>
                    }
                  />

                  {/* Thinking Process Visualization */}
                  <Route
                    path="/thinking-process-viz/:sessionId?"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <ThinkingProcessVisualization />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Chat Testing */}
                  <Route
                    path="/admin-chat"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <AdminChatInterface />
                      </ProtectedRoute>
                    }
                  />

                  {/* Analytics */}
                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin', 'manager']}>
                        <Analytics />
                      </ProtectedRoute>
                    }
                  />

                  {/* Revenue Analytics */}
                  <Route
                    path="/revenue-analytics"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin', 'manager']}>
                        <RevenueAnalytics />
                      </ProtectedRoute>
                    }
                  />

                  {/* Token Management */}
                  <Route
                    path="/tokens"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin', 'manager']}>
                        <TokenManagement />
                      </ProtectedRoute>
                    }
                  />

                  {/* System Settings */}
                  {/* <Route
                    path="/system"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <SystemSettings />
                      </ProtectedRoute>
                    }
                  /> */}

                  {/* Rules Management */}
                  <Route
                    path="/rules"
                    element={
                      <ProtectedRoute>
                        <RulesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/rules/:id"
                    element={
                      <ProtectedRoute>
                        <RuleDetail />
                      </ProtectedRoute>
                    }
                  />

                  {/* Search and Tools */}
                  <Route
                    path="/search"
                    element={
                      <ProtectedRoute>
                        <SearchPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Validation and Testing */}
                  <Route
                    path="/validation-dashboard"
                    element={
                      <ProtectedRoute>
                        <ValidationDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/agent-testing"
                    element={
                      <ProtectedRoute>
                        <AgentTesting />
                      </ProtectedRoute>
                    }
                  />

                  {/* Framework Evaluation */}
                  <Route
                    path="/framework-evaluation"
                    element={
                      <ProtectedRoute>
                        <FrameworkEvaluationDashboard />
                      </ProtectedRoute>
                    }
                  />
                  {/* <Route
                    path="/evaluation-results/:evaluationId"
                    element={
                      <ProtectedRoute>
                        <Detailed />
                      </ProtectedRoute>
                    }
                  /> */}

                  {/* Data Processing */}
                  <Route
                    path="/pptx-processor"
                    element={
                      <ProtectedRoute>
                        <PptxProcessor />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/processed-rules"
                    element={
                      <ProtectedRoute>
                        <ProcessedRulesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/processed-frameworks"
                    element={
                      <ProtectedRoute>
                        <ProcessedFrameworksList />
                      </ProtectedRoute>
                    }
                  />

                  {/* Migration Tools */}
                  <Route
                    path="/migrate-frameworks"
                    element={
                      <ProtectedRoute requiredRoles={['super_admin', 'admin']}>
                        <MigrationPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Plan Management */}
                  <Route
                    path="/plan-management"
                    element={
                      <ProtectedRoute>
                        <PlanManagement />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Review Tools */}
                  <Route
                    path="/admin-review"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <AdminReviewDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-review/users/:userId"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <UserDetailView />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-review/chat-reviews/:sessionId"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <ChatReviewComponent />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-review/chat-reviews/:sessionId/:mode"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <ChatReviewComponent />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-review/thinking-process-reviews/:thinkingProcessId"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <AdminThinkingProcessViewer />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-review/thinking-process-reviews/:thinkingProcessId/:mode"
                    element={
                      <ProtectedRoute requiredRoles={['admin', 'super_admin']}>
                        <AdminThinkingProcessViewer />
                      </ProtectedRoute>
                    }
                  />

                  {/* General Thinking Process Viewer */}
                  {/* <Route
                    path="/thinking-process/:messageId"
                    element={
                      <ProtectedRoute>
                        <ThinkingProcessViewer />
                      </ProtectedRoute>
                    }
                  /> */}

                  {/* Catch-all route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AdminLayout>
            ) : (
              <Routes>
                <Route
                  path="/landing"
                  element={<LandingPage />}
                />

                {/* Public Showcase Pages - No Login Required */}
                <Route
                  path="/ai-agents-showcase"
                  element={<AIAgentShowcasePage />}
                />
                <Route
                  path="/contact"
                  element={<ContactPage />}
                />
                <Route
                  path="/frameworks-showcase"
                  element={<FrameworkShowcasePage />}
                />
                <Route
                  path="/client-management-showcase"
                  element={<ClientManagementShowcasePage />}
                />
                <Route
                  path="/certification"
                  element={<CertificationProgramPage />}
                />
                <Route
                  path="/astrologer-tools"
                  element={<AstrologerToolsPage />}
                />
                <Route
                  path="/docs"
                  element={<DocumentationPage />}
                />

                {/* Old Protected Pages (kept for backward compatibility) */}
                <Route
                  path="/ai-agents"
                  element={<AIAgentsPage />}
                />
                <Route
                  path="/analysis-frameworks"
                  element={<AnalysisFrameworksPage />}
                />
                <Route
                  path="/framework-analysis"
                  element={<FrameworkAnalysisPage />}
                />
                <Route
                  path="/business-analytics"
                  element={<BusinessAnalyticsPage />}
                />
                <Route
                  path="/client-management"
                  element={<ClientManagementPage />}
                />
                <Route
                  path="/legal-compliance"
                  element={<LegalCompliancePage />}
                />
                <Route
                  path="/pricing"
                  element={<PricingPage />}
                />
                <Route
                  path="/login"
                  element={<AuthModal open={true} onLogin={handleLogin} />}
                />
                <Route path="*" element={<Navigate to="/landing" replace />} />
              </Routes>
            )}
          </Box>

          {/* Session Expiration Notification */}
          <Snackbar
            open={sessionExpiredMessage}
            autoHideDuration={6000}
            onClose={() => setSessionExpiredMessage(false)}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert
              onClose={() => setSessionExpiredMessage(false)}
              severity="warning"
              sx={{ width: '100%' }}
            >
              Your session has expired. Please login again to continue.
            </Alert>
          </Snackbar>

          {/* General Notifications */}
          <Snackbar
            open={notification.open}
            autoHideDuration={4000}
            onClose={handleNotificationClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert
              onClose={handleNotificationClose}
              severity={notification.severity}
              sx={{ width: '100%' }}
            >
              {notification.message}
            </Alert>
          </Snackbar>

          {/* Auth Modal */}
          <AuthModal
            open={authModalOpen && !user}
            onClose={handleAuthModalClose}
            onLogin={handleLogin}
          />
        </Router>
      </AdminUserProvider>
    </ThemeProvider >
  );
}

export default App;
