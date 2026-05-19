# Log Files System - Complete Guide

## Overview

The extension now generates actual log files that are automatically saved to your Downloads folder. This provides persistent, organized logging of all extension activities.

## What Gets Saved

Every action in the extension is logged to files:
- ✓ Translation requests and results
- ✓ Custom translation saves/updates/deletes
- ✓ Errors and warnings
- ✓ Extension startup events
- ✓ File export events
- ✓ User interactions

## File Types Generated

### 1. **Auto-Export Files** (Hourly)
- **Frequency**: Every hour automatically
- **Format**: Plain text (.txt)
- **Location**: Downloads folder
- **Naming**: `extension-logs-YYYY-MM-DD-auto.txt`
- **Content**: Human-readable logs with timestamps and levels

Example:
```
extension-logs-2024-01-15-auto.txt
```

### 2. **Manual Export Files** (On-Demand)
Generated when you click export buttons in the logs viewer:

**JSON Format**
- Best for: Data processing, analysis, importing to other systems
- Format: `extension-logs-YYYY-MM-DD-timestamp.json`
- Structure: Organized with export metadata and timestamps

**CSV Format**
- Best for: Spreadsheet applications (Excel, Google Sheets)
- Format: `extension-logs-YYYY-MM-DD-timestamp.csv`
- Structure: Table format with Timestamp, Level, Message, Data columns

**TXT Format**
- Best for: Quick review, archiving, human reading
- Format: `extension-logs-YYYY-MM-DD-timestamp.txt`
- Structure: Formatted text with clear separation

## How Auto-Export Works

1. **Initialization**: When extension starts, auto-export is enabled
2. **Hourly Execution**: Every hour at any point after startup
3. **File Creation**: Creates new log file in Downloads folder
4. **Automatic Download**: File is sent directly to Downloads (no dialog)
5. **Logging**: The export action itself is logged
6. **Metadata**: File information is stored in extension storage

## How Manual Export Works

1. **Open Logs Viewer**: Click "📋 عرض السجلات" in the extension popup
2. **Choose Format**: Click JSON, CSV, or TXT button
3. **Automatic Download**: File immediately downloads to Downloads folder
4. **File Naming**: Includes current timestamp for uniqueness
5. **Notification**: You get a confirmation message
6. **Metadata Saved**: Export info is tracked in storage

## File Structure Examples

### TXT Format
```
Extension Logs - 2024-01-15
Auto-exported: 2024-01-15T14:30:45.123Z
Total Entries: 156
================================================================================

[2024-01-15T14:15:30.456Z] [INFO] Translation request for: محمد
[2024-01-15T14:15:31.789Z] [INFO] Translation successful: محمد → Muhammad
[2024-01-15T14:16:15.012Z] [INFO] Save custom translation: سلام
Data: {
  "value": "Assalam"
}

[2024-01-15T14:17:00.345Z] [WARN] Translation cache exceeded size limit
```

### CSV Format
```
Timestamp,Level,Message,Data
"2024-01-15T14:15:30.456Z","INFO","Translation request for: محمد",""
"2024-01-15T14:15:31.789Z","INFO","Translation successful: محمد → Muhammad",""
"2024-01-15T14:16:15.012Z","INFO","Save custom translation: سلام","{""value"":""Assalam""}"
```

### JSON Format
```json
{
  "exportedAt": "2024-01-15T14:30:00.000Z",
  "totalEntries": 156,
  "logs": [
    {
      "timestamp": "2024-01-15T14:15:30.456Z",
      "level": "INFO",
      "message": "Translation request for: محمد",
      "data": null
    },
    {
      "timestamp": "2024-01-15T14:16:15.012Z",
      "level": "INFO",
      "message": "Save custom translation: سلام",
      "data": {
        "value": "Assalam"
      }
    }
  ]
}
```

## Downloads Folder Organization

Your Downloads folder will look like this:
```
Downloads/
│
├── extension-logs-2024-01-14-auto.txt          (yesterday's auto-export)
├── extension-logs-2024-01-15-auto.txt          (today's auto-export)
├── extension-logs-2024-01-15-1705305000123.json  (manual JSON export)
├── extension-logs-2024-01-15-1705305050456.csv   (manual CSV export)
├── extension-logs-2024-01-15-1705305100789.txt   (manual TXT export)
│
└── [other files...]
```

## Storage & Metadata

### In-Memory Logs
- **Stored in**: Chrome extension storage
- **Key**: `arabicNameExtensionLogs`
- **Limit**: Last 500 entries
- **Cleanup**: Automatic when exceeded

### File Metadata
- **Stored in**: Chrome extension storage
- **Key**: `arabicNameLogFilesMetadata`
- **Tracks**: Last 50 exported files
- **Info per file**:
  - Filename
  - Format (json, csv, txt)
  - Entry count
  - Export timestamp

## Accessing Log Files

### Location
- **Windows**: `C:\Users\[YourUsername]\Downloads\`
- **Mac**: `~/Downloads/`
- **Linux**: `~/Downloads/`

### Finding Files
1. Open your Downloads folder
2. Look for files starting with `extension-logs-`
3. Files are sorted by date (YYYY-MM-DD format)
4. Newest files appear at the bottom

### Opening Files
- **TXT files**: Open with any text editor (Notepad, VS Code, etc.)
- **CSV files**: Open with Excel, Google Sheets, or any spreadsheet app
- **JSON files**: Open with text editor or use JSON viewers

## Use Cases

### Debugging
Export as JSON or TXT for analysis when issues occur

### Compliance
Maintain regular backups with auto-export running hourly

### Analysis
Export as CSV for spreadsheet analysis of usage patterns

### Archiving
Manual exports let you create dated backups

### Troubleshooting
Review logs to identify when/where problems started

## Retention Policy

### In-Memory Logs
- Keeps last 500 entries in extension storage
- Older entries automatically removed
- Resets if you clear logs

### Exported Files
- No automatic deletion
- You can manually delete from Downloads
- Metadata keeps last 50 file records

### Recommended Cleanup
- Archive old files monthly
- Keep last month's files for reference
- Delete files older than needed

## Tips & Tricks

1. **Hourly Backups**: Let auto-export run naturally - you get a backup every hour automatically

2. **Quick Access**: Check logs by exporting after specific actions

3. **Performance**: Having files in Downloads doesn't affect extension performance

4. **Sharing**: Can share exported log files with others for analysis

5. **Analysis**: Use CSV files in spreadsheet apps for charts/analysis

6. **Searching**: Use text editor's find feature in TXT files to search logs

7. **Timestamps**: All logs include ISO 8601 timestamps for precise timing

## Troubleshooting

### Files Not Appearing
- Check Downloads folder location
- Ensure downloads are enabled in your browser
- Check download history (Ctrl+J or Cmd+Shift+J)

### Auto-Export Not Working
- Ensure extension has `downloads` permission (in manifest.json)
- Check that extension is enabled
- Verify Chrome isn't blocking downloads from extensions

### Files Too Large
- This is unlikely; 500 logs typically = 50-100KB
- If storage is an issue, clear old logs

### Can't Open Files
- TXT: Use any text editor (Notepad++, VS Code, Sublime, etc.)
- CSV: Use Excel or import to Google Sheets
- JSON: Use online JSON viewer or code editor

## Files Modified

- **background.js**: Added file export functions and auto-export scheduler
- **logs.html**: Added TXT export button
- **logs.js**: Added `exportText()` function
- **manifest.json**: Added `downloads` permission
- **popup.html**: Already has logs viewer button
- **popup.js**: Already integrated with logs system

## Future Enhancements

Possible improvements:
- Compress old files automatically
- Email log files periodically
- Upload to cloud storage option
- Log rotation with archive
- Custom retention policies
