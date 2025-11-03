# Plan-Aware Framework Management System

This implementation provides a comprehensive plan-aware framework management system with different features and restrictions based on business plans (A, B, C).

## Features Implemented

### 1. Plan Service (`planService.js`)
- Centralized plan detection and feature access control
- Plan-specific feature validation
- Upgrade prompts and restrictions
- Plan badge information and styling

### 2. Plan-Aware Framework Components

#### Plan A (Basic Astrology)
- **Component**: `FrameworkDetail.jsx` (standard view)
- **Features**: Read-only access to frameworks and rules
- **LLM**: Gemini AI
- **Restrictions**: Cannot edit frameworks or create custom rules

#### Plan B (Managed Predictions) 
- **Component**: `FrameworkPlanB.jsx`
- **Features**: 
  - Fake AI-generated rules with confidence scores
  - Rules regeneration simulation with progress indicators
  - Upgrade prompts when trying to edit
  - Auto-generated rules preview
- **LLM**: ChatGPT
- **Restrictions**: Cannot create custom rules (upgrade required)

#### Plan C (Hybrid Custom Rules)
- **Component**: `FrameworkPlanC.jsx`
- **Features**:
  - Full framework editing capabilities
  - Hybrid rule configuration toggle
  - Custom vs System vs Hybrid rule selection
  - Advanced configuration options
  - Rule priority settings
- **LLM**: ChatGPT
- **Restrictions**: None (full access)

### 3. Rule-Framework Mapping (`RuleFrameworkMapping.jsx`)
- Scrollable view showing which rules belong to which framework steps
- Backward mapping: see all frameworks a rule is used in
- Search and filter capabilities
- Statistics dashboard (mapped/unmapped rules)
- Coverage gap identification

### 4. Thinking Process Visualization (`ThinkingProcessVisualization.jsx`)
- Black box visualization of rule applications
- Timeline view of analysis steps
- Rule application tracking with confidence scores
- Simulation playback functionality
- Export capabilities
- **Note**: Shows rule applications and responses but hides business logic

### 5. Admin Chat Testing Interface (`AdminChatInterface.jsx`)
- B2B admin testing environment alongside B2C interface
- Framework selection for testing
- Debug mode with detailed logging
- Rule application monitoring
- Quick test queries
- Session export functionality
- Plan simulation capabilities

### 6. Plan Router Integration
- Backend route handling based on plan detection
- Feature access validation
- Plan-specific response generation
- Upgrade prompts and restrictions

## Technical Architecture

### Frontend Structure
```
src/
├── services/
│   └── planService.js              # Plan detection and access control
├── components/
│   └── PlanBadge.jsx              # Plan information display
├── pages/
│   ├── PlanAwareFrameworkRouter.jsx # Routes based on plan
│   ├── FrameworkPlanB.jsx          # Plan B interface
│   ├── FrameworkPlanC.jsx          # Plan C interface
│   ├── RuleFrameworkMapping.jsx    # Mapping visualization
│   ├── ThinkingProcessVisualization.jsx # Process viewer
│   └── AdminChatInterface.jsx      # Admin testing
```

### Backend Structure
```
routes/
├── adminReviewRoutes.js           # Plan info and thinking process
└── frameworkRoutes.js             # Rule configuration updates

models/
└── AnalysisFramework.js           # Added ruleConfiguration field

services/
└── planRouterService.js           # Plan detection and routing
```

## Plan-Specific Features

### Plan A: Basic Astrology
- ✅ Framework viewing (read-only)
- ✅ Rule viewing (read-only) 
- ✅ Basic analysis with Gemini
- ❌ Framework editing
- ❌ Custom rules
- ❌ Rule generation

### Plan B: Managed Predictions
- ✅ Framework viewing
- ✅ AI-generated rules (fake)
- ✅ Rules regeneration simulation
- ✅ ChatGPT processing
- ❌ Custom rule creation
- ❌ Rule editing (shows upgrade prompt)

### Plan C: Hybrid Custom Rules
- ✅ Full framework editing
- ✅ Custom rule creation
- ✅ Hybrid rule configuration
- ✅ Rule priority toggle
- ✅ Advanced customization
- ✅ System + Custom rule mixing

## Rule Configuration Options (Plan C Only)

The Plan C toggle feature includes:

1. **Rule Mode Selection**:
   - Custom Rules Only
   - System Rules Only  
   - Hybrid Configuration

2. **Hybrid Settings**:
   - Prioritize Custom Rules
   - System Rule Fallback
   - Auto-Generate Missing Rules

3. **Advanced Options**:
   - Rule priority weighting
   - Fallback mechanisms
   - Auto-generation triggers

## Navigation Updates

Added new navigation items in AdminLayout:
- **Rule-Framework Mapping**: `/rule-mapping`
- **Thinking Process**: `/thinking-process-viz`
- **Admin Chat Testing**: `/admin-chat`

## API Routes

### New Backend Routes
- `GET /api/admin-review/plan/info` - Get current plan information
- `GET /api/admin-review/sessions/:sessionId/thinking-process` - Get thinking process
- `POST /api/admin-review/admin/test-query` - Admin chat testing
- `PUT /api/frameworks/:id/rule-config` - Update rule configuration (Plan C only)

## Usage Instructions

### For Plan A Users
1. View frameworks in read-only mode
2. Browse existing rules without editing
3. See upgrade prompts for advanced features

### For Plan B Users  
1. View AI-generated rules for frameworks
2. Use regeneration feature to get new rules
3. See upgrade prompts when trying to edit
4. Experience "black box" rule processing

### For Plan C Users
1. Access full framework editing
2. Configure hybrid rule systems
3. Toggle between custom/system/hybrid modes
4. Set rule priorities and fallback options
5. Create and manage custom rules

### For Administrators
1. Use `/admin-chat` to test framework configurations
2. View `/rule-mapping` to see rule usage across frameworks
3. Monitor `/thinking-process-viz` to see analysis flows
4. Export test sessions and thinking processes

## Black Box Approach

The thinking process visualization maintains business logic privacy by:
- Showing rule applications and results
- Hiding internal prompts and processing logic
- Displaying confidence scores and outcomes
- Concealing LLM interactions and prompt engineering
- Focusing on rule-based explanations rather than AI reasoning

This approach gives users insight into the analysis process while protecting proprietary algorithms and business logic.

## Upgrade Flow

Plan B to Plan C upgrade prompts appear when:
- Trying to edit rules in Plan B interface
- Attempting to access Plan C features
- Viewing framework configuration options

The upgrade system guides users through the feature differences and benefits of higher-tier plans.