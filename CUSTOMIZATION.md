# Configuration & Customization Guide

## Table of Contents
1. [For Different Websites](#for-different-websites)
2. [Custom Field Mapping](#custom-field-mapping)
3. [Translation API Configuration](#translation-api-configuration)
4. [Advanced Customization](#advanced-customization)
5. [Performance Tuning](#performance-tuning)

---

## For Different Websites

### Basic Website Addition

**File to edit**: `manifest.json`

**Example: Add support for a government website**

```json
{
  "manifest_version": 3,
  "content_scripts": [
    {
      "matches": [
        "https://business.jawwalpay.ps/*",
        "https://civil.gov.ps/*",
        "https://tax.gov.ps/*"
      ],
      "js": ["content.js"],
      "run_at": "document_start"
    }
  ],
  "host_permissions": [
    "https://business.jawwalpay.ps/*",
    "https://civil.gov.ps/*",
    "https://tax.gov.ps/*",
    "https://translate.googleapis.com/*"
  ]
}
```

### Wildcard Patterns

```json
"matches": [
  "https://example.com/*",        // All pages under example.com
  "https://*.example.com/*",      // All subdomains: a.example.com, b.example.com, etc.
  "https://example.*/",            // All country TLDs: example.ae, example.sa, etc.
  "*://example.com/*"              // Both http and https
]
```

### Reload After Changes
1. Go to `chrome://extensions/`
2. Find your extension
3. Click the reload (↻) icon
4. Refresh the target website

---

## Custom Field Mapping

### Basic Mapping

**File to edit**: `content.js`

**Current default mapping:**
```javascript
const fieldMapping = {
  'arFirstName': 'firstName',
  'arMiddleName': 'middleName',
  'arThirdName': 'thirdName',
  'arLastName': 'lastName'
};
```

### Adding New Fields

**Scenario: You have additional Arabic fields**

```javascript
const fieldMapping = {
  // Original fields
  'arFirstName': 'firstName',
  'arMiddleName': 'middleName',
  'arThirdName': 'thirdName',
  'arLastName': 'lastName',
  
  // New fields
  'ar_job_title': 'job_title',
  'ar_company': 'company_name',
  'ar_department': 'department',
  'arabicAddress': 'englishAddress'
};
```

### Finding Field IDs

**Method 1: Inspect Element**
1. Right-click on the Arabic field → Inspect
2. Look for the `id` attribute in the HTML
3. Example: `<input id="arFirstName" name="arFirstName" ...>`

**Method 2: Check Website HTML**
1. Right-click → View Page Source
2. Search (Ctrl+F) for "ar" or "arabic"
3. Note down all field IDs

### Verify Mappings Work

After adding mappings:
1. Edit the website
2. Type in an Arabic field
3. Check if English field updates
4. If not, check browser console for errors

---

## Translation API Configuration

### Switch Primary API

**File to edit**: `background.js`

**Current priority:**
1. Google Translate API
2. MyMemory API
3. LibreTranslate API

### Change API Order

In `translateText()` function:

```javascript
async function translateText(text, targetLanguage = 'en') {
  // Try MyMemory first instead of Google
  try {
    return await translateUsingMyMemoryAPI(text, 'ar', targetLanguage);
  } catch (error) {
    try {
      return await translateUsingGoogleApi(text, 'ar', targetLanguage);
    } catch (fallbackError) {
      // ... rest of code
    }
  }
}
```

### Use Custom Paid API

**Example: Google Cloud Translation API**

Add function to `background.js`:

```javascript
async function translateUsingGoogleCloudAPI(text, sourceLanguage, targetLanguage) {
  const apiKey = 'YOUR_API_KEY_HERE'; // Get from Google Cloud Console
  const url = 'https://translation.googleapis.com/language/translate/v2';
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      q: text,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      key: apiKey
    })
  });
  
  const data = await response.json();
  return data.data.translations[0].translatedText;
}
```

Then update `translateText()` to use it:

```javascript
async function translateText(text, targetLanguage = 'en') {
  try {
    return await translateUsingGoogleCloudAPI(text, 'ar', targetLanguage);
  } catch (error) {
    // Fallback to other APIs...
  }
}
```

### Add Language Support

Change language code in requests:

```javascript
// Current: Always translates ar → en
const result = await translateUsingGoogleApi(text, 'ar', 'en');

// New: Support multiple languages
const result = await translateUsingGoogleApi(text, 'ar', targetLanguage);
// where targetLanguage could be: 'en', 'fr', 'es', 'de', etc.
```

---

## Advanced Customization

### Add Real-time Feedback

Edit `content.js` - Add visual feedback while translating:

```javascript
function handleArabicInput(event) {
  const arabicFieldId = event.target.id;
  const englishFieldId = fieldMapping[arabicFieldId];
  
  if (!englishFieldId) return;
  
  const arabicText = event.target.value.trim();
  const englishField = document.getElementById(englishFieldId);
  
  if (arabicText.length > 0) {
    // Show loading state
    englishField.style.backgroundColor = '#fff3cd'; // Light yellow
    englishField.placeholder = 'Translating...';
    
    translateArabicToEnglish(arabicText, englishFieldId, arabicFieldId);
  }
}

// Update the response handler in translateArabicToEnglish
if (englishField) {
  const translatedText = response.translatedText;
  englishField.value = translatedText;
  englishField.style.backgroundColor = '#d4edda'; // Light green
  englishField.style.color = '#155724';
  
  // Reset styling after 2 seconds
  setTimeout(() => {
    englishField.style.backgroundColor = '';
    englishField.style.color = '';
  }, 2000);
}
```

### Add Custom Error Handling

```javascript
chrome.runtime.sendMessage({
  action: 'translate',
  text: arabicText,
  targetLanguage: 'en'
}, response => {
  if (response && response.success) {
    const englishField = document.getElementById(englishFieldId);
    if (englishField) {
      englishField.value = response.translatedText;
      englishField.dispatchEvent(new Event('input', { bubbles: true }));
    }
  } else if (response && response.error) {
    // Show error message to user
    alert(`Translation failed: ${response.error}`);
    console.error('Translation error:', response.error);
    
    // Optional: Log error to external service
    // logErrorToServer(response.error, arabicText);
  }
});
```

### Add Translation Delay

Prevent excessive API calls while user is typing:

```javascript
let translationTimeout;

function handleArabicInput(event) {
  const arabicFieldId = event.target.id;
  const englishFieldId = fieldMapping[arabicFieldId];
  
  if (!englishFieldId) return;
  
  const arabicText = event.target.value.trim();
  
  // Clear previous timeout
  clearTimeout(translationTimeout);
  
  // Wait 500ms after user stops typing before translating
  if (arabicText.length > 0) {
    translationTimeout = setTimeout(() => {
      translateArabicToEnglish(arabicText, englishFieldId, arabicFieldId);
    }, 500); // 500ms delay
  }
}
```

### Add Translation History

In `background.js`:

```javascript
// Store translation history
const translationHistory = [];
const MAX_HISTORY = 50;

async function translateTextCached(text, targetLanguage = 'en') {
  // ... existing code ...
  
  const result = await translateText(text, targetLanguage);
  
  // Add to history
  translationHistory.push({
    timestamp: new Date(),
    original: text,
    translated: result,
    language: targetLanguage
  });
  
  // Keep only recent history
  if (translationHistory.length > MAX_HISTORY) {
    translationHistory.shift();
  }
  
  return result;
}

// Expose history for popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getHistory') {
    sendResponse({ history: translationHistory });
  }
  // ... rest of code ...
});
```

---

## Performance Tuning

### Increase Cache Size

**Default**: 200 entries

Edit `background.js`:

```javascript
const MAX_CACHE_SIZE = 500; // Increase from 200 to 500
```

### Optimize Translation Delay

Balance speed vs. accuracy:

```javascript
// Aggressive: Translate immediately
translationTimeout = setTimeout(() => {
  translateArabicToEnglish(arabicText, englishFieldId, arabicFieldId);
}, 0); // No delay

// Moderate: Small delay (recommended)
translationTimeout = setTimeout(() => {
  translateArabicToEnglish(arabicText, englishFieldId, arabicFieldId);
}, 300); // 300ms delay

// Conservative: Larger delay
translationTimeout = setTimeout(() => {
  translateArabicToEnglish(arabicText, englishFieldId, arabicFieldId);
}, 1000); // 1 second delay
```

### Limit Translation Length

Prevent very long text translations:

```javascript
const MAX_TEXT_LENGTH = 500; // characters

function handleArabicInput(event) {
  const arabicText = event.target.value.trim();
  
  if (arabicText.length > MAX_TEXT_LENGTH) {
    console.warn('Text too long for translation');
    return;
  }
  
  // Continue with translation...
}
```

### Batch Multiple Translations

For forms with many fields:

```javascript
// Batch translations together
const pendingTranslations = new Map();

function queueTranslation(arabicFieldId, englishFieldId, text) {
  pendingTranslations.set(arabicFieldId, {
    englishFieldId,
    text
  });
  
  // Process all pending after 500ms
  clearTimeout(batchTimeout);
  batchTimeout = setTimeout(processBatch, 500);
}

function processBatch() {
  for (let [arabicFieldId, data] of pendingTranslations) {
    translateArabicToEnglish(data.text, data.englishFieldId, arabicFieldId);
  }
  pendingTranslations.clear();
}
```

---

## Testing Changes

### 1. Edit File
2. Save changes
3. Go to `chrome://extensions/`
4. Click reload (↻)
5. Go to test website
6. Refresh (Ctrl+R)
7. Test the feature
8. Check Console (F12) for errors

### Verify with Console

In browser console (F12 → Console):

```javascript
// Check if extension loaded
console.log('Check for: "Arabic to English Extension loaded successfully"');

// Check mappings
console.log(chrome.runtime.lastError); // Shows any errors

// Test translation
chrome.runtime.sendMessage({
  action: 'translate',
  text: 'احمد',
  targetLanguage: 'en'
}, response => console.log(response));
```

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Changes not appearing | Cache | Reload extension in chrome://extensions |
| Fields not auto-filling | Wrong field IDs | Use Inspect to find correct IDs |
| Translation failing | API blocked | Check network tab, try different API |
| Slow translation | Network lag | Increase delay timeout |
| Memory leak | Cache unlimited | Set MAX_CACHE_SIZE limit |

---

**Version**: 1.0.0  
**Last Updated**: 2026-01-25
