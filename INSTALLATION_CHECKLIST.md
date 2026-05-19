# ✅ Installation & Verification Checklist

## Pre-Installation Checklist

- [ ] You have Chrome, Edge, or Firefox installed
- [ ] You have the "Arabic-to-English-Extension" folder
- [ ] You can access `chrome://extensions/` or `edge://extensions/`
- [ ] You're ready to enable Developer Mode

## Installation Steps (Chrome/Edge)

### Step 1: Open Extensions Page
- [ ] Open Chrome or Edge browser
- [ ] Type in address bar: `chrome://extensions/` (Chrome) or `edge://extensions/` (Edge)
- [ ] Press Enter
- [ ] You should see "Extensions" page with list of installed extensions

### Step 2: Enable Developer Mode
- [ ] Look at the **top right corner** of the extensions page
- [ ] Find the toggle labeled "Developer mode"
- [ ] Click the toggle to **turn it ON** (should turn blue)
- [ ] New buttons should appear: "Load unpacked", "Pack extension", "Update"

### Step 3: Load Extension
- [ ] Click the **"Load unpacked"** button
- [ ] A folder selection dialog appears
- [ ] Navigate to: `C:\Projects\English ext\Arabic-to-English-Extension`
- [ ] Select the **Arabic-to-English-Extension** folder
- [ ] Click **"Select Folder"** (or "Open" on Mac)
- [ ] The extension should now appear in your extensions list

### Step 4: Verify Installation
- [ ] ✅ Extension appears in the extensions list with name "Arabic to English Auto Translator"
- [ ] ✅ The toggle next to it is **ON** (blue)
- [ ] ✅ You see the extension icon in your toolbar (top right)
- [ ] ✅ Console shows "Arabic to English Extension loaded successfully"

## Post-Installation Testing

### Test 1: Extension Icon Visible
- [ ] Click on extension icon in toolbar
- [ ] A popup should appear with translation interface
- [ ] You should see:
  - [ ] Text input box (for Arabic text)
  - [ ] "Translate" button
  - [ ] "Clear" button
  - [ ] Settings checkboxes

### Test 2: Manual Translation
- [ ] Click extension icon to open popup
- [ ] Type in the Arabic text box: **احمد**
- [ ] Click **"Translate"** button
- [ ] You should see **"Ahmed"** (or similar) in the output area
- [ ] **Result**: ✅ Manual translation works

### Test 3: Auto-Translation on Form
- [ ] Go to: https://business.jawwalpay.ps/agent/editCustomer/ (or your target website)
- [ ] Find the **Arabic First Name** field (label in Arabic)
- [ ] Click on it and clear any existing text
- [ ] Type Arabic name: **احمد**
- [ ] Look at the **English First Name** field (next to it)
- [ ] It should auto-fill with: **Ahmed** or similar
- [ ] **Result**: ✅ Auto-translation works

### Test 4: Multiple Fields
- [ ] Continue on the same form
- [ ] Clear all fields
- [ ] Test each Arabic field:
  - [ ] Arabic First Name → English First Name
  - [ ] Arabic Middle Name → English Middle Name
  - [ ] Arabic Third Name → English Third Name
  - [ ] Arabic Last Name → English Last Name
- [ ] Each should auto-fill when you type Arabic
- [ ] **Result**: ✅ All fields work

### Test 5: Console Verification
- [ ] Open the webpage with Arabic fields
- [ ] Press **F12** to open Developer Tools
- [ ] Click on **Console** tab
- [ ] You should see: **"Arabic to English Extension loaded successfully"**
- [ ] No red error messages
- [ ] **Result**: ✅ Extension properly loaded

## Troubleshooting Checklist

### Extension Not Appearing in Toolbar

**Problem**: Extension icon not visible in toolbar

**Solutions**:
- [ ] Check if Developer Mode is ON (should be blue toggle)
- [ ] Reload extension: chrome://extensions/ → click reload icon
- [ ] Try pinning extension to toolbar:
  - [ ] Click extension icon (puzzle piece) in toolbar
  - [ ] Find "Arabic to English" extension
  - [ ] Click pin icon next to it

### Auto-Translation Not Working

**Problem**: Type Arabic but English field doesn't update

**Solutions**:
- [ ] Verify website is in manifest.json (check SETUP_GUIDE.md)
- [ ] Verify field IDs are correct:
  - [ ] Right-click Arabic field → Inspect
  - [ ] Look for `id="arFirstName"` etc.
  - [ ] Should match values in content.js
- [ ] Reload extension and refresh webpage
- [ ] Check console (F12) for error messages
- [ ] Try manual translation to verify APIs work

### Manual Translation Not Working

**Problem**: Click translate but nothing happens

**Solutions**:
- [ ] Check internet connection
- [ ] Check for errors in console (F12 → Console)
- [ ] Try again - might be temporary API issue
- [ ] Check for messages like "HTTP 429" (API rate limit)
  - If yes, wait 5-10 minutes and try again
- [ ] Reload extension (chrome://extensions → reload)

### Getting Error Messages

**In Console (F12 → Console)**:

| Error | Meaning | Fix |
|-------|---------|-----|
| "Cannot find element" | Field ID wrong | Check field IDs in HTML |
| "Translation failed" | API issue | Check internet, wait, retry |
| "HTTP 429" | Rate limit | Wait 5-10 minutes |
| "No translation returned" | API error | Reload, try again |
| "Extension failed to load" | File error | Reinstall extension |

## Verification Commands

### Check Extension Status
```
1. chrome://extensions/
2. Find "Arabic to English Auto Translator"
3. Verify toggle is ON (blue)
4. Verify no error message appears
```

### Test Translation
1. Click extension icon
2. Type: **احمد**
3. Click Translate
4. Should show: **Ahmed**

### Check Console
```
1. Press F12
2. Click "Console" tab
3. Look for: "Arabic to English Extension loaded successfully"
4. No red errors should appear
```

### Verify Field IDs
```
1. Visit target website
2. Right-click Arabic field → Inspect
3. Check if ID is one of:
   - arFirstName
   - arMiddleName
   - arThirdName
   - arLastName
4. If not, see CUSTOMIZATION.md
```

## Performance Verification

### Translation Speed Test
- [ ] First translation: Should take 200-500ms (acceptable)
- [ ] Second translation (same word): Should be instant (cached)
- [ ] Auto-translation on form: Should be automatic

### Cache Verification
- [ ] Type same Arabic text again
- [ ] Should be instant (cached result)
- [ ] Type different Arabic text
- [ ] Should take 200-500ms (new translation)

### Browser Resources
- [ ] Extension shouldn't slow browser noticeably
- [ ] Memory usage normal (check Task Manager)
- [ ] No excessive CPU usage

## Common Issues & Quick Fixes

### Issue: "Load unpacked button missing"
**Fix**: Scroll down in chrome://extensions/, button is near bottom

### Issue: "Selected folder is not valid"
**Fix**: Make sure you selected the folder containing manifest.json

### Issue: "Extension appears but icon doesn't show"
**Fix**: Click puzzle piece icon in toolbar, pin the extension

### Issue: "Auto-translation works but shows strange characters"
**Fix**: This is expected for Arabic names (phonetic transliteration)

### Issue: "Getting HTTP 429 error"
**Fix**: You've hit API rate limit, wait 5-10 minutes

## Success Indicators

When everything is working properly, you should see:

✅ **Extension icon in toolbar** (top right)
✅ **Popup opens when clicked** (with input box)
✅ **Manual translation works** (type Arabic → click Translate → get English)
✅ **Auto-translation works** (type in Arabic field → English auto-fills)
✅ **Console message appears** ("Arabic to English Extension loaded successfully")
✅ **No red error messages** in console
✅ **Form fields work normally** after translation

## Final Acceptance Checklist

Before considering installation complete:

- [ ] Extension installed in chrome://extensions/
- [ ] Extension toggle is ON
- [ ] Extension icon visible in toolbar
- [ ] Extension popup opens and works
- [ ] Manual translation works
- [ ] Auto-translation works on form
- [ ] Console shows no errors
- [ ] All four name fields translate correctly

## Next Steps After Installation

1. ✅ **Installation complete** (you are here)
2. → **Read SETUP_GUIDE.md** for detailed usage
3. → **Read QUICK_REFERENCE.md** for quick tips
4. → **Explore CUSTOMIZATION.md** if you want to modify

## Emergency Rollback

If something goes wrong:

```
1. chrome://extensions/
2. Find "Arabic to English Auto Translator"
3. Click trash icon to uninstall
4. Reload webpage
5. Extension is removed
```

To reinstall:
- Repeat the installation steps above

## Documentation Reference

| Issue | Read This |
|-------|-----------|
| Installation problems | SETUP_GUIDE.md |
| Extension not working | SETUP_GUIDE.md → Troubleshooting |
| Want to customize | CUSTOMIZATION.md |
| Quick commands | QUICK_REFERENCE.md |
| Technical details | README.md |
| Complete overview | PROJECT_SUMMARY.md |

---

## ✨ Installation Complete!

When you've checked all boxes above, your extension is ready to use!

**Start translating Arabic names to English automatically!** 🎉

---

**Questions?** Check the documentation files included in your extension folder.

**Version**: 1.0.0 | Date: January 25, 2026
