# Logging System Documentation

The extension now includes a comprehensive logging system that tracks all actions and events with automatic file generation.

## Features

### 1. **Automatic Logging**
All actions are automatically logged with timestamps:
- Translation requests and results
- Custom translation saves and updates
- Custom translation deletions
- Errors and warnings
- Extension initialization
- Message listener events
- File export events

### 2. **Log Levels**
- **INFO**: General information and successful operations
- **WARN**: Warning messages for potential issues
- **ERROR**: Error messages for failed operations

### 3. **Log Storage**
- Logs are stored in Chrome's `storage.local` 
- Maximum of 500 log entries are kept in memory (oldest entries are removed)
- Logs persist across extension reloads
- Each log entry contains:
  - ISO timestamp
  - Log level (INFO, WARN, ERROR)
  - Message
  - Optional data object

### 4. **Automatic Log File Generation**
- **Auto-export every hour**: Logs are automatically exported to a TXT file every hour
- **On-demand export**: Export logs as JSON, CSV, or TXT anytime
- **File metadata tracking**: The extension tracks all generated log files
- **Automatic downloads**: Exported files are automatically sent to your Downloads folder
- **File naming**: Files include date and timestamp for easy organization
  - Format: `extension-logs-YYYY-MM-DD-timestamp.{json|csv|txt}`
  - Auto-exports: `extension-logs-YYYY-MM-DD-auto.txt`

## Viewing Logs

### In the Extension Popup
1. Click the extension icon
2. Click the "📋 عرض السجلات" (View Logs) button
3. This opens the dedicated Logs Viewer page

### In the Logs Viewer Page
The logs viewer provides:

#### Features:
- **Real-time Updates**: Logs refresh automatically every 5 seconds
- **Search**: Filter logs by message or data content
- **Level Filtering**: Filter by INFO, WARN, or ERROR levels
- **Export Options**:
  - **Export as JSON file**: Structured JSON format for programmatic processing
  - **Export as CSV file**: Spreadsheet-compatible format
  - **Export as TXT file**: Human-readable plain text format
- **Auto-Download**: Exported files automatically download to your Downloads folder
- **Log Count**: Display total number of logs
- **Clear Logs**: Remove all logs at once
- **Formatted Display**: Each log shows timestamp, level, message, and data

#### Layout:
```
[Timestamp] [Level] [Message] [Data Indicator]
[Optional detailed data in JSON format below]
```

## Programmatic API

### Using the Logger in background.js

```javascript
// Log an informational message
Logger.log('Custom translation saved', 'INFO', { value: 'Mohammad' });

// Log a warning
Logger.log('Translation failed, using fallback', 'WARN');

// Log an error
Logger.log('Database error', 'ERROR', { error: error.message });

// Get all logs
Logger.getAllLogs().then(logs => {
  console.log('Total logs:', logs.length);
});

// Export as JSON (automatically downloads)
Logger.exportLogsAsJSON().then(({ url, filename }) => {
  // File is added to Downloads
});

// Export as CSV (automatically downloads)
Logger.exportLogsAsCSV().then(({ url, filename }) => {
  // File is added to Downloads
});

// Export as plain text (automatically downloads)
Logger.exportLogsAsText().then(({ url, filename }) => {
  // File is added to Downloads
});

// Get log count
Logger.getLogsCount().then(count => {
  console.log('Current logs:', count);
});

// Get exported file metadata
Logger.getLogFilesMetadata().then(metadata => {
  console.log('Generated log files:', metadata);
});

// Clear all logs
Logger.clearLogs();

// Start auto-export (runs automatically on initialization)
Logger.startAutoExport(); // Exports logs every hour
```

## Message Passing for Logs

The background script handles the following log-related messages:

```javascript
// Get all logs
chrome.runtime.sendMessage({ action: 'getLogs' }, response => {
  const logs = response.logs; // Array of log entries
});

// Export logs as JSON (automatic download)
chrome.runtime.sendMessage(
  { action: 'exportLogs', format: 'json' },
  response => {
    const { url, filename } = response;
    // File automatically downloads to Downloads folder
  }
);

// Export logs as CSV (automatic download)
chrome.runtime.sendMessage(
  { action: 'exportLogs', format: 'csv' },
  response => {
    const { url, filename } = response;
    // File automatically downloads to Downloads folder
  }
);

// Export logs as plain text (automatic download)
chrome.runtime.sendMessage(
  { action: 'exportLogs', format: 'txt' },
  response => {
    const { url, filename } = response;
    // File automatically downloads to Downloads folder
  }
);

// Get logs count
chrome.runtime.sendMessage({ action: 'getLogsCount' }, response => {
  const count = response.count;
});

// Get log files metadata
chrome.runtime.sendMessage({ action: 'getLogFilesMetadata' }, response => {
  const metadata = response.metadata; // Array of file export records
});

// Clear logs
chrome.runtime.sendMessage({ action: 'clearLogs' }, response => {
  // Logs are now cleared
});
```

## Logged Actions

### Translation Events
```
Message: "Translation request for: محمد"
Message: "Translation successful: محمد → Muhammad"
Message: "Translation failed: ..."
```

### Custom Translation Events
```
Message: "Custom translation saved: محمود"
Data: { value: "Mahmoud" }

Message: "Custom translation updated: أحمد"
Data: { oldValue: "Ahmed", newValue: "Ahmad" }

Message: "Custom translation deleted: علي"
```

### System Events
```
Message: "Extension initialized with custom translations"
Data: { count: 5 }

Message: "Message listener registered"

Message: "Loaded custom translations into memory"
Data: { count: 3 }
```

### File Export Events
```
Message: "Log file exported: extension-logs-2024-01-15-1234567890.json"
Data: { format: "json", entryCount: 150 }

Message: "Log file exported: extension-logs-2024-01-15-auto.txt"
Data: { format: "txt", entryCount: 200 }

Message: "Download started: extension-logs-2024-01-15-auto.txt"
Data: { downloadId: 42 }

Message: "Auto-export created (manual download available in logs viewer)"
```

## Storage Details

**Storage Keys**: 
- `arabicNameExtensionLogs` - Current logs in memory
- `arabicNameLogFilesMetadata` - Metadata about exported log files

**Storage Limits**: 
- Chrome allows 10MB per extension
- With ~500 log entries, typical storage usage is < 100KB
- Metadata for up to 50 exported files is tracked

**Auto-cleanup**: 
- Oldest logs are automatically removed when exceeding 500 entries
- File metadata is trimmed to keep last 50 file records

**Auto-export Behavior**:
- Runs every hour automatically
- Creates a new TXT file with the current date
- File is automatically sent to your Downloads folder
- Filename format: `extension-logs-YYYY-MM-DD-auto.txt`

## How It Works

### Manual Export
1. Open the logs viewer (📋 عرض السجلات button in popup)
2. Click one of the export buttons:
   - **📥 JSON** - Structured format for data processing
   - **📥 CSV** - Spreadsheet-compatible format
   - **📥 TXT** - Human-readable format
3. File automatically downloads to your Downloads folder
4. Log entry is created in the extension's logging system

### Automatic Export
1. Extension automatically exports logs every hour
2. Files are created in your Downloads folder
3. Files are named with the current date: `extension-logs-YYYY-MM-DD-auto.txt`
4. Each auto-export is logged in the extension's logs
5. Metadata about exported files is tracked in storage

### File Organization
Your Downloads folder will contain:
```
Downloads/
├── extension-logs-2024-01-15-1234567890.json  (manual export)
├── extension-logs-2024-01-15-1234567891.csv   (manual export)
├── extension-logs-2024-01-15-auto.txt         (auto-export 1)
├── extension-logs-2024-01-16-auto.txt         (auto-export 2)
└── ...
```

## Troubleshooting

### Logs Not Appearing
- Ensure the extension has `storage` permission (check manifest.json)
- Check that Logger is initialized before logging
- Verify Chrome DevTools shows no errors

### Export Not Working
- Check browser console for errors
- Ensure you have click-to-download enabled in your browser
- Try both JSON and CSV formats

### Storage Full
- Clear old logs using the "Clear All" button
- Export logs first if you need to preserve them
- The extension auto-manages storage by keeping only the last 500 entries

## Files Involved

- **background.js**: Contains Logger module and logging calls
- **logs.html**: UI for viewing logs
- **logs.js**: JavaScript for logs viewer page
- **popup.js**: Button to open logs viewer
- **manifest.json**: Defines logs.html as web accessible resource
