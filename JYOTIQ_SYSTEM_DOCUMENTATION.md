# Jyotiq Platform – System Documentation

This document summarizes the work across the repository with emphasis on:
- b2b_components (backend API, B2B Admin app, B2C web app)
- n1_astro_collector/astroraag_mobile (Flutter mobile app)

It explains the end‑to‑end data/knowledge flow, authentication, core modules, stakeholder workflows, and the tech stack. Details are derived from the .md files and source code in this repository.


## 1) High‑level System Overview

Jyotiq is an AI‑assisted astrology platform. It combines:
- Knowledge extraction from raw sources (rules/frameworks)
- Vector search over a Pinecone index
- Agentic prompting (Gemini/GPT) for analysis
- Domain astrology computation (kundali, dasha, transits, yogas)
- Multi‑surface delivery (B2B Admin, B2C Web, Mobile)

Monorepo highlights:
- b2b_components/
  - b2b-backend: Node/Express API with models, routes, services, scripts
  - astro-b2b-admin: React (Vite + MUI) admin UI
  - astro-b2c-webapp: React (Vite + MUI) consumer UI
- n1_astro_collector/astroraag_mobile: Flutter mobile app
- PyJHora: Python engine for Vedic astrology calculations (used in other contexts and as reference for algorithms/assets)
- generic-ai-agent-framework: Minimal reference service for knowledge extraction and agents


## 2) End‑to‑End Main Flow of Logic

The core platform loop from raw data to AI output:

1. Raw Knowledge ➜ Frameworks & Rules
   - Source files (e.g., PPTX/Docs) are parsed server‑side (b2b-backend scripts like processPptxFolder.js; also knowledge import in generic-ai-agent-framework) to extract structured “frameworks” and “rules”.
   - Persisted in MongoDB via models/ (AnalysisFramework, AstrologyRule, etc.).

2. Vectorization & Indexing (Pinecone)
   - Text chunks from frameworks/rules are embedded and upserted to Pinecone using services/vectorService.js and scripts/pineconeIndexCreation.js.
   - Index metadata links each vector back to frameworks, rules, and versioning.

3. Query & Retrieval (Chat/Analysis)
   - User starts a session (web or mobile). Input includes user profile and/or birth details for charts.
   - Retrieval: vectorService performs semantic search over Pinecone using the user query + context (selected agent, requested feature), returning top‑k rule/framework chunks.

4. Agentic Reasoning (LLM)
   - planRouterService selects a plan/strategy (Plan A/B/C) based on request, subscription, and admin settings.
   - aiAgentService orchestrates prompts using llmService with templates in llmServices/promptTemplates.mjs and/or provider bridges (Gemini/OpenAI).
   - The LLM composes the astrological response, grounded by retrieved rule/framework context.

5. Astrology Computation
   - kundaliService.js and dashaTimingService.js compute domain‑specific values (natal chart, divisional charts, dashas, transits) from DOB/TOB/place.
   - Results inform summarization and specific interpretations; combined with rule‑based findings (e.g., yogas, strengths) to tailor outputs.

6. Output & Logging
   - streamService.js enables streaming token outputs; ThinkingProcessLogger.js records internal steps for review.
   - Reports/pdfs can be generated (reportService.js). Responses surface in Admin/B2C web and mobile UIs.


## 3) b2b_components – Backend (b2b-backend)

Structure (key folders):
- config/ (database.js)
- models/ (Mongoose: Agent, AnalysisFramework, AstrologyRule, User, TokenBalance, TokenPackage, TokenTransaction, Report, ChatSession, Validation*…)
- routes/ (authRoutes, agentRoutes, chatRoutes, frameworkRoutes, ruleRoutes, evaluationRoutes, adminReviewRoutes, subscriptionRoutes, simpleChatRoutes, thinkingProcessRoutes, etc.)
- controllers/ (e.g., frameworkController, rawInputController, reportController, ruleController, searchController, validationController)
- services/ (aiAgentService, planRouterService, planBService, planCService, llmService, openaiService, vectorService, kundaliService, dashaTimingService, frameworkEvaluationService, reportService, tokenService, subscriptionService, streamService, webappIntegration, backendCacheService, sessionService, utilityService)
- middleware/ (auth.js, tokenAuth.js, messageFilter.js in variant)
- scripts/ (seeders and utilities: seedAgents, seedDefaultAgents, initTokenPackages, migrateExistingFrameworks, pineconeIndexCreation, requestDashaData, testAgentSystem, testSemanticSearch, etc.)
- server.js (app bootstrapping)

Important flows and endpoints (derived from docs):
- Auth: /api/auth/register, /api/auth/login, JWT issued; tokenAuth verifies Authorization: Bearer.
- Agents: /api/agents, /api/agents/available, /api/admin/seed-agents.
- Frameworks/Rules: /api/frameworks, /api/rules (+ rule‑framework mapping and plan‑aware configs).
- Chat: /api/chat/message, /api/chat/message/stream; Simple chat at /api/simple-chat/*.
- Thinking Process: /api/thinking-process/message/:messageId; admin review routes expose per‑message reasoning when enabled.
- Token System (see API_REFERENCE.md, TOKEN_PURCHASE_TESTING.md, INTEGRATION_SUMMARY.md):
  - Balance/Packages: GET /api/chat/tokens/balance, GET /api/chat/tokens/packages
  - Purchase/Create: POST /api/chat/tokens/purchase, POST /api/chat/tokens/create-order (with Razorpay paths where enabled)
  - History: GET /api/chat/tokens/history?page=&limit=
  - API Keys: GET/POST/DELETE /api/chat/api-keys…
- Evaluation/Validation: /api/evaluation/*, /api/validation/* endpoints and dataset uploads under uploads/evaluation/.

Compute layer specifics:
- kundaliService.js: generates charts from user DOB/TOB/place inputs; produces houses, planetary positions, divisional charts as features for interpretation.
- dashaTimingService.js: computes dashas/timelines; transits and tajaka where applicable.
- These outputs are merged with LLM reasoning and rule retrieval to produce user‑facing guidance.

Plan routing and prompting:
- planRouterService selects between tiered logic (Plan A/B/C) per user plan and admin configuration.
- aiAgentService binds vector context, chart outputs, and prompt templates (llmServices/promptTemplates.mjs) and invokes llmService/openaiService.
- ThinkingProcessLogger records stages to Mongo for admin audit.


## 4) b2b_components – Admin (astro-b2b-admin)

Tech: React + Vite + MUI.
Key pages (from src/pages/*):
- AdminDashboard, AgenticDashboard, Analytics
- FrameworksList, FrameworkDetail, FrameworkEdit, FrameworkEvaluationDashboard
- RulesList, RuleDetail, RuleFrameworkMapping
- AdminAgentManagement, AgentManagement, AgentSelection, AIAgentsPage
- AdminReview: AdminReviewDashboard, AdminThinkingProcessViewer, ChatReviewComponent, UserDetailView
- ValidationDashboard, ProcessedFrameworksList, ProcessedRulesList, ProcessingHistory
- ChatInterface and AdminChatInterface (LLM tests), AIAgentShowcase
- Plan management: PlanManagement, TokenManagement, TokenPurchase
- SystemSettings, Documentation, MigrationPage

Common data flow:
- AuthContext/AdminUserContext manage login state and permissions.
- services/adminApiService.js, adminAuthService.js, api.js handle REST calls to backend routes.
- Visualizers (ThinkingProcessVisualization) render logged agent reasoning for QA.


## 5) b2b_components – B2C Web (astro-b2c-webapp)

Tech: React + Vite + MUI; routes in src/pages/*.
Representative features:
- Auth flow: Login/Register; contexts/UserContext; services/authService.js.
- ChatInterface with streaming and session history; TokenPurchase flow; UserProfile.
- KundaliViewer for charts; Dashboard; Terms/Privacy; PaymentSuccess/Failure.
- Visual/UI elements: Loading screens, theme components, and shared Navbar/Footer.

Integration:
- Uses backend /api/auth/* for login; stores JWT; calls /api/chat/* for conversations.
- Token purchase via services/paymentService.js + backend token routes.


## 6) Mobile App – n1_astro_collector/astroraag_mobile

Tech: Flutter (Dart) with Provider pattern and screens/*.
Notable modules (lib/):
- services/: api_service.dart, auth_service.dart, chat_service.dart, kundali_service.dart, report_service.dart, wallet_service.dart, storage_service.dart, razorpay_service.dart
- providers/: auth_provider.dart, chat_provider.dart, kundali_provider.dart, wallet_provider.dart
- screens/:
  - auth/: login/register/OTP flows
  - chat/: chat_screen.dart (streaming chat + downloaded_reports_screen)
  - wallet/: token purchase (wallet_screen.dart) with widgets for card, transaction list; Razorpay integration
  - kundali/: kundali_screen.dart to capture DOB/TOB/place and show charts
  - home/dashboard/more/profile: main navigation
- widgets/: reusable UI (loading overlays, agent selectors, charts, etc.)

Mobile flows:
- Login: hits backend /api/auth/login; stores JWT securely; initializes user/token state.
- Chat: sends messages to /api/chat/message(/stream). Shows agent messages (see AGENT_MESSAGES_REFERENCE.md) and anims.
- Tokens: displays balance/history via tokens endpoints; purchases using Razorpay test/production keys.
- Kundali: collects birth details, requests chart/dasha from backend, renders results.

Assets:
- Required images listed in REQUIRED_IMAGES.md and bundled under assets/images/.


## 7) Authentication and Session Model

- User registration/login via /api/auth/register and /api/auth/login.
- Passwords hashed (bcryptjs); JWT issued on login.
- tokenAuth middleware validates tokens on protected routes; roles determine access (admin vs. user).
- Frontends (web, mobile) store the token and attach Authorization: Bearer in requests.
- Optional API key issuance for server‑to‑server usage under /api/chat/api-keys.


## 8) Token & Billing System (Web + Mobile)

- Models: TokenBalance, TokenTransaction, TokenPackage.
- Key routes: balance, packages, create‑order (Razorpay), purchase, history, API key management.
- Admin can seed/update packages (scripts/initTokenPackages.js) and inspect transactions.
- Rate limits and error semantics documented in API_REFERENCE.md and TOKEN_PURCHASE_TESTING.md.


## 9) Stakeholder Workflows

- Platform Admin
  - Manage agents, frameworks, and rules (creation, mapping, plan‑aware configs)
  - Review thinking process, sessions, and analytics; validate frameworks on datasets
  - Set token packages, subscription policies, and system settings

- B2B Admin (client organizations)
  - Configure which agents/features are exposed to end users
  - Upload raw inputs (PPTX/Docs) for knowledge ingestion and test results
  - Monitor usage, token consumption, and evaluation dashboard

- B2C User (end customer)
  - Register/login, purchase tokens, initiate chats
  - Provide birth details to compute kundali/dasha/transits and get AI‑grounded interpretations
  - View/download reports and history


## 10) Technology & Frameworks

- Backend: Node.js, Express, Mongoose/MongoDB, Socket.IO; provider SDKs (OpenAI, Google Generative AI), Pinecone vector DB
- Frontend (web): React + Vite + MUI; context/state management; Axios
- Mobile: Flutter (Dart), Provider; Razorpay integration
- Knowledge/Agents: promptTemplates.mjs, aiAgentService, planRouterService, vectorService
- Astrology compute: kundaliService.js, dashaTimingService.js; domain reference in PyJHora


## 11) CI/CD and Operations

- GitHub Actions workflows present for deploy via SSH + pm2; paths currently target n1_astro_collector/* (update if deploying b2b_components/*).
- PM2 used to manage Node processes; static frontends served via Vite build + serve.
- Uploads and evaluation datasets stored under b2b-backend/uploads/evaluation/.


## 12) Developer Notes and Pointers

- Start here for APIs: b2b_components/b2b-backend/routes/*, services/*, models/*.
- For admin UI features, browse astro-b2b-admin/src/pages/ and related services/.
- For B2C flows, see astro-b2c-webapp/src/pages/ and services/.
- For mobile, use astroraag_mobile/lib/* with services and providers.
- Knowledge ingestion: explore b2b-backend/scripts/ (processPptxFolder.js, pineconeIndexCreation.js) and services/vectorService.js.
- Prompting: llmServices/promptTemplates.mjs, llmService.js, planRouterService.js, aiAgentService.js.
- Thinking process & streaming: services/ThinkingProcessLogger.js, streamService.js.
- Token & billing: services/TokenService.js, subscriptionService.js, routes/subscriptionRoutes.js, token endpoints in chatRoutes.


## 13) Data Flow Summary (Cheat Sheet)

User input ➜ Auth (JWT) ➜ Optional token purchase ➜ Provide birth details ➜
kundaliService + dashaTimingService compute charts/timelines ➜
vectorService retrieves rule/framework context from Pinecone ➜
aiAgentService + llmService prompt (Plan A/B/C via planRouterService) ➜
LLM generates grounded analysis ➜ streamService streams output ➜
ThinkingProcessLogger logs steps ➜ Optional reportService generates downloadable report.
