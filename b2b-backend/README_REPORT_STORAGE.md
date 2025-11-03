# Report Storage System

This document describes the new efficient report storage system implemented for the AstroAI application.

## Overview

The new system stores report content and metadata in a dedicated `Report` model instead of storing large PDF buffers. This provides:

- **Efficient Storage**: Only stores text content and metadata, not PDF files
- **Fast Retrieval**: Quick access to existing reports without regeneration
- **Regeneration Support**: Can regenerate reports using stored parameters
- **Better Performance**: Reduced database size and faster queries

## Architecture

### Models

#### Report Model (`backend/models/Report.js`)
- Stores report content, metadata, and generation parameters
- Links to ChatSession and User
- Supports soft deletion with status field
- Indexed for optimal query performance

#### ChatSession Model (Updated)
- Maintains `reportGenerated` flag for backward compatibility
- Stores basic report metadata for quick status checks

### Services

#### ReportService (`backend/services/reportService.js`)
- `saveReport()`: Saves report content and parameters to database
- `getExistingReport()`: Retrieves existing report by session ID
- `generatePDFFromExistingReport()`: Generates PDF from stored content
- `regenerateReport()`: Regenerates report using stored parameters
- `deleteStoredReport()`: Soft deletes stored reports
- `getReportStatistics()`: Provides user report analytics

### Controllers

#### ReportController (`backend/controllers/reportController.js`)
- Automatically checks for existing reports before generation
- Returns existing reports when available (same format as new reports)
- Supports force regeneration with `?regenerate=true` query parameter
- Enhanced report history and statistics endpoints

## Usage

### Basic Report Generation

```javascript
// Generate report (automatically saves to storage)
const report = await reportService.generateReport(params);

// If report exists, it will be retrieved from storage
// If not, a new one will be generated and saved
```

### Force Regeneration

```javascript
// Force regenerate existing report
GET /api/reports/generate/:sessionId?regenerate=true
```

### Report Retrieval

```javascript
// Get existing report content
const existingReport = await reportService.getExistingReport(sessionId);

// Generate PDF from existing content
const pdfBuffer = await reportService.generatePDFFromExistingReport(existingReport, userProfile);
```

### Report Management

```javascript
// Delete report (soft delete)
await reportService.deleteStoredReport(sessionId);

// Get user statistics
const stats = await reportService.getReportStatistics(userId);
```

## API Endpoints

### Generate Report
```
POST /api/reports/generate/:sessionId
```
- Automatically returns existing report if available
- Generates new report if none exists
- Supports `?regenerate=true` for force regeneration

### Check Report Status
```
GET /api/reports/status/:sessionId
```
- Returns report availability status
- Includes metadata about existing reports

### Get Report Preview
```
GET /api/reports/preview/:sessionId
```
- Returns report content without PDF generation
- Uses stored content when available

### Get Report History
```
GET /api/reports/history?page=1&limit=10
```
- Returns paginated list of user's reports
- Uses new Report model for better performance

### Get Report Statistics
```
GET /api/reports/statistics
```
- Returns user's report analytics
- Includes counts, types, and confidence metrics

### Delete Report
```
DELETE /api/reports/:sessionId
```
- Soft deletes report (marks as deleted)
- Clears session report flags

## Data Flow

1. **First Request**: Generate report content → Save to database → Generate PDF → Return PDF
2. **Subsequent Requests**: Retrieve stored content → Generate PDF → Return PDF
3. **Force Regeneration**: Retrieve stored parameters → Regenerate content → Update database → Generate PDF → Return PDF

## Benefits

### Performance
- Faster report retrieval (no AI regeneration)
- Reduced database storage requirements
- Better query performance with proper indexing

### User Experience
- Instant report access for existing sessions
- Consistent report format across requests
- Support for report regeneration when needed

### Maintenance
- Centralized report storage management
- Easy report cleanup and archival
- Better tracking and analytics

## Migration

The system is designed to work alongside existing functionality:

- Existing sessions continue to work unchanged
- New reports are automatically stored in the new system
- Backward compatibility maintained for all existing endpoints

## Testing

Run the test suite to verify functionality:

```bash
cd backend
node test_report_storage.js
```

## Configuration

No additional configuration required. The system automatically:

- Creates necessary database indexes
- Handles report storage and retrieval
- Manages report lifecycle

## Error Handling

The system gracefully handles:

- Missing stored reports (falls back to generation)
- Database connection issues
- Invalid report data
- Storage failures (continues with PDF generation)

## Future Enhancements

Potential improvements:

- Report versioning and history
- Bulk report operations
- Advanced analytics and insights
- Report templates and customization
- Export to additional formats
