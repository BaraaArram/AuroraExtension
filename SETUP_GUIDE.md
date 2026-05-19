# Quick Start Guide - Arabic to English Extension Setup

## What's Included

Your extension folder contains:

```
Arabic-to-English-Extension/
├── manifest.json          ← Extension configuration (DO NOT MODIFY unless needed)
├── content.js             ← Listens to form fields and requests translations
├── background.js          ← Handles API calls and translation
├── popup.html             ← Extension popup UI
├── popup.js               ← Popup functionality
├── README.md              ← Detailed documentation
└── setup-guide.md         ← This file
```

## Installation Instructions

### For Chrome or Edge Browser

**Step 1: Navigate to Extensions Page**
- **Chrome**: Type `chrome://extensions/` in the address bar
- **Edge**: Type `edge://extensions/` in the address bar
- Press Enter

**Step 2: Enable Developer Mode**
- Look for the **Developer mode** toggle in the top-right corner
- Click it to turn ON (should be blue/enabled)

**Step 3: Load the Extension**
- Click the **Load unpacked** button (appears after Developer mode is enabled)
- Navigate to the `Arabic-to-English-Extension` folder
- Click **Select Folder** (or **Open** on Mac)

**Step 4: Verify Installation**
- You should see the extension listed on the page
- Look for an icon in your browser toolbar (top-right)
- The extension is now active!

### For Firefox Browser

**Option A: Temporary (for testing)**
1. Press `Ctrl+Shift+A` (Cmd+Shift+A on Mac) to open Add-ons
2. Click the gear icon ⚙️ → **Debug Add-ons**
3. Click **Load Temporary Add-on**
4. Select the `manifest.json` file
5. The extension will be active until you close Firefox

**Option B: Permanent (requires developer account)**
1. Package extension as `.zip` file
2. Submit to Firefox Add-ons (requires account)
3. After review, it appears in Firefox Add-ons

## How to Use

### On the Jawwal Pay Website (or similar forms)

1. **Navigate** to a form with Arabic and English name fields
2. **Open** the customer edit page (e.g., business.jawwalpay.ps/agent/editCustomer/)
3. **Start typing** Arabic text in the Arabic name field (e.g., "الاسم الأول")
4. **Watch** the English field auto-populate with the translation!
5. Continue with other fields as normal

**Example:**
- Type Arabic: **احمد** in the "Arabic First Name" field
- English field automatically gets: **Ahmed**

### Manual Translation (Anytime)

1. **Click** the extension icon in your toolbar
2. **Paste** or type Arabic text in the box
3. **Click** "Translate" button
4. **View** the English translation instantly
5. **Copy** and use it wherever needed

## Troubleshooting

### Extension Icon Not Appearing

- **Solution 1**: Reload the extension
  - Go to `chrome://extensions/` or `edge://extensions/`
  - Find the extension, click reload (circular arrow icon)

- **Solution 2**: Pin the extension
  - Click extension icon in toolbar
  - Click pin icon to show in toolbar permanently

### Translation Not Working

**Check 1: Is it enabled?**
- Go to `chrome://extensions/`
- Ensure toggle is ON (blue)

**Check 2: Check website match**
- The extension only works on: `business.jawwalpay.ps` and similar configured sites
- For other websites, add them to manifest.json (see below)

**Check 3: View console errors**
- Right-click on page → **Inspect** (or press F12)
- Click **Console** tab
- Look for red error messages
- Report any errors

### Translation Accuracy Issues

- Arabic names often appear as transliteration (phonetic spelling)
  - Example: "أحمد" becomes "Ahmad" (not "Ahmed")
  - This is expected and correct
- Check that you're entering actual names, not random text

### API Rate Limiting

- If you translate too much text too quickly, the API may throttle
- Wait a few minutes and try again
- For heavy usage, consider a paid translation API

## Customization

### Add More Websites

Edit `manifest.json`:

Find this section:
```json
"content_scripts": [
  {
    "matches": ["https://business.jawwalpay.ps/*"],
    "js": ["content.js"]
  }
]
```

Add more websites:
```json
"content_scripts": [
  {
    "matches": [
      "https://business.jawwalpay.ps/*",
      "https://mycompany.com/*",
      "https://example.org/*"
    ],
    "js": ["content.js"]
  }
]
```

Also update `host_permissions`:
```json
"host_permissions": [
  "https://business.jawwalpay.ps/*",
  "https://mycompany.com/*",
  "https://example.org/*",
  "https://translate.googleapis.com/*"
]
```

### Change Field Mappings

Edit `content.js`:

Find this section:
```javascript
const fieldMapping = {
  'arFirstName': 'firstName',
  'arMiddleName': 'middleName',
  'arThirdName': 'thirdName',
  'arLastName': 'lastName'
};
```

Add your custom fields:
```javascript
const fieldMapping = {
  'arFirstName': 'firstName',
  'arMiddleName': 'middleName',
  'arThirdName': 'thirdName',
  'arLastName': 'lastName',
  'arCompanyName': 'companyName',    // New field
  'arAddress': 'address'              // Another new field
};
```

After any changes:
1. Go to `chrome://extensions/`
2. Click reload on the extension
3. Refresh the website
4. Changes should take effect

## How It Works (Technical Overview)

```
User types Arabic → Content Script listens → Sends to Background Script → 
API Translation → Result back to Content Script → Updates English field
```

### Speed Optimization
- **Caching**: Recent translations stored in memory (up to 200 entries)
- **Smart API**: Uses fastest API (Google) with fallback to MyMemory
- **Local Processing**: No data stored on external servers (only translation request)

### APIs Used
1. **Google Translate** - Most accurate (primary)
2. **MyMemory API** - Fallback (if Google blocked)
3. **LibreTranslate** - Last resort (rarely needed)

All are free and don't require API keys.

## Frequently Asked Questions

**Q: Will this slow down my browser?**
- A: No, the extension is lightweight and only activates on matching websites

**Q: Is my data private?**
- A: Yes, only the text you translate is sent to translation APIs. No data stored on external servers.

**Q: Can I use this offline?**
- A: No, translation requires internet connection to access translation APIs

**Q: Does it work on mobile?**
- A: Not in standard browsers, but you can use Kiwi Browser (Android) which supports Chrome extensions

**Q: Can I translate other languages?**
- A: Currently configured for Arabic→English. Edit the code to support other languages

**Q: What if I find a bug?**
- A: Check the Console (F12) for error messages and report them with screenshots

## Advanced: Uninstall or Remove

### To Uninstall
1. Go to `chrome://extensions/` or `edge://extensions/`
2. Find the extension
3. Click the trash/delete icon
4. Confirm deletion
5. Extension is removed

### To Disable Temporarily
1. Go to `chrome://extensions/`
2. Toggle OFF the blue switch
3. Extension will not run until you toggle ON again

## Need Help?

1. **Check Console**: F12 → Console → Look for errors
2. **Reload Extension**: chrome://extensions/ → Click reload
3. **Clear Cache**: Right-click → Inspect → Application → Clear Storage
4. **Reinstall**: Remove and load unpacked again

---

**You're all set!** 🎉

Your Arabic to English extension is now installed and ready to use. Just visit any form with Arabic name fields and watch it work automatically!

For advanced configuration and more details, see **README.md**.
