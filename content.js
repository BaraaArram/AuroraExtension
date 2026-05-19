/**
 * Content Script for Arabic to English Name Translation
 * Listens to Arabic name input fields and auto-populates English names
 * Supports full-page Enter navigation through all input fields
 */

// Map of Arabic field IDs to English field IDs (for auto-translation pairing)
const fieldMapping = {
  'arFirstName': 'firstName',
  'arMiddleName': 'middleName',
  'arThirdName': 'thirdName',
  'arLastName': 'lastName'
};

// Define the order of fields for navigation
const fieldOrderArabic = ['arFirstName', 'arMiddleName', 'arThirdName', 'arLastName'];
const fieldOrderEnglish = ['firstName', 'middleName', 'thirdName', 'lastName'];

// Check if Enter key navigation is enabled
let enterNavigationEnabled = true;
let autoTranslateEnabled = true;
let allPageFields = []; // Dynamic list of all fields on page for global enter nav
let attachListenersScheduled = false;
let dynamicContentObserver = null;
const MAX_FIELDS_TO_BIND = 120;
const AUTOFILL_HIGHLIGHT_STYLE_ID = 'arabic-name-autofill-highlight-style';
const AUTOFILL_HIGHLIGHT_CLASS = 'arabic-name-autofill-highlight';
const IS_EDIT_CUSTOMER_PAGE = /\/agent\/editCustomer(?:\/|$)/i.test(window.location.pathname || '');
const VERBOSE_LOGS = false;

function isHeavyFieldPage() {
  try {
    const fieldCount = document.querySelectorAll('input, textarea, select').length;
    return fieldCount > MAX_FIELDS_TO_BIND;
  } catch (error) {
    console.warn('[Content.js] Failed to detect heavy field page:', error);
    return false;
  }
}

function debugLog(...args) {
  if (!VERBOSE_LOGS) {
    return;
  }
  console.log(...args);
}

function reportContentError(message, error) {
  const payload = {
    action: 'reportExtensionError',
    message,
    source: 'content',
    error: {
      message: error?.message || String(error || ''),
      stack: error?.stack || null
    }
  };

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage(payload, () => {
      // best effort
    });
  }
}

window.addEventListener('error', (event) => {
  console.error('[Content.js] Uncaught error:', event?.message || event?.error || event);
  reportContentError('Content script uncaught error', event?.error || event?.message || event);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[Content.js] Unhandled promise rejection:', event?.reason || event);
  reportContentError('Content script unhandled promise rejection', event?.reason || event);
});

function scheduleAttachArabicFieldListeners() {
  if (attachListenersScheduled) {
    return;
  }

  attachListenersScheduled = true;
  setTimeout(() => {
    attachListenersScheduled = false;
    attachArabicFieldListeners();
  }, IS_EDIT_CUSTOMER_PAGE ? 700 : 200);
}

function ensureAutofillHighlightStyles() {
  if (document.getElementById(AUTOFILL_HIGHLIGHT_STYLE_ID)) {
    return;
  }

  if (!document.head) {
    return;
  }

  const style = document.createElement('style');
  style.id = AUTOFILL_HIGHLIGHT_STYLE_ID;
  style.textContent = `
    .${AUTOFILL_HIGHLIGHT_CLASS} {
      animation: arabic-name-autofill-pulse 1.6s ease;
      box-shadow: 0 0 0 3px rgba(8, 145, 178, 0.2), 0 0 0 1px rgba(8, 145, 178, 0.55) !important;
      outline: 2px solid rgba(8, 145, 178, 0.75) !important;
      outline-offset: 1px !important;
      background: linear-gradient(180deg, rgba(207, 250, 254, 0.95) 0%, rgba(255, 255, 255, 0.98) 100%) !important;
      transition: box-shadow 0.2s ease, background 0.2s ease;
    }

    @keyframes arabic-name-autofill-pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(8, 145, 178, 0.35), 0 0 0 0 rgba(8, 145, 178, 0.6);
      }
      40% {
        box-shadow: 0 0 0 6px rgba(8, 145, 178, 0.18), 0 0 0 1px rgba(8, 145, 178, 0.7);
      }
      100% {
        box-shadow: 0 0 0 3px rgba(8, 145, 178, 0.2), 0 0 0 1px rgba(8, 145, 178, 0.55);
      }
    }
  `;

  document.head.appendChild(style);
}

function escapeCssAttrValue(value) {
  const text = String(value || '');
  if (!text) {
    return '';
  }

  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(text);
  }

  return text.replace(/(["\\])/g, '\\$1');
}

function highlightAutofilledField(target) {
  if (!target) {
    return;
  }

  ensureAutofillHighlightStyles();

  const highlightTarget = target.closest('label, .form-group, .input-group, td, .radio-inline, .radio, .field, .control') || target;
  highlightTarget.classList.remove(AUTOFILL_HIGHLIGHT_CLASS);
  void highlightTarget.offsetWidth;
  highlightTarget.classList.add(AUTOFILL_HIGHLIGHT_CLASS);

  window.setTimeout(() => {
    highlightTarget.classList.remove(AUTOFILL_HIGHLIGHT_CLASS);
  }, 2200);
}

// Load setting from storage
chrome.storage.sync.get(['enableEnterNavigation', 'autoTranslateEnabled'], function(result) {
  if (result.enableEnterNavigation !== undefined) {
    enterNavigationEnabled = result.enableEnterNavigation;
    debugLog('[Content.js] Enter navigation setting loaded:', enterNavigationEnabled);
  }

  if (result.autoTranslateEnabled !== undefined) {
    autoTranslateEnabled = result.autoTranslateEnabled;
    debugLog('[Content.js] Auto-translate setting loaded:', autoTranslateEnabled);
  }
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'sync') {
    return;
  }

  if (changes.enableEnterNavigation) {
    enterNavigationEnabled = changes.enableEnterNavigation.newValue !== false;
  }

  if (changes.autoTranslateEnabled) {
    autoTranslateEnabled = changes.autoTranslateEnabled.newValue !== false;
  }
});

// Detect if text is Arabic
function isArabic(text) {
  const arabicRegex = /[\u0600-\u06FF]/;
  return arabicRegex.test(text);
}

// Get dynamic list of all input fields on the page
function getAllInputFields() {
  const allFields = Array.from(document.querySelectorAll('input, textarea, select')).filter(field => {
    const style = window.getComputedStyle(field);
    // Only include visible fields
    return style.display !== 'none' && style.visibility !== 'hidden' && !field.disabled && !field.readOnly;
  });

  if (allFields.length > MAX_FIELDS_TO_BIND) {
    return allFields.slice(0, MAX_FIELDS_TO_BIND);
  }

  return allFields;
}

// Rebuild field list when DOM changes
function rebuildFieldList() {
  allPageFields = getAllInputFields();
  debugLog(`[Content.js] Found ${allPageFields.length} input fields on page`);
  return allPageFields;
}

// Wait for DOM to be ready
function attachArabicFieldListeners() {
  try {
    debugLog('[Content.js] Attaching listeners');

    const useMappedOnly = IS_EDIT_CUSTOMER_PAGE || isHeavyFieldPage();
    if (useMappedOnly) {
      // Stability mode for heavy or edit-customer pages: bind only mapped Arabic fields.
      Object.keys(fieldMapping).forEach((arabicFieldId) => {
        const field = document.getElementById(arabicFieldId);
        if (!field || !field.isConnected || field.dataset.enterNavAttached === 'true') {
          return;
        }

        field.addEventListener('input', onArabicFieldInputChange);
        field.addEventListener('change', onArabicFieldInputChange);
        field.addEventListener('paste', () => {
          setTimeout(() => onArabicFieldInputChange({ target: field }), 100);
        });
        // Keep enter-nav on mapped fields only to avoid huge page-wide listener fanout.
        field.addEventListener('keydown', (event) => handleEnterKeyNavigationGlobal(event, field));
        field.dataset.enterNavAttached = 'true';
      });
      return;
    }

    // Rebuild field list
    rebuildFieldList();

    // Attach listeners to all input fields for enter key navigation
    allPageFields.forEach((field, index) => {
      if (!field || !field.isConnected || field.dataset.enterNavAttached === 'true') {
        return;
      }

      // Original mapped field listeners (Arabic-to-English auto-translation)
      const mappedArabicId = Object.keys(fieldMapping).find(id => field.id === id);
      if (mappedArabicId) {
        field.addEventListener('input', onArabicFieldInputChange);
        field.addEventListener('change', onArabicFieldInputChange);
        field.addEventListener('paste', () => {
          setTimeout(() => onArabicFieldInputChange({ target: field }), 100);
        });
      }

      // Enter navigation applies to all editable fields.
      field.addEventListener('keydown', (event) => handleEnterKeyNavigationGlobal(event, field));
      field.dataset.enterNavAttached = 'true';
    });
  } catch (error) {
    console.error('[Content.js] attachArabicFieldListeners failed:', error);
  }
}


/**
 * Handle Enter key to navigate to next field with auto-translation
 * Works for any field on the page in sequence
 */
function handleEnterKeyNavigationGlobal(event, currentField) {
  if (!enterNavigationEnabled || event.key !== 'Enter') return;
  
  event.preventDefault();
  const arabicText = currentField.value.trim();
  
  // If this is an Arabic field, auto-translate to paired English field
  const arabicFieldId = Object.keys(fieldMapping).find(id => currentField.id === id);
  if (arabicFieldId && arabicText.length > 0 && autoTranslateEnabled && isArabic(arabicText)) {
    const englishFieldId = fieldMapping[arabicFieldId];
    requestTranslationAndUpdateField(arabicText, englishFieldId, arabicFieldId);
  }
  
  // Move to next field on page
  setTimeout(() => {
    if (IS_EDIT_CUSTOMER_PAGE || isHeavyFieldPage()) {
      return;
    }

    // Refresh field list in case DOM changed
    rebuildFieldList();

    const currentIndex = allPageFields.findIndex((field) => field === currentField);
    const nextIndex = currentIndex >= 0 ? currentIndex + 1 : 0;
    if (nextIndex < allPageFields.length) {
      const nextField = allPageFields[nextIndex];
      debugLog(`[Content.js] Enter key: Moving to next field (${nextField.id || nextField.name || 'unnamed'})`);
      nextField.focus();
      if (typeof nextField.select === 'function') {
        nextField.select();
      }
    } else {
      // If last field, optionally move to first field or submit form
      debugLog('[Content.js] Last field on page reached');
      if (allPageFields.length > 0) {
        debugLog('[Content.js] Looping back to first field');
        allPageFields[0].focus();
        if (typeof allPageFields[0].select === 'function') {
          allPageFields[0].select();
        }
      }
    }
  }, 100);
}


/**
 * Handle real-time input changes on Arabic fields
 */
function onArabicFieldInputChange(event) {
  const field = event?.target || this;
  if (!field) {
    return;
  }

  const arabicFieldId = field.id;
  const englishFieldId = fieldMapping[arabicFieldId];
  
  debugLog(`[Content.js] Input event fired on ${arabicFieldId}`);
  
  if (!englishFieldId) {
    console.warn(`[Content.js] No mapping found for Arabic field: ${arabicFieldId}`);
    return;
  }
  
  const arabicText = field.value.trim();
  debugLog(`[Content.js] Arabic text value: "${arabicText}" (length: ${arabicText.length})`);

  if (!autoTranslateEnabled) {
    debugLog('[Content.js] Auto-translate disabled, skipping translation');
    return;
  }
  
  // Only translate if there's meaningful content
  if (arabicText.length > 0) {
    requestTranslationAndUpdateField(arabicText, englishFieldId, arabicFieldId);
  } else {
    debugLog(`[Content.js] Arabic text is empty, skipping translation`);
  }
}

/**
 * Request translation from background script and populate the English field
 */
function requestTranslationAndUpdateField(arabicText, englishFieldId, arabicFieldId, options = {}) {
  debugLog(`[Content.js] Requesting translation for: "${arabicText}" -> field: ${englishFieldId}`);
  
  chrome.runtime.sendMessage({
    action: 'translate',
    text: arabicText,
    targetLanguage: 'en'
  }, response => {
    try {
      if (chrome.runtime.lastError) {
        console.error('[Content.js] Messaging error:', chrome.runtime.lastError.message);
        return;
      }

      debugLog('[Content.js] Response received from background:', response);
      
      if (response && response.success) {
        const englishField = document.getElementById(englishFieldId);
        if (englishField) {
          const translatedText = response.translatedText;
          debugLog(`[Content.js] Found English field ${englishFieldId}, setting value to: "${translatedText}"`);
          
          // Only update if translation is different from current value
          if (englishField.value !== translatedText) {
            englishField.value = translatedText;
            // Trigger change events so the form knows the field was updated
            englishField.dispatchEvent(new Event('input', { bubbles: true }));
            englishField.dispatchEvent(new Event('change', { bubbles: true }));
            if (options.highlight === true) {
              highlightAutofilledField(englishField);
            }
            debugLog('[Content.js] English field updated successfully');
          } else {
            debugLog('[Content.js] Translation same as current value, not updating');
          }
        } else {
          console.warn(`[Content.js] English field NOT found: ${englishFieldId}`);
        }
      } else if (response && response.error) {
        console.error('[Content.js] Translation error:', response.error);
      } else {
        console.error('[Content.js] No response from background script');
      }
    } catch (error) {
      console.error('[Content.js] requestTranslationAndUpdateField callback failed:', error);
      reportContentError('Translation callback failed', error);
    }
  });
}

function setFieldValue(fieldId, value, options = {}) {
  const field = document.getElementById(fieldId);
  if (!field) {
    return false;
  }

  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
  if (options.highlight === true) {
    highlightAutofilledField(field);
  }
  return true;
}

function normalizeLooseText(value) {
  return String(value || '')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function containsArabicText(value) {
  return /[\u0600-\u06FF]/.test(String(value || ''));
}

function setElementValue(field, value, options = {}) {
  if (!field) {
    return false;
  }

  const desired = String(value ?? '').trim();
  if (!desired) {
    return false;
  }

  const tagName = (field.tagName || '').toLowerCase();

  if (options.onlyIfEmpty === true) {
    if (tagName === 'select' && String(field.value || '').trim()) {
      return false;
    }

    if (tagName !== 'select' && String(field.value || '').trim()) {
      return false;
    }
  }

  if (tagName === 'select') {
    const desiredNormalized = normalizeLooseText(desired);
    const optionsList = Array.from(field.options || []);
    let matchedOption = optionsList.find((option) => normalizeLooseText(option.value) === desiredNormalized);

    if (!matchedOption) {
      matchedOption = optionsList.find((option) => normalizeLooseText(option.textContent) === desiredNormalized);
    }

    if (!matchedOption) {
      matchedOption = optionsList.find((option) => normalizeLooseText(option.textContent).includes(desiredNormalized));
    }

    if (!matchedOption) {
      return false;
    }

    field.value = matchedOption.value;
  } else {
    field.value = desired;
  }

  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));

  // Refresh the widget UI only — do NOT re-trigger 'change' (native event above already did it).
  if (tagName === 'select' && typeof window.jQuery === 'function') {
    try {
      const $f = window.jQuery(field);
      // Chosen: refresh its visual state.
      $f.trigger('chosen:updated');
      // Select2: sync its rendered label without re-running select2's change pipeline.
      if ($f.data('select2')) {
        $f.trigger('change.select2');
      }
    } catch (_) { /* ignore widget errors */ }
  }

  if (options.highlight === true) {
    highlightAutofilledField(field);
  }

  return true;
}

function forceSetSelectByIdWithRetry(fieldId, value, label, options = {}) {
  const retries = Number(options.retries ?? 5);
  const intervalMs = Number(options.intervalMs ?? 600);
  const highlight = options.highlight === true;
  const desiredValue = String(value ?? '').trim();
  const desiredLabel = String(label ?? '').trim();
  const labelIncludes = (Array.isArray(options.labelIncludes) ? options.labelIncludes : [])
    .map((item) => normalizeLooseText(item))
    .filter(Boolean);
  const pickFirstNonPlaceholder = options.pickFirstNonPlaceholder === true;
  const disallowOptionInjection = options.disallowOptionInjection === true;
  const requireOptionText = String(options.requireOptionText || '').trim();

  const isPlaceholderOption = (option) => {
    const text = normalizeLooseText(option?.textContent || '');
    return !String(option?.value || '').trim() || text.includes(normalizeLooseText('اختر'));
  };

  const getVisibleWidgetText = (field) => {
    const rawId = String(field?.id || '').trim();
    if (!rawId) {
      return '';
    }

    const escapedId = escapeCssAttrValue(rawId);
    const chosenText = document.querySelector(`#${escapedId}_chosen .chosen-single span`)?.textContent || '';
    if (String(chosenText).trim()) {
      return String(chosenText).trim();
    }

    const select2Text = document.querySelector(`#select2-${escapedId}-container`)?.textContent || '';
    return String(select2Text).trim();
  };

  const isPlaceholderText = (text) => normalizeLooseText(text).includes(normalizeLooseText('اختر'));

  const forceChosenLabel = (field, optionText) => {
    const rawId = String(field?.id || '').trim();
    if (!rawId) {
      return;
    }

    const escapedId = escapeCssAttrValue(rawId);
    const chosenSingle = document.querySelector(`#${escapedId}_chosen .chosen-single`);
    const chosenSpan = document.querySelector(`#${escapedId}_chosen .chosen-single span`);
    if (chosenSpan) {
      chosenSpan.textContent = String(optionText || '').trim();
    }
    if (chosenSingle) {
      chosenSingle.classList.remove('chosen-default');
    }
  };

  const syncWidgetDisplayFallback = (field, optionText, optionValue) => {
    if (typeof window.jQuery !== 'function') {
      return;
    }

    try {
      const $f = window.jQuery(field);
      if ($f.data('select2')) {
        // Select2 needs value assignment through jQuery to sync rendered container text.
        if ($f.find(`option[value="${String(optionValue).replace(/"/g, '\\"')}"]`).length === 0) {
          $f.append(new Option(optionText, optionValue, true, true));
        }
        $f.val(optionValue).trigger('change');
      }

      $f.trigger('chosen:updated');
    } catch (_) {
      // Ignore widget integration issues and let retries continue.
    }
  };

  const applySelect = () => {
    try {
      const field = document.getElementById(fieldId);
      if (!field || String(field.tagName || '').toLowerCase() !== 'select') {
        return false;
      }

      let option = Array.from(field.options || []).find((o) => String(o.value || '').trim() === desiredValue);

      if (!option && desiredLabel) {
        const norm = normalizeLooseText(desiredLabel);
        option = Array.from(field.options || []).find((o) => normalizeLooseText(o.textContent || '') === norm);
      }

      if (!option && desiredLabel) {
        const norm = normalizeLooseText(desiredLabel);
        option = Array.from(field.options || []).find((o) => normalizeLooseText(o.textContent || '').includes(norm));
      }

      if (!option && labelIncludes.length > 0) {
        option = Array.from(field.options || []).find((o) => {
          const text = normalizeLooseText(o.textContent || '');
          return labelIncludes.some((token) => text.includes(token));
        });
      }

      if (!option && pickFirstNonPlaceholder) {
        option = Array.from(field.options || []).find((o) => !isPlaceholderOption(o));
      }

      if (option && requireOptionText) {
        const wanted = normalizeLooseText(requireOptionText);
        const got = normalizeLooseText(option.textContent || '');
        if (got !== wanted) {
          option = null;
        }
      }

      // Only inject a fallback option as last resort, once per retry cycle.
      if (!option && desiredLabel && !disallowOptionInjection) {
        const exists = Array.from(field.options || []).some((o) => String(o.value || '').trim() === desiredValue);
        if (!exists) {
          field.add(new Option(desiredLabel, desiredValue));
        }
        option = Array.from(field.options || []).find((o) => String(o.value || '').trim() === desiredValue);
      }

      if (!option) {
        return false;
      }

      const optionList = Array.from(field.options || []);
      const optionIndex = optionList.findIndex((entry) => entry === option);
      optionList.forEach((entry) => {
        entry.selected = false;
      });
      option.selected = true;
      if (optionIndex >= 0) {
        field.selectedIndex = optionIndex;
      }

      field.value = option.value;
      if (field.value !== option.value) {
        return false;
      }

      // Fire native change once only.
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));

      // Refresh widget visual without re-triggering change logic.
      if (typeof window.jQuery === 'function') {
        try {
          const $f = window.jQuery(field);
          $f.trigger('chosen:updated');
          if ($f.data('select2')) {
            $f.val(option.value).trigger('change');
            $f.trigger('change.select2');
          }
        } catch (_) { /* ignore widget errors */ }
      }

      // Chosen can keep placeholder text even when the underlying select value changed.
      forceChosenLabel(field, String(option.textContent || desiredLabel || option.value).trim());

      // Verify visible widget label is not still the placeholder.
      const visibleText = getVisibleWidgetText(field);
      if (visibleText && isPlaceholderText(visibleText)) {
        syncWidgetDisplayFallback(field, String(option.textContent || desiredLabel || option.value).trim(), option.value);
        const visibleTextAfterSync = getVisibleWidgetText(field);
        if (visibleTextAfterSync && isPlaceholderText(visibleTextAfterSync)) {
          return false;
        }
      }

      if (highlight) {
        highlightAutofilledField(field);
      }

      return true;
    } catch (err) {
      console.error('[Content.js] forceSetSelectByIdWithRetry error:', err);
      return false;
    }
  };

  const tryOnce = (attempt) => {
    if (applySelect()) {
      return;
    }
    if (attempt < retries) {
      setTimeout(() => tryOnce(attempt + 1), intervalMs);
    }
  };

  tryOnce(0);
}

function findFieldByLabelCandidates(labelCandidates) {
  const labels = Array.from(document.querySelectorAll('label'));
  const normalizedCandidates = labelCandidates
    .map((candidate) => normalizeLooseText(candidate))
    .filter(Boolean);

  for (const label of labels) {
    const labelText = normalizeLooseText(label.textContent || '');
    const isMatch = normalizedCandidates.some((candidate) => labelText.includes(candidate));
    if (!isMatch) {
      continue;
    }

    if (label.htmlFor) {
      const directTarget = document.getElementById(label.htmlFor);
      if (directTarget && !directTarget.disabled && !directTarget.readOnly) {
        return directTarget;
      }
    }

    const nestedTarget = label.querySelector('input, select, textarea');
    if (nestedTarget && !nestedTarget.disabled && !nestedTarget.readOnly) {
      return nestedTarget;
    }

    const group = label.closest('.form-group, .input-group, .row, .col, td, th, div, section') || label.parentElement;
    const groupTarget = group?.querySelector('input, select, textarea');
    if (groupTarget && !groupTarget.disabled && !groupTarget.readOnly) {
      return groupTarget;
    }
  }

  return null;
}

function setFieldByLabel(labelCandidates, value, options = {}) {
  const field = findFieldByLabelCandidates(labelCandidates);
  return setElementValue(field, value, options);
}

function setFieldById(fieldId, value, options = {}) {
  const field = document.getElementById(fieldId);
  return setElementValue(field, value, options);
}

function setFirstFieldByIds(fieldIds, value, options = {}) {
  const ids = Array.isArray(fieldIds) ? fieldIds : [fieldIds];

  for (const fieldId of ids) {
    if (setFieldById(fieldId, value, options)) {
      return fieldId;
    }
  }

  return '';
}

function toFormDate(dateText) {
  const raw = String(dateText || '').trim();
  if (!raw) {
    return '';
  }

  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return raw;
  }

  return `${match[3]}/${match[2]}/${match[1]}`;
}

function getFirstNonEmptyValue(source, keys) {
  for (const key of keys) {
    const value = source?.[key];
    const text = String(value ?? '').trim();
    if (text) {
      return text;
    }
  }

  return '';
}

// Palestinian governorate codes from المحافظات table.
const PALESTINAIN_GOVERNORATE_NAMES = {
  70: 'West Bank',
  71: 'Jenin',
  72: 'Nablus',
  73: 'Tulkarm',
  74: 'Ramallah',
  75: 'Jericho',
  76: 'Bethlehem',
  77: 'Hebron',
  78: 'Qalqiliya',
  80: 'Rafah',
  81: 'Gaza',
  82: 'Khan Yunis',
  83: 'Sinai',
  85: 'Sharm el-Sheikh',
  86: 'North Gaza',
  87: 'Deir al-Balah',
  88: 'Jerusalem'
};

// Gaza-strip area codes from المناطق table that are relevant to registered users.
const PALESTINIAN_AREA_NAMES = {
  5102: 'Beit Hanoun',
  5103: 'Beit Lahiya',
  5104: 'Bani Suheila',
  5200: 'Al-Bureij',
  5201: "Khuzaa'",
  5300: 'Jabaliya',
  5301: 'Al-Maghazi',
  5390: 'Jabaliya',
  5400: 'Deir al-Balah',
  5490: 'Deir al-Balah',
  5500: 'Khan Yunis',
  5501: 'Al-Sayfa',
  5590: 'Khan Yunis',
  5600: 'Al-Nuseirat',
  5601: 'Abasan al-Kabira',
  5602: 'Abasan al-Saghira',
  5640: 'Al-Qubba',
  5641: 'Al-Qarara',
  5700: 'Gaza',
  5790: 'Al-Shaati Camp',
  5800: 'Rafah',
  5890: 'Rafah'
};

function resolveBirthPlaceFromCodes(governorateCode, areaCode) {
  const gCode = Number(governorateCode) || 0;
  const aCode = Number(areaCode) || 0;

  // Area is more specific — use it first.
  if (aCode && PALESTINIAN_AREA_NAMES[aCode]) {
    return PALESTINIAN_AREA_NAMES[aCode];
  }

  if (gCode && PALESTINAIN_GOVERNORATE_NAMES[gCode]) {
    return PALESTINAIN_GOVERNORATE_NAMES[gCode];
  }

  return '';
}

function applyGender(genderValue, options = {}) {
  const normalized = String(genderValue || '').trim();
  if (!normalized) {
    return false;
  }

  const normalizedLower = normalized.toLowerCase();
  const genderSynonyms = {
    male: ['male', 'm', 'ذكر', '1'],
    female: ['female', 'f', 'انثى', 'أنثى', '2']
  };

  const targetKey = genderSynonyms.female.includes(normalizedLower)
    ? 'female'
    : (genderSynonyms.male.includes(normalizedLower) ? 'male' : null);

  let radio = document.querySelector(`input[name="gender"][value="${normalized}"]`);
  if (!radio && targetKey) {
    const wanted = targetKey === 'female' ? genderSynonyms.female : genderSynonyms.male;
    radio = Array.from(document.querySelectorAll('input[type="radio"][name="gender"]')).find((entry) => {
      const valueMatch = wanted.includes(String(entry.value || '').trim().toLowerCase());
      if (valueMatch) {
        return true;
      }

      const id = entry.id ? `#${entry.id}` : '';
      const linkedLabel = id ? document.querySelector(`label[for="${entry.id}"]`) : null;
      const labelText = normalizeLooseText(linkedLabel?.textContent || '');
      return wanted.some((item) => labelText.includes(normalizeLooseText(item)));
    });
  }

  if (!radio) {
    if (targetKey) {
      const fallbackValue = targetKey === 'female' ? 'female' : 'male';
      if (setFieldByLabel(['الجنس'], fallbackValue, options)) {
        return true;
      }
    }
    return setFieldByLabel(['الجنس'], normalized, options);
  }

  radio.checked = true;
  radio.dispatchEvent(new Event('change', { bubbles: true }));

  // iCheck hides the real radio (opacity:0) and tracks state via a
  // wrapper div (class contains "iradio" or "icheckbox") with a "checked"
  // class.  We must sync that class and fire the iCheck jQuery event so
  // the visible widget matches the new checked state.
  if (radio.name) {
    const escapedName = escapeCssAttrValue(radio.name);
    document.querySelectorAll(`input[type="radio"][name="${escapedName}"]`).forEach((r) => {
      if (r === radio) return;
      r.checked = false;
      let w = r.parentElement;
      while (w && w.tagName !== 'LABEL') {
        if (w.className && (w.className.includes('iradio') || w.className.includes('icheckbox'))) {
          w.classList.remove('checked');
          break;
        }
        w = w.parentElement;
      }
    });
  }
  let wrapper = radio.parentElement;
  while (wrapper && wrapper.tagName !== 'LABEL') {
    if (wrapper.className && (wrapper.className.includes('iradio') || wrapper.className.includes('icheckbox'))) {
      wrapper.classList.add('checked');
      break;
    }
    wrapper = wrapper.parentElement;
  }
  if (window.jQuery) {
    window.jQuery(radio).trigger('ifChecked');
  }

  if (options.highlight === true) {
    highlightAutofilledField(radio);
  }
  return true;
}

function applyGenderFromSexCode(sexCode, options = {}) {
  const normalized = String(sexCode || '').trim();
  if (!normalized) {
    return false;
  }

  // DB sex values match form radio values directly:
  //   DB 1 => radio value="1" => ذكر (male)
  //   DB 2 => radio value="2" => أنثى (female)
  return applyGender(normalized, options);
}

function autofillCustomerFormFromBridge(userData) {
  const user = userData || {};
  const arabicFirst = String(user['الاسم'] || '').trim();
  const arabicMiddle = String(user['الاب'] || '').trim();
  const arabicThird = String(user['الجد'] || '').trim();
  const arabicLast = String(user['العائلة'] || '').trim();
  const identity = String(user['الهوية'] || user['الهوية رقم'] || '').trim();
  const motherName = String(user['اسم الام'] || '').trim();
  const birthDate = toFormDate(user['تاريخ الميلاد']);
  const rawSex = String(
    user.sex ?? user['sex'] ?? user['Sex'] ?? user['الجنس'] ?? ''
  ).trim();

  const birthPlaceTextFromUser = getFirstNonEmptyValue(user, [
    'مكان الولادة بالإنجليزية',
    'مكان الميلاد بالإنجليزية',
    'birthPlaceEnglish',
    'placeOfBirthEnglish',
    'placeOfBirth',
    'birthPlace'
  ]);
  const birthPlaceEnglishFromUser = containsArabicText(birthPlaceTextFromUser)
    ? ''
    : birthPlaceTextFromUser;
  const birthPlaceArabicFromUser = getFirstNonEmptyValue(user, [
    'مكان الولادة',
    'مكان الميلاد',
    'مدينة الميلاد',
    'birthPlaceArabic'
  ]);

  // Resolve birth place from the Sgaza columns: رمز المحافظة + رمز المنطقة.
  const birthGovernorateCode = String(user['رمز المحافظة'] ?? '').trim();
  const birthAreaCode = String(user['رمز المنطقة'] ?? '').trim();
  const birthPlaceFromCodes = resolveBirthPlaceFromCodes(birthGovernorateCode, birthAreaCode);

  // Priority: explicit text key stored in user record > code lookup > Arabic text key (gets translated) > form default.
  const resolvedBirthPlaceEnglish = birthPlaceEnglishFromUser || birthPlaceFromCodes;

  // Gaza codes based on the reference page dropdown options.
  const DEFAULT_GAZA_CITY_CODE = '70'; // Khan Yunis
  const DEFAULT_GAZA_AREA_CODE = '703410'; // Khan Yunis Camp

  const updates = [
    { fieldId: 'arFirstName', value: arabicFirst },
    { fieldId: 'arMiddleName', value: arabicMiddle },
    { fieldId: 'arThirdName', value: arabicThird },
    { fieldId: 'arLastName', value: arabicLast },
    { fieldId: 'idNumber', value: identity },
    { fieldId: 'motherName', value: motherName },
    { fieldId: 'dateOfBirth', value: birthDate }
  ];

  let updatedCount = 0;
  const updatedFieldIds = [];
  updates.forEach((entry) => {
    if (entry.value && setFieldValue(entry.fieldId, entry.value, { highlight: true })) {
      updatedCount += 1;
      updatedFieldIds.push(entry.fieldId);
    }
  });

  if (rawSex) {
    if (applyGenderFromSexCode(rawSex, { highlight: true })) {
      updatedCount += 1;
      updatedFieldIds.push('gender');
    }
  }

  // Force-select critical dropdowns requested by user (with labels for UI correctness).
  forceSetSelectByIdWithRetry('kycID',      '4612099999',        'Full Wallet Profile', { highlight: true, retries: 24, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
  forceSetSelectByIdWithRetry('idTypeId',   '1',                  'هوية فلسطينية',       { highlight: true, retries: 24, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
  forceSetSelectByIdWithRetry('occupation', '18',                 'بلا عمل',             { highlight: true, retries: 5, intervalMs: 600 });
  forceSetSelectByIdWithRetry('cityCode',   DEFAULT_GAZA_CITY_CODE, 'خانيونس',          { highlight: true, retries: 5, intervalMs: 600 });
  // areaCode options are loaded after cityCode change — start after a short delay.
  setTimeout(() => {
    forceSetSelectByIdWithRetry('areaCode', DEFAULT_GAZA_AREA_CODE, 'معسكر خانيونس',    { highlight: true, retries: 5, intervalMs: 600 });
  }, 800);

  // Re-apply key dropdowns after dynamic widgets finish their async option loading.
  setTimeout(() => {
    forceSetSelectByIdWithRetry('kycID', '4612099999', 'Full Wallet Profile', { highlight: true, retries: 16, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
    forceSetSelectByIdWithRetry('idTypeId', '1', 'هوية فلسطينية', { highlight: true, retries: 16, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
  }, 2500);

  // Extra late re-asserts because the page scripts can reset these selects after async init.
  setTimeout(() => {
    forceSetSelectByIdWithRetry('kycID', '4612099999', 'Full Wallet Profile', { highlight: true, retries: 10, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
    forceSetSelectByIdWithRetry('idTypeId', '1', 'هوية فلسطينية', { highlight: true, retries: 10, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
  }, 5500);

  setTimeout(() => {
    forceSetSelectByIdWithRetry('kycID', '4612099999', 'Full Wallet Profile', { highlight: true, retries: 8, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
    forceSetSelectByIdWithRetry('idTypeId', '1', 'هوية فلسطينية', { highlight: true, retries: 8, intervalMs: 500, pickFirstNonPlaceholder: true, disallowOptionInjection: true });
  }, 9000);

  ['kycID', 'idTypeId', 'occupation', 'cityCode', 'areaCode'].forEach((id) => {
    if (!updatedFieldIds.includes(id)) {
      updatedFieldIds.push(id);
    }
  });

  // Keep other defaults as fill-if-empty.
  const idDefaults = [
    { ids: ['profile'], value: '5728327099', key: 'accountTypeProfile' },
    { ids: ['permanentResidencyAdd'], value: 'غزة, خانيونس', key: 'permanentAddress' },
    {
      ids: ['birthGovernorateCode', 'governorateCode', 'placeOfBirthCityCode', 'birthCityCode'],
      value: DEFAULT_GAZA_CITY_CODE,
      key: 'birthGovernorateCode'
    },
    {
      ids: ['birthRegionCode', 'regionCode', 'placeOfBirthAreaCode', 'birthAreaCode'],
      value: DEFAULT_GAZA_AREA_CODE,
      key: 'birthRegionCode'
    },
    { ids: ['addressCityCode', 'residencyCityCode'], value: DEFAULT_GAZA_CITY_CODE, key: 'addressCityCode' },
    { ids: ['addressAreaCode', 'residencyAreaCode'], value: DEFAULT_GAZA_AREA_CODE, key: 'addressAreaCode' }
  ];

  idDefaults.forEach((entry) => {
    const matchedId = setFirstFieldByIds(entry.ids, entry.value, { highlight: true, onlyIfEmpty: true });
    if (matchedId) {
      updatedCount += 1;
      updatedFieldIds.push(matchedId);
    }
  });

  // Ensure placeOfBirth is in English: set when empty OR when current value is Arabic.
  const placeOfBirthField = document.getElementById('placeOfBirth');
  const placeOfBirthCurrent = String(placeOfBirthField?.value || '').trim();
  const placeOfBirthNeedsEnglish = !placeOfBirthCurrent || containsArabicText(placeOfBirthCurrent);

  if (placeOfBirthNeedsEnglish && resolvedBirthPlaceEnglish) {
    if (setFieldById('placeOfBirth', resolvedBirthPlaceEnglish, { highlight: true })) {
      updatedCount += 1;
      updatedFieldIds.push('placeOfBirth');
    }
  } else if (placeOfBirthNeedsEnglish && birthPlaceArabicFromUser) {
      requestTranslationAndUpdateField(birthPlaceArabicFromUser, 'placeOfBirth', 'placeOfBirth', { highlight: true });
  }

  if (arabicFirst) {
    requestTranslationAndUpdateField(arabicFirst, 'firstName', 'arFirstName', { highlight: true });
  }
  if (arabicMiddle) {
    requestTranslationAndUpdateField(arabicMiddle, 'middleName', 'arMiddleName', { highlight: true });
  }
  if (arabicThird) {
    requestTranslationAndUpdateField(arabicThird, 'thirdName', 'arThirdName', { highlight: true });
  }
  if (arabicLast) {
    requestTranslationAndUpdateField(arabicLast, 'lastName', 'arLastName', { highlight: true });
  }

  if (updatedFieldIds.length > 0) {
    const firstField = document.getElementById(updatedFieldIds[0]);
    if (firstField && typeof firstField.scrollIntoView === 'function') {
      firstField.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
  }

  return {
    success: updatedCount > 0,
    updatedCount,
    updatedFieldIds
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request?.action !== 'autofillUserData') {
    return;
  }

  try {
    const result = autofillCustomerFormFromBridge(request.user || {});
    if (!result.success) {
      sendResponse({ success: false, error: 'No matching editable fields were found on this page' });
      return;
    }

    sendResponse({ success: true, updatedCount: result.updatedCount, updatedFieldIds: result.updatedFieldIds });
  } catch (error) {
    sendResponse({ success: false, error: error.message || 'Autofill failed' });
  }

  return true;
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  debugLog('[Content.js] DOM still loading, waiting for DOMContentLoaded');
  document.addEventListener('DOMContentLoaded', () => {
    debugLog('[Content.js] DOMContentLoaded event fired');
    attachArabicFieldListeners();
  });
} else {
  debugLog('[Content.js] DOM already loaded, initializing immediately');
  attachArabicFieldListeners();
}

// Watch for dynamically added content and re-initialize when Arabic fields appear
function observeDynamicContentAdditions() {
  // Wait for document.body to exist
  if (!document.body) {
    debugLog('[Content.js] document.body not ready, retrying in 100ms');
    setTimeout(observeDynamicContentAdditions, 100);
    return;
  }

  if (IS_EDIT_CUSTOMER_PAGE || isHeavyFieldPage()) {
    // Heavy page safety: initial attach is enough; skip global mutation observer.
    return;
  }

  debugLog('[Content.js] Setting up MutationObserver for dynamic field detection');

  if (dynamicContentObserver) {
    return;
  }

  dynamicContentObserver = new MutationObserver((mutations) => {
    try {
      let hasRelevantChanges = false;
      mutations.forEach(mutation => {
        if (mutation.type !== 'childList') {
          return;
        }

        const addedNodes = Array.from(mutation.addedNodes || []);
        if (addedNodes.length === 0) {
          return;
        }

        const hasArabicFields = addedNodes.some(node => {
          if (!node || node.nodeType !== 1) {
            return false;
          }
          if (node.id && Object.prototype.hasOwnProperty.call(fieldMapping, node.id)) {
            return true;
          }
          if (typeof node.querySelectorAll === 'function') {
            return Array.from(node.querySelectorAll('[id]')).some(el =>
              Object.prototype.hasOwnProperty.call(fieldMapping, el.id)
            );
          }
          return false;
        });

        if (hasArabicFields) {
          hasRelevantChanges = true;
        }
      });

      if (hasRelevantChanges) {
        scheduleAttachArabicFieldListeners();
      }
    } catch (error) {
      console.error('[Content.js] MutationObserver callback failed:', error);
    }
  });

  dynamicContentObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  debugLog('[Content.js] MutationObserver started successfully');
}

// Start observer after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', observeDynamicContentAdditions);
} else {
  observeDynamicContentAdditions();
}

debugLog('[Content.js] Arabic to English Extension loaded successfully');
