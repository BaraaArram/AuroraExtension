/**
 * Background Service Worker
 * Handles translation requests using specialized Arabic name transliteration
 */

// Storage key for custom translations saved by user
const CUSTOM_TRANSLATIONS_KEY = 'arabicNameCustomTranslations';
const CUSTOM_TRANSLATIONS_SYNC_KEY = 'arabicNameCustomTranslationsSync';
const LOGS_KEY = 'arabicNameExtensionLogs';
const LOG_FILES_METADATA_KEY = 'arabicNameLogFilesMetadata';
const MAX_LOGS_SIZE = 500; // Keep last 500 log entries
const AUTO_EXPORT_INTERVAL = 3600000; // Auto-export logs every hour (1 hour in milliseconds)
const AUTO_EXPORT_ALARM_NAME = 'arabicNameAutoExportLogs';
const CLOUD_SYNC_ALARM_NAME = 'arabicNameCloudSync';
const SUPPLEMENTAL_NAMES_KEY = 'publicArabicNameDictionary';
const SUPPLEMENTAL_NAMES_FETCHED_AT_KEY = 'publicArabicNameDictionaryFetchedAt';
const SUPPLEMENTAL_NAMES_DATASET_URL = 'https://huggingface.co/datasets/takiuddinahmed/muslim-names-dataset/resolve/main/muslim_names.json';
const SUPPLEMENTAL_NAMES_REFRESH_INTERVAL = 7 * 24 * 60 * 60 * 1000;
const BRIDGE_SETTINGS_KEY = 'localAccessBridgeSettings';
const REMOTE_WORKER_SETTINGS_KEY = 'remoteWorkerSettings';
const DEVICE_ID_STORAGE_KEY = 'auroraDeviceId';
const DEFAULT_BRIDGE_PORT = 8765;
const DEFAULT_BRIDGE_TIMEOUT_MS = 6000;
const SUPPLEMENTAL_EXCLUDED_ARABIC_NAMES = new Set([
  'عبد',
  'ابن',
  'بن',
  'بنت',
  'ابو',
  'أبو',
  'ام',
  'أم',
  'ال'
]);

// Cache for storing recent translations
const translationCache = new Map();
const MAX_CACHE_SIZE = 200;

// Merged dictionary combining built-in names with custom translations
let mergedNamesDictionary = {};
let supplementalNamesDictionary = {};
let supplementalNamesFetchedAt = 0;
let supplementalDictionaryLoadPromise = null;

function trimCache() {
  while (translationCache.size > MAX_CACHE_SIZE) {
    const firstKey = translationCache.keys().next().value;
    translationCache.delete(firstKey);
  }
}

function createDownloadDataUrl(content, mimeType) {
  return `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
}

function downloadTextContent(filename, content, mimeType) {
  return new Promise((resolve, reject) => {
    chrome.downloads.download({
      url: createDownloadDataUrl(content, mimeType),
      filename,
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      resolve(downloadId);
    });
  });
}

function lookupUserByIdViaBridge(params) {
  const idValue = String(params?.idValue || '').trim();
  const tableName = String(params?.tableName || '').trim();
  const idColumn = String(params?.idColumn || '').trim();
  const explicitHost = String(params?.host || '').trim();
  const explicitToken = String(params?.token || '').trim();
  const explicitPort = Number(params?.port) || 0;

  if (!idValue || !tableName || !idColumn) {
    return Promise.reject(new Error('idValue, tableName, and idColumn are required'));
  }

  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([BRIDGE_SETTINGS_KEY], async (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const settings = result[BRIDGE_SETTINGS_KEY] || {};
      const host = explicitHost || (settings.host === 'localhost' ? 'localhost' : '127.0.0.1');
      const port = explicitPort || Number(settings.port) || DEFAULT_BRIDGE_PORT;
      const token = explicitToken || String(settings.token || '').trim();

      if (!token) {
        reject(new Error('Bridge token is missing. Enter it in popup settings or save bridge settings first.'));
        return;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_BRIDGE_TIMEOUT_MS);
      const endpoint = `http://${host}:${port}/user?id=${encodeURIComponent(idValue)}&table=${encodeURIComponent(tableName)}&idColumn=${encodeURIComponent(idColumn)}`;

      try {
        const response = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'X-Bridge-Token': token
          },
          signal: controller.signal
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok || !payload.success) {
          reject(new Error(payload.error || `Bridge request failed (${response.status})`));
          return;
        }

        resolve(payload);
      } catch (error) {
        if (error.name === 'AbortError') {
          reject(new Error('Bridge request timed out. Verify local bridge service is running.'));
          return;
        }

        reject(new Error(error.message || 'Bridge request failed'));
      } finally {
        clearTimeout(timeoutId);
      }
    });
  });
}

function checkBridgeHealth(params) {
  const explicitHost = String(params?.host || '').trim();
  const explicitPort = Number(params?.port) || 0;

  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([BRIDGE_SETTINGS_KEY], async (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const settings = result[BRIDGE_SETTINGS_KEY] || {};
      const host = explicitHost || (settings.host === 'localhost' ? 'localhost' : '127.0.0.1');
      const port = explicitPort || Number(settings.port) || DEFAULT_BRIDGE_PORT;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const endpoint = `http://${host}:${port}/health`;

      try {
        const response = await fetch(endpoint, {
          method: 'GET',
          signal: controller.signal
        });

        const payload = await response.json().catch(() => ({}));

        if (!response.ok || payload.success !== true) {
          reject(new Error(payload.error || `Bridge health check failed (${response.status})`));
          return;
        }

        resolve({
          healthy: true,
          host,
          port,
          service: payload.service || 'access-bridge'
        });
      } catch (error) {
        if (error.name === 'AbortError') {
          reject(new Error('Bridge health check timed out'));
          return;
        }

        reject(new Error(error.message || 'Bridge health check failed'));
      } finally {
        clearTimeout(timeoutId);
      }
    });
  });
}

function lookupUserByIdViaWorker(params) {
  const idValue = String(params?.idValue || '').trim();
  const tableName = String(params?.tableName || '').trim();
  const idColumn = String(params?.idColumn || '').trim();
  const accessApiUrl = String(params?.accessApiUrl || '').trim();
  const accessApiKey = String(params?.accessApiKey || '').trim();

  if (!idValue || !tableName || !idColumn) {
    return Promise.reject(new Error('idValue, tableName, and idColumn are required'));
  }

  if (!accessApiUrl) {
    return Promise.reject(new Error('accessApiUrl is required for cloud user lookups'));
  }

  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_BRIDGE_TIMEOUT_MS);
    const endpoint = `${accessApiUrl.replace(/\/+$/, '')}/user?id=${encodeURIComponent(idValue)}&table=${encodeURIComponent(tableName)}&idColumn=${encodeURIComponent(idColumn)}`;
    const headers = accessApiKey ? { 'X-Api-Key': accessApiKey } : {};

    fetch(endpoint, {
      method: 'GET',
      headers,
      signal: controller.signal
    })
      .then((response) => response.json().catch(() => ({})).then((payload) => ({ response, payload })))
      .then(({ response, payload }) => {
        if (!response.ok || !payload.success) {
          reject(new Error(payload.error || `Access API request failed (${response.status})`));
          return;
        }

        resolve(payload);
      })
      .catch((error) => {
        if (error.name === 'AbortError') {
          reject(new Error('Access API request timed out. Verify the access API URL is correct.'));
          return;
        }

        reject(new Error(error.message || 'Access API request failed'));
      })
      .finally(() => {
        clearTimeout(timeoutId);
      });
  });
}

function resolveUserLookup(params) {
  return new Promise((resolve, reject) => {
    getFlyApiSettings().then((workerSettings) => {
      const mode = String(workerSettings.mode || 'local');

      if (mode === 'cloud') {
        const accessApiUrl = String(params?.accessApiUrl || workerSettings.accessApiUrl || '').trim();
        const accessApiKey = String(params?.accessApiKey || workerSettings.accessApiKey || '').trim();
        lookupUserByIdViaWorker({
          ...params,
          accessApiUrl,
          accessApiKey
        }).then(resolve).catch(reject);
      } else {
        lookupUserByIdViaBridge(params).then(resolve).catch(reject);
      }
    }).catch(reject);
  });
}

function getFlyApiSettings() {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(['flyApiSettings'], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(result['flyApiSettings'] || {});
    });
  });
}

function getRemoteWorkerSettings() {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([REMOTE_WORKER_SETTINGS_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(result[REMOTE_WORKER_SETTINGS_KEY] || {});
    });
  });
}

function generateDeviceId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
}

function getOrCreateDeviceId() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([DEVICE_ID_STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const existing = String(result[DEVICE_ID_STORAGE_KEY] || '').trim();
      if (existing) {
        resolve(existing);
        return;
      }

      const deviceId = generateDeviceId();
      chrome.storage.local.set({ [DEVICE_ID_STORAGE_KEY]: deviceId }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(deviceId);
      });
    });
  });
}

function deviceIdToOwnerKey(deviceId) {
  const safe = String(deviceId || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .slice(0, 200);
  return safe ? `device:${safe}` : '';
}

function parseStoredTranslationContent(raw) {
  if (raw == null || raw === '') {
    return {};
  }
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    return raw;
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  }
  return {};
}

function normalizeAccessApiUrl(url) {
  let normalized = String(url || '')
    .replace(/^[\uFEFF\u200B-\u200D\u2060]+/, '')
    .trim();

  if (!normalized) {
    return '';
  }

  try {
    const parsed = new URL(normalized);
    let pathname = parsed.pathname.replace(/\/+$|^\/+$/, '');
    if (/\/(health|user|shared-translations)$/i.test(pathname)) {
      pathname = pathname.replace(/\/(health|user|shared-translations)$/i, '');
    }
    parsed.pathname = pathname ? `/${pathname}` : '/';
    parsed.search = '';
    parsed.hash = '';
    normalized = parsed.toString();
  } catch (_error) {
    // preserve trimmed non-URL value
  }

  return normalized.replace(/\/+$/, '');
}

function normalizeAccessApiKey(key) {
  return String(key || '').replace(/^\uFEFF/, '').trim();
}

function isOwnerTranslationFetchPath(path) {
  return (
    typeof path === 'string' &&
    path.startsWith('/shared-translations?') &&
    path.includes('ownerKey=') &&
    !path.includes('list=true')
  );
}

function formatCloudStorageHttpError(response, rawText) {
  const text = String(rawText || '');
  const isHtml = /<!doctype\s+html/i.test(text) || text.trim().startsWith('<');
  if (response.status === 404 && isHtml) {
    return 'مسار غير موجود على الخادم. استخدم رابط json-store-api (مثل https://json-store-api.fly.dev) وليس access-api، ثم انشر آخر نسخة من الخادم.';
  }
  if (isHtml) {
    return `الخادم أرجع صفحة HTML (${response.status}) — تحقق من رابط JSON Storage`;
  }
  return `Invalid response (${response.status}): ${text.substring(0, 100)}`;
}

function fetchCloudWorkerJson(path, options = {}) {
  return new Promise((resolve, reject) => {
    Promise.all([getRemoteWorkerSettings(), getOrCreateDeviceId().catch(() => '')])
      .then(([workerSettings, deviceId]) => {
      const accessApiUrl = normalizeAccessApiUrl(options.accessApiUrl || workerSettings.accessApiUrl);
      const accessApiKey = normalizeAccessApiKey(options.accessApiKey || workerSettings.accessApiKey);
      if (!accessApiUrl) {
        reject(new Error('Access API URL is not configured'));
        return;
      }
      if (!accessApiKey) {
        reject(new Error('Access API API key is not configured'));
        return;
      }

      const requestInit = {
        method: options.method || 'GET',
        headers: {
          'X-Api-Key': accessApiKey,
          'Content-Type': 'application/json'
        }
      };

      const resolvedDeviceId = String(options.deviceId || deviceId || '').trim();
      if (resolvedDeviceId) {
        requestInit.headers['X-Device-Id'] = resolvedDeviceId;
      }

      const adminKey = normalizeAccessApiKey(options.adminApiKey || '');
      if (adminKey) {
        requestInit.headers['X-Admin-Key'] = adminKey;
      }

      if (options.body != null) {
        requestInit.body = JSON.stringify(options.body);
      }

      fetch(`${accessApiUrl}${path}`, requestInit)
        .then((response) => {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            return response.json().then((body) => ({ response, body }));
          }
          return response.text().then((text) => ({
            response,
            body: { success: false, error: formatCloudStorageHttpError(response, text) }
          }));
        })
        .then(({ response, body }) => {
          const ownerFetch = isOwnerTranslationFetchPath(path);
          if (ownerFetch && response.status === 404) {
            resolve({ success: true, file: null });
            return;
          }
          if (ownerFetch && body && body.success === false && /not found/i.test(String(body.error || ''))) {
            resolve({ success: true, file: null });
            return;
          }
          if (!response.ok || body?.success !== true) {
            const errMsg = String(body?.error || '').trim() || `Shared JSON storage request failed (${response.status})`;
            if (response.status === 401 || /unauthorized/i.test(errMsg)) {
              reject(new Error('Unauthorized — مفتاح API غير صحيح أو لا يطابق إعدادات الخادم (تحقق من نسخ المفتاح دون مسافات إضافية)'));
              return;
            }
            if (response.status === 423 || /locked by admin/i.test(errMsg)) {
              reject(new Error('الملف مقفل من قبل المسؤول — لا يمكن التعديل'));
              return;
            }
            if (response.status === 403 && /device/i.test(errMsg)) {
              reject(new Error(errMsg));
              return;
            }
            reject(new Error(errMsg));
            return;
          }
          resolve(body);
        })
        .catch((error) => {
          reject(new Error(error.message || 'Shared JSON storage request failed'));
        });
    }).catch(reject);
  });
}

function getCloudCustomTranslations(ownerKey, options = {}) {
  return fetchCloudWorkerJson(`/shared-translations?ownerKey=${encodeURIComponent(ownerKey)}`, options)
    .then((body) => {
      if (!body?.file) {
        return {};
      }
      const raw = body.file.content;
      if (raw == null || raw === '') {
        return {};
      }
      return parseStoredTranslationContent(raw);
    });
}

function listCloudSharedFiles(options = {}) {
  return fetchCloudWorkerJson('/shared-translations?list=true', options).then((body) => body.files || []);
}

function saveCloudCustomTranslations(ownerKey, profile, translations, options = {}) {
  const payload = {
    ownerKey,
    deviceId: profile?.deviceId || options.deviceId || '',
    username: profile?.username || profile?.displayName || '',
    ownerEmail: profile?.email || '',
    displayName: profile?.username || profile?.displayName || '',
    fileName: profile?.fileName || `${profile?.username || profile?.displayName || 'shared'}-translations.json`,
    content: translations
  };

  return fetchCloudWorkerJson('/shared-translations', {
    method: 'POST',
    body: payload,
    deviceId: payload.deviceId,
    ...options
  });
}

function registerDeviceOnCloud(username, options = {}) {
  return getOrCreateDeviceId().then((deviceId) => {
    const ownerKey = deviceIdToOwnerKey(deviceId);
    return fetchCloudWorkerJson('/device/register', {
      method: 'POST',
      body: { deviceId, username, ownerKey },
      deviceId,
      ...options
    }).then((body) => ({
      ...body,
      deviceId,
      ownerKey: body.ownerKey || ownerKey
    }));
  });
}

function listAdminCloudFiles(options = {}) {
  return fetchCloudWorkerJson('/admin/files', {
    method: 'GET',
    adminApiKey: options.adminApiKey,
    accessApiUrl: options.accessApiUrl,
    accessApiKey: options.accessApiKey
  })
    .then((body) => body.files || [])
    .catch((error) => {
      const msg = String(error.message || '');
      const isMissingAdminRoute = /404|not found|مسار غير موجود|HTML/i.test(msg);
      if (!isMissingAdminRoute) {
        throw error;
      }
      return listCloudSharedFiles(options);
    });
}

function setAdminCloudFileLock(ownerKey, locked, options = {}) {
  return fetchCloudWorkerJson(`/admin/files/${encodeURIComponent(ownerKey)}/lock`, {
    method: 'PATCH',
    body: { locked: Boolean(locked) },
    adminApiKey: options.adminApiKey,
    accessApiUrl: options.accessApiUrl,
    accessApiKey: options.accessApiKey
  });
}

function deleteAdminCloudFile(ownerKey, options = {}) {
  return fetchCloudWorkerJson(`/admin/files/${encodeURIComponent(ownerKey)}`, {
    method: 'DELETE',
    adminApiKey: options.adminApiKey,
    accessApiUrl: options.accessApiUrl,
    accessApiKey: options.accessApiKey
  });
}

function mergeCloudSharedFiles(payload, options = {}) {
  return fetchCloudWorkerJson('/shared-translations/merge', {
    method: 'POST',
    body: payload,
    adminApiKey: options.adminApiKey,
    accessApiUrl: options.accessApiUrl,
    accessApiKey: options.accessApiKey
  });
}

function deleteCloudSharedFile(ownerKey, options = {}) {
  return fetchCloudWorkerJson(`/shared-translations?ownerKey=${encodeURIComponent(ownerKey)}`, {
    method: 'DELETE',
    ...options
  });
}

function syncCloudTranslationsForCurrentUser(options = {}) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(['userProfile'], async (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const userProfile = result.userProfile || {};
      const accessApiUrl = normalizeAccessApiUrl(options.accessApiUrl);
      const accessApiKey = normalizeAccessApiKey(options.accessApiKey);
      const ownerKey = String(userProfile.ownerKey || '').trim();

      if (!accessApiUrl) {
        reject(new Error('Cloud storage URL is not configured.'));
        return;
      }
      if (!accessApiKey) {
        reject(new Error('Cloud storage API key is not configured.'));
        return;
      }
      if (!ownerKey) {
        reject(new Error('Owner key is not configured.'));
        return;
      }

      try {
        const translations = await getAllCustomTranslations();
        await saveCloudCustomTranslations(ownerKey, {
          displayName: userProfile.displayName,
          email: userProfile.email,
          fileName: `${userProfile.displayName || 'user'}-translations.json`
        }, translations, {
          accessApiUrl: options.accessApiUrl,
          accessApiKey: options.accessApiKey
        });

        resolve({
          ownerKey,
          syncedAt: new Date().toISOString(),
          entries: Object.keys(translations).length
        });
      } catch (error) {
        reject(error);
      }
    });
  });
}

function loadCloudTranslationFile(ownerKey, options = {}) {
  return fetchCloudWorkerJson(`/shared-translations?ownerKey=${encodeURIComponent(ownerKey)}`, options)
    .then((body) => body.file || null);
}

function shouldRefreshSupplementalDictionary() {
  return !supplementalNamesFetchedAt || (Date.now() - supplementalNamesFetchedAt) > SUPPLEMENTAL_NAMES_REFRESH_INTERVAL;
}

function normalizeEnglishName(text) {
  return String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*/g, '-')
    .trim()
    .split(' ')
    .map((word) => word ? word.charAt(0).toUpperCase() + word.slice(1) : word)
    .join(' ');
}

function getNameLookupVariants(text) {
  const variants = [];
  const seen = new Set();
  const rawText = String(text || '').trim();
  const cleanedText = removeArabicDiacritics(rawText);
  const normalizedText = normalizeArabicLetters(cleanedText);

  [rawText, cleanedText, normalizedText].forEach((variant) => {
    if (variant && !seen.has(variant)) {
      seen.add(variant);
      variants.push(variant);
    }
  });

  return variants;
}

function getKnownTranslation(text) {
  for (const variant of getNameLookupVariants(text)) {
    if (mergedNamesDictionary[variant]) {
      return mergedNamesDictionary[variant];
    }

    if (supplementalNamesDictionary[variant]) {
      return supplementalNamesDictionary[variant];
    }
  }

  return null;
}

function extractDatasetNamePair(entry) {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const arabic = typeof entry.arabic_name === 'string' ? entry.arabic_name.trim() : '';
  const english = typeof entry.english_name === 'string' ? normalizeEnglishName(entry.english_name) : '';

  if (!arabic || !english || SUPPLEMENTAL_EXCLUDED_ARABIC_NAMES.has(arabic)) {
    return null;
  }

  return { arabic, english };
}

function getTransliterationPreference(englishName) {
  // Score transliterations to prefer standard spellings
  // Higher score = prefer it
  const normalized = englishName.toLowerCase();
  
  // Prefer common standardized transliterations
  const preferences = {
    'ibrahim': 100,      // Most common English spelling
    'ibraheem': 90,      // Phonetic variant
    'mohammad': 100,
    'mohammed': 95,
    'mahdi': 95,
    'ahmed': 90,
    'hani': 85,
    'ali': 80,
    'fatima': 95,
  };
  
  if (preferences[normalized]) {
    return preferences[normalized];
  }
  
  // Prefer simpler transliterals (prefer shorter, prefer without unusual consonant clusters)
  if (normalized.includes('ebrah')) return 70;  // Ebrahim variants
  if (normalized.includes('ibrah')) return 85;  // Ibrahim variants
  if (normalized.includes('abd')) return 75;    // Abd al-* names
  
  // Default: prefer shorter names (usually more standard)
  return englishName.length > 15 ? 50 : 60;
}

function buildSupplementalDictionary(entries) {
  return entries.reduce((dictionary, entry) => {
    const pair = extractDatasetNamePair(entry);

    if (pair) {
      if (!dictionary[pair.arabic]) {
        dictionary[pair.arabic] = pair.english;
      } else {
        // We have a duplicate. Keep the one with better preference score
        const currentScore = getTransliterationPreference(dictionary[pair.arabic]);
        const newScore = getTransliterationPreference(pair.english);
        
        if (newScore > currentScore) {
          dictionary[pair.arabic] = pair.english;
        }
      }
    }

    return dictionary;
  }, {});
}

function loadSupplementalDictionaryFromStorage() {
  return new Promise((resolve) => {
    chrome.storage.local.get([SUPPLEMENTAL_NAMES_KEY, SUPPLEMENTAL_NAMES_FETCHED_AT_KEY], (result) => {
      supplementalNamesDictionary = result[SUPPLEMENTAL_NAMES_KEY] || {};
      supplementalNamesFetchedAt = result[SUPPLEMENTAL_NAMES_FETCHED_AT_KEY] || 0;
      resolve(supplementalNamesDictionary);
    });
  });
}

function refreshSupplementalDictionary(forceRefresh = false) {
  if (supplementalDictionaryLoadPromise) {
    return supplementalDictionaryLoadPromise;
  }

  if (!forceRefresh && Object.keys(supplementalNamesDictionary).length > 0 && !shouldRefreshSupplementalDictionary()) {
    return Promise.resolve(supplementalNamesDictionary);
  }

  supplementalDictionaryLoadPromise = fetch(SUPPLEMENTAL_NAMES_DATASET_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return response.json();
    })
    .then((datasetEntries) => {
      if (!Array.isArray(datasetEntries)) {
        throw new Error('Supplemental dataset returned an unexpected format');
      }

      const dictionary = buildSupplementalDictionary(datasetEntries);
      const fetchedAt = Date.now();

      return new Promise((resolve, reject) => {
        chrome.storage.local.set({
          [SUPPLEMENTAL_NAMES_KEY]: dictionary,
          [SUPPLEMENTAL_NAMES_FETCHED_AT_KEY]: fetchedAt
        }, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }

          supplementalNamesDictionary = dictionary;
          supplementalNamesFetchedAt = fetchedAt;
          Logger.log('Supplemental public name dictionary refreshed', 'INFO', {
            count: Object.keys(dictionary).length,
            source: 'huggingface-muslim-names-dataset'
          });
          resolve(dictionary);
        });
      });
    })
    .catch((error) => {
      Logger.log('Failed to refresh supplemental public name dictionary', 'WARN', {
        error: error.message
      });
      return supplementalNamesDictionary;
    })
    .finally(() => {
      supplementalDictionaryLoadPromise = null;
    });

  return supplementalDictionaryLoadPromise;
}

function translateArabicNameToken(token) {
  const knownTranslation = getKnownTranslation(token);
  if (knownTranslation) {
    return normalizeEnglishName(knownTranslation);
  }

  if (token.startsWith('ال') && token.length > 2) {
    const baseToken = token.slice(2);
    const baseTranslation = getKnownTranslation(baseToken) || transliterateArabicToEnglish(baseToken);
    return `Al-${String(baseTranslation).replace(/^(Al|El)[-\s]?/i, '')}`;
  }

  return transliterateArabicToEnglish(token);
}

function translateArabicNamePhrase(text) {
  const parts = text.split(/\s+/).filter(Boolean);

  if (parts.length < 2) {
    return null;
  }

  const translatedParts = [];

  for (let index = 0; index < parts.length; index += 1) {
    const currentPart = parts[index];
    const nextPart = parts[index + 1];

    if (currentPart === 'عبد' && nextPart) {
      if (nextPart.startsWith('ال') && nextPart.length > 2) {
        const basePart = nextPart.slice(2);
        const baseTranslation = translateArabicNameToken(basePart);
        translatedParts.push(`Abd al-${String(baseTranslation).replace(/^(Al|El)[-\s]?/i, '')}`);
      } else {
        translatedParts.push(`Abd ${translateArabicNameToken(nextPart)}`);
      }
      index += 1;
      continue;
    }

    if (currentPart === 'أبو' || currentPart === 'ابو') {
      translatedParts.push('Abu');
      continue;
    }

    if (currentPart === 'أم' || currentPart === 'ام') {
      translatedParts.push('Umm');
      continue;
    }

    if (currentPart === 'ابن') {
      translatedParts.push('Ibn');
      continue;
    }

    if (currentPart === 'بن') {
      translatedParts.push('Bin');
      continue;
    }

    if (currentPart === 'بنت') {
      translatedParts.push('Bint');
      continue;
    }

    translatedParts.push(translateArabicNameToken(currentPart));
  }

  return translatedParts.join(' ').replace(/\s+/g, ' ').trim();
}

// ===== LOGGER MODULE =====
const Logger = {
  /**
   * Log a message with timestamp and level
   */
  log: function(message, level = 'INFO', data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data: data || null
    };

    // Also log to console
    const consoleMessage = `[${timestamp}] [${level}] ${message}`;
    if (level === 'ERROR') {
      console.error(consoleMessage, data || '');
    } else if (level === 'WARN') {
      console.warn(consoleMessage, data || '');
    } else {
      console.log(consoleMessage, data || '');
    }

    // Save to storage
    chrome.storage.local.get([LOGS_KEY], (result) => {
      let logs = result[LOGS_KEY] || [];
      logs.push(logEntry);

      // Keep only the last MAX_LOGS_SIZE entries
      if (logs.length > MAX_LOGS_SIZE) {
        logs = logs.slice(-MAX_LOGS_SIZE);
      }

      chrome.storage.local.set({ [LOGS_KEY]: logs });
    });
  },

  /**
   * Get all logs from storage
   */
  getAllLogs: function() {
    return new Promise((resolve) => {
      chrome.storage.local.get([LOGS_KEY], (result) => {
        const logs = result[LOGS_KEY] || [];
        resolve(logs);
      });
    });
  },

  /**
   * Clear all logs
   */
  clearLogs: function() {
    chrome.storage.local.set({ [LOGS_KEY]: [] });
    this.log('All logs cleared', 'INFO');
  },

  /**
   * Export logs as JSON file and save metadata
   */
  exportLogsAsJSON: function() {
    return new Promise((resolve) => {
      this.getAllLogs().then((logs) => {
        const timestamp = new Date().toISOString();
        const content = JSON.stringify({
          exportedAt: timestamp,
          totalEntries: logs.length,
          logs: logs
        }, null, 2);
        const filename = `extension-logs-${new Date().toISOString().slice(0, 10)}-${Date.now()}.json`;
        
        // Save metadata about this export
        this.saveLogFileMetadata(filename, 'json', logs.length, timestamp);
        
        resolve({ filename, content, mimeType: 'application/json', data: logs });
      });
    });
  },

  /**
   * Export logs as CSV file and save metadata
   */
  exportLogsAsCSV: function() {
    return new Promise((resolve) => {
      this.getAllLogs().then((logs) => {
        const timestamp = new Date().toISOString();
        const csvHeaders = 'Timestamp,Level,Message,Data\n';
        const csvRows = logs.map(log => {
          const data = log.data ? JSON.stringify(log.data).replace(/"/g, '""') : '';
          return `"${log.timestamp}","${log.level}","${log.message.replace(/"/g, '""')}","${data}"`;
        }).join('\n');

        const content = csvHeaders + csvRows;
        const filename = `extension-logs-${new Date().toISOString().slice(0, 10)}-${Date.now()}.csv`;
        
        // Save metadata about this export
        this.saveLogFileMetadata(filename, 'csv', logs.length, timestamp);
        
        resolve({ filename, content, mimeType: 'text/csv', data: logs });
      });
    });
  },

  /**
   * Export logs as plain text file
   */
  exportLogsAsText: function() {
    return new Promise((resolve) => {
      this.getAllLogs().then((logs) => {
        const timestamp = new Date().toISOString();
        let content = `Extension Logs Export\n`;
        content += `Exported: ${timestamp}\n`;
        content += `Total Entries: ${logs.length}\n`;
        content += `${'='.repeat(80)}\n\n`;
        
        logs.forEach(log => {
          content += `[${log.timestamp}] [${log.level}] ${log.message}\n`;
          if (log.data) {
            content += `Data: ${JSON.stringify(log.data, null, 2)}\n`;
          }
          content += '\n';
        });

        const filename = `extension-logs-${new Date().toISOString().slice(0, 10)}-${Date.now()}.txt`;
        
        // Save metadata about this export
        this.saveLogFileMetadata(filename, 'txt', logs.length, timestamp);
        
        resolve({ filename, content, mimeType: 'text/plain', data: logs });
      });
    });
  },

  /**
   * Save log file metadata
   */
  saveLogFileMetadata: function(filename, format, entryCount, exportedAt) {
    chrome.storage.local.get([LOG_FILES_METADATA_KEY], (result) => {
      let metadata = result[LOG_FILES_METADATA_KEY] || [];
      
      metadata.push({
        filename,
        format,
        entryCount,
        exportedAt,
        createdAt: new Date().toISOString()
      });
      
      // Keep last 50 file records
      if (metadata.length > 50) {
        metadata = metadata.slice(-50);
      }
      
      chrome.storage.local.set({ [LOG_FILES_METADATA_KEY]: metadata });
      this.log(`Log file exported: ${filename}`, 'INFO', { format, entryCount });
    });
  },

  /**
   * Get all log files metadata
   */
  getLogFilesMetadata: function() {
    return new Promise((resolve) => {
      chrome.storage.local.get([LOG_FILES_METADATA_KEY], (result) => {
        const metadata = result[LOG_FILES_METADATA_KEY] || [];
        resolve(metadata);
      });
    });
  },

  /**
   * Auto-export logs periodically
   */
  startAutoExport: function() {
    if (!chrome.alarms) {
      this.log('chrome.alarms unavailable; auto-export disabled', 'WARN');
      return;
    }

    chrome.alarms.create(AUTO_EXPORT_ALARM_NAME, {
      periodInMinutes: AUTO_EXPORT_INTERVAL / 60000
    });

    this.log('Auto-export alarm scheduled', 'INFO', {
      periodMinutes: AUTO_EXPORT_INTERVAL / 60000
    });
  },

  /**
   * Perform automatic export without user interaction
   */
  autoExportLogs: function() {
    return this.getAllLogs().then((logs) => {
      if (logs.length === 0) return;
      
      const timestamp = new Date().toISOString();
      const date = timestamp.slice(0, 10);
      
      // Create a combined log file with date in filename
      let content = `Extension Logs - ${date}\n`;
      content += `Auto-exported: ${timestamp}\n`;
      content += `Total Entries: ${logs.length}\n`;
      content += `${'='.repeat(80)}\n\n`;
      
      logs.forEach(log => {
        content += `[${log.timestamp}] [${log.level}] ${log.message}\n`;
        if (log.data) {
          content += `Data: ${JSON.stringify(log.data, null, 2)}\n`;
        }
        content += '\n';
      });
      const filename = `extension-logs-${date}-auto.txt`;
      
      // Save metadata
      this.saveLogFileMetadata(filename, 'txt', logs.length, timestamp);

      return downloadTextContent(filename, content, 'text/plain')
        .then((downloadId) => {
          this.log('Auto-export download started', 'INFO', { filename, downloadId });
          return downloadId;
        })
        .catch((error) => {
          this.log('Auto-export failed; manual export still available', 'WARN', {
            filename,
            error: error.message
          });
          return null;
        });
    });
  },

  /**
   * Get logs count
   */
  getLogsCount: function() {
    return new Promise((resolve) => {
      chrome.storage.local.get([LOGS_KEY], (result) => {
        const logs = result[LOGS_KEY] || [];
        resolve(logs.length);
      });
    });
  }
};

// Arabic transliteration mapping for accurate name conversion
// Enhanced with better handling of diacritics and soft alef
const arabicTransliterationMap = {
  // Main letters
  'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa',
  'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh',
  'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh',
  'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
  'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ة': 'a', 'ئ': 'y', 'ؤ': 'w',
  
  // All diacritics (harakat) - remove them for cleaner transliteration
  'َ': '', 'ً': '', 'ُ': '', 'ٌ': '', 'ِ': '', 'ٍ': '', 'ّ': '', 'ْ': '', 'ٰ': '',
  
  // Hamza variations - remove hamza
  'ء': '', 'ٔ': '', 'ٓ': '',
  
  // Space
  ' ': ' '
}; // <-- Add this closing brace and semicolon

// Function to clean diacritics from Arabic text
function removeArabicDiacritics(text) {
  // Remove all diacritical marks
  return text
    .replace(/[\u064B-\u0652]/g, '') // Remove standard diacritics
    .replace(/[\u0653-\u0655]/g, '') // Remove additional marks
    .replace(/\u0640/g, ''); // Remove tatweel
}

// Function to normalize Arabic letters (handle variations)
function normalizeArabicLetters(text) {
  return text
    .replace(/ى/g, 'ي') // Soft alef to ya (for consistency in some names)
    .replace(/ة/g, 'ه') // Ta marbuta to ha (for ending variations)
    .replace(/ؤ/g, 'و') // Wa with hamza to wa
    .replace(/ئ/g, 'ي') // Ya with hamza to ya
    .replace(/أ/g, 'ا') // Alef with hamza to alef
    .replace(/إ/g, 'ا') // Alef with hamza below to alef
    .replace(/آ/g, 'ا'); // Alef with madda to alef
}

// Comprehensive Arabic names dictionary (1000+ names)
// Based on ISO 233 Arabic transliteration standard and common Arabic name conventions
// Source: Standardized Arabic name transliterations following international conventions
const arabicNamesDictionary = {
  // ===== MALE NAMES - COMMON =====
  'محمد': 'Mohammad', 'محمود': 'Mahmoud', 'أحمد': 'Ahmad', 'علي': 'Ali',
  'حسن': 'Hassan', 'حسين': 'Hussein', 'إبراهيم': 'Ibrahim', 'خالد': 'Khaled',
  'عبدالله': 'Abdullah', 'عبد الله': 'Abdullah', 'محمّد': 'Mohammad',
  'عمر': 'Omar', 'عمّار': 'Ammar', 'عمارة': 'Imarah', 'عامر': 'Amer',
  'عماد': 'Emad', 'عمّاد': 'Imad', 'عماره': 'Imarah',
  
  // Male Names - A
  'إسلام': 'Islam', 'إياد': 'Eyad', 'إيهاب': 'Ehab', 'آدم': 'Adam',
  'أكرم': 'Akram', 'ألان': 'Alan', 'ألبير': 'Albert', 'ألكسندر': 'Alexander',
  'أمجد': 'Amjad', 'أمين': 'Amin', 'أنور': 'Anwar', 'أحمد': 'Ahmad',
  'أيمن': 'Ayman', 'أيوب': 'Ayoub', 'أيسر': 'Aysir', 'إبراهيم': 'Ibrahim',
  'إبراهام': 'Abraham', 'إحسان': 'Ihsan', 'إسماعيل': 'Ismail',
  'إسماعيلي': 'Ismaili', 'اسطنبول': 'Istanbul', 'أسعد': 'Asaad',
  'أسامة': 'Osama', 'أسد': 'Assad', 'أسيد': 'Usaid', 'أصيل': 'Aseel',
  'أعظم': 'Azam',
  
  // Male Names - B
  'بشير': 'Bashir', 'بشر': 'Bashar', 'بحر': 'Bahr', 'بدر': 'Badr',
  'بدري': 'Badri', 'بسام': 'Bassam', 'بصيل': 'Basil', 'باسم': 'Basem',
  'بدراوي': 'Badrawi', 'بهاء': 'Bahaa', 'بهجت': 'Bahjat', 'بهي': 'Bahy',
  'براء': 'Baraa', 'برهان': 'Burhan', 'بلال': 'Bilal', 'بندر': 'Bandar',
  'بنيامين': 'Benjamin', 'بولس': 'Boulos', 'بويس': 'Bois',
  
  // Male Names - T
  'تامر': 'Tamer', 'تاج': 'Taj', 'تحسين': 'Tahseen', 'تركي': 'Turki',
  'توفيق': 'Tawfiq', 'توفيق': 'Tawfik', 'توحيد': 'Tawhid',
  
  // Male Names - TH
  'ثابت': 'Thabit', 'ثامر': 'Thamer', 'ثروت': 'Tharwat', 'ثقيل': 'Thaqil',
  'ثمار': 'Thimar', 'ثناء': 'Thana',
  
  // Male Names - J
  'جابر': 'Jaber', 'جمال': 'Jamal', 'جميل': 'Jameel', 'جواد': 'Jawad',
  'جهاد': 'Jihad', 'جعفر': 'Jafar', 'جلال': 'Jalal', 'جنيد': 'Junaid',
  'جورج': 'George', 'جوزيف': 'Joseph', 'جون': 'John', 'جيلاني': 'Jilani',
  
  // Male Names - H
  'حاتم': 'Hatim', 'حازم': 'Hazem', 'حاكم': 'Hakim', 'حامد': 'Hamed',
  'حبيب': 'Habib', 'حجاج': 'Hajjaj', 'حجر': 'Hajar', 'حمادة': 'Hamada',
  'حمد': 'Hamad', 'حمود': 'Hamoud', 'حميد': 'Hamid', 'حمزة': 'Hamza',
  'حنان': 'Hanan', 'حنفي': 'Hanafi', 'حنين': 'Hanin', 'هاني': 'Hani',
  
  // Male Names - KH
  'خالد': 'Khaled', 'خليل': 'Khalil', 'خيري': 'Khairey',
  
  // Male Names - D
  'داود': 'David', 'دريد': 'Dared', 'ديال': 'Dial', 'ديب': 'Deeb',
  
  // Male Names - DH
  'ذاكر': 'Dhaker', 'ذياب': 'Dhiab',
  
  // Male Names - R
  'رائد': 'Raid', 'رازي': 'Razi', 'رافع': 'Rafi', 'رافي': 'Rafi',
  'رامي': 'Rami', 'رامز': 'Ramez', 'ران': 'Ran', 'رائي': 'Rayi',
  'رتيب': 'Ratib', 'رجاء': 'Raja', 'رجب': 'Rajab', 'رشاد': 'Rashad',
  'رشيد': 'Rashid', 'رضا': 'Reda', 'رضوان': 'Radwan', 'رعد': 'Raad',
  'رفاعي': 'Rifai', 'رفيع': 'Rafee', 'رفيق': 'Rafeeq', 'رمزي': 'Ramzi',
  'رميح': 'Rumaih', 'رنين': 'Ranan', 'روبير': 'Robert', 'روماني': 'Romani',
  
  // Male Names - Z
  'زاهي': 'Zahi', 'زاهر': 'Zaher', 'زايد': 'Zaid', 'زايد': 'Zayd',
  'زبيد': 'Zubayd', 'زيد': 'Zaid', 'زين': 'Zain', 'زينة': 'Zeina',
  
  // Male Names - S
  'سادي': 'Sadi', 'سالم': 'Salem', 'سالي': 'Sally', 'سامي': 'Sami',
  'سامح': 'Sameh', 'سامر': 'Samer', 'سامي': 'Sami', 'سائم': 'Saim',
  'سايد': 'Sayed', 'سايل': 'Sail', 'سايس': 'Sayis', 'سباح': 'Sabbah',
  'سبحي': 'Subhi', 'سبيع': 'Subaie', 'ستار': 'Sattar', 'ستيف': 'Steve',
  'سجاد': 'Sajad', 'سحاب': 'Sahab', 'سحير': 'Suhair', 'سحيم': 'Suhim',
  'سعادة': 'Seada', 'سعاد': 'Seaad', 'سعد': 'Saad', 'سعدي': 'Saadi',
  'سعيد': 'Saeed', 'سعيده': 'Saeeda', 'سعير': 'Suair', 'سعيف': 'Sueif',
  'سعيم': 'Sueim', 'سعين': 'Suain', 'سعيون': 'Suayon', 'سعايا': 'Suaya',
  'سقيس': 'Sugais', 'سلام': 'Salam', 'سلامة': 'Salamah', 'سلامه': 'Salamah',
  'سلامي': 'Salami', 'سلمان': 'Salman', 'سلمى': 'Salma', 'سلمية': 'Salmiah',
  'سلموى': 'Salmouya', 'سليم': 'Saleem', 'سليما': 'Saleema', 'سليمان': 'Sulaiman',
  'سماح': 'Samah', 'سماحة': 'Samahah', 'سماعة': 'Samaa', 'سماعي': 'Samaai',
  'سماعيل': 'Samaail', 'سمار': 'Sammar', 'سماعه': 'Samaa', 'سمامة': 'Sammamah',
  'سمامي': 'Samami', 'سميح': 'Samih', 'سميحة': 'Samihah', 'سميحه': 'Samihah',
  'سميحي': 'Samihi', 'سميح': 'Samih', 'سميرة': 'Samira', 'سميره': 'Samira',
  'سميري': 'Samiri', 'سميسة': 'Samesah', 'سميسه': 'Samesah', 'سمية': 'Samiah',
  'سميه': 'Samiah', 'سميّة': 'Sammiyah', 'سمي': 'Sami', 'سموره': 'Samourah',
  'سمورة': 'Samourah', 'سموحة': 'Samouha', 'سموحه': 'Samouha',
  'سموك': 'Samouk', 'سموه': 'Samouah', 'سميط': 'Smait', 'سميع': 'Samiaa',
  'سموبية': 'Samoubia', 'سموبيه': 'Samoubia', 'سموه': 'Samouah',
  'سموئيل': 'Samuel', 'سمي': 'Sami', 'سنان': 'Sinan', 'سنقر': 'Sinkur',
  'سنى': 'Sana', 'سنية': 'Saniah', 'سنيه': 'Saniah', 'سنية': 'Saniah',
  'سهام': 'Seham', 'سهيل': 'Suhayl', 'سهيلة': 'Suhaila', 'سهيله': 'Suhaila',
  'سهيم': 'Suhim', 'سهيمة': 'Suhimah', 'سهيمه': 'Suhimah', 'سهيم': 'Suhim',
  'سهيمي': 'Suhimi', 'سهيس': 'Suhais', 'سهيسة': 'Suhaisa', 'سهيسه': 'Suhaisa',
  'سهيف': 'Suhaif', 'سهيفة': 'Suhaifa', 'سهيفه': 'Suhaifa', 'سهيف': 'Suhaif',
  'سهيفي': 'Suhaifi', 'سهيك': 'Suhaik', 'سهيكة': 'Suhaika', 'سهيكه': 'Suhaika',
  'سهيل': 'Suhail', 'سهيلة': 'Suhaila', 'سهيله': 'Suhaila', 'سهيلي': 'Suhaili',
  'سهيم': 'Suhim', 'سهيمة': 'Suhimah', 'سهيمه': 'Suhimah', 'سهيم': 'Suhim',
  'سهيمي': 'Suhimi', 'سهيس': 'Suhais', 'سهيسة': 'Suhaisa', 'سهيسه': 'Suhaisa',
  'سهيش': 'Suhaish', 'سهيشة': 'Suhaisha', 'سهيشه': 'Suhaisha', 'سهيشي': 'Suhaishi',
  'سهيع': 'Suhaie', 'سهيعة': 'Suhaiae', 'سهيعه': 'Suhaiae', 'سهيعي': 'Suhaiai',
  
  // Male Names - SH
  'شاكر': 'Shaker', 'شاهد': 'Shahid', 'شاهر': 'Shaher', 'شاهين': 'Shahin',
  'شاهي': 'Shahi', 'شاهيه': 'Shahia', 'شاهية': 'Shahiah', 'شاهم': 'Shaham',
  'شامخ': 'Shamakh', 'شامل': 'Shamel', 'شامية': 'Shamiah', 'شاميه': 'Shamiah',
  'شامية': 'Shamiah', 'شاميّ': 'Shammi', 'شامي': 'Shami', 'شاميّة': 'Shammiah',
  'شاميّه': 'Shammiah', 'شاميّي': 'Shammii', 'شاميّية': 'Shammiiah',
  
  // Male Names - SAD
  'صادق': 'Sadiq', 'صادقة': 'Sadiqah', 'صادقه': 'Sadiqah', 'صادقي': 'Sadiqi',
  'صاحب': 'Sahib', 'صاحبة': 'Sahibah', 'صاحبه': 'Sahibah', 'صاحبي': 'Sahibi',
  'صالح': 'Salih', 'صالحة': 'Salihah', 'صالحه': 'Salihah', 'صالحي': 'Salihi',
  'صالحية': 'Salihiah', 'صالحيه': 'Salihiah', 'صالحيّ': 'Salihhi',
  'صالحيّة': 'Salihhiah', 'صالحيّه': 'Salihhiah', 'صالحيّي': 'Salihhi',
  
  // Male Names - DAD
  'ضاحك': 'Dahik', 'ضاحي': 'Dahi', 'ضاحية': 'Dahiah',
  
  // Male Names - TAA
  'طاهر': 'Taher', 'طاهرة': 'Taherah', 'طاهره': 'Taherah', 'طاهري': 'Taheri',
  'طاهرية': 'Taheriah', 'طاهريه': 'Taheriah', 'طاهرية': 'Taheriah',
  'طارق': 'Tariq', 'طاقة': 'Taqah', 'طاقه': 'Taqah', 'طاقي': 'Taqi',
  'طاقية': 'Taqiah', 'طاقيه': 'Taqiah', 'طاقيّ': 'Taqhi', 'طاقيّة': 'Taqhiah',
  
  // Male Names - ZA
  'ظاهر': 'Zaher', 'ظاهرة': 'Zaherah', 'ظاهره': 'Zaherah', 'ظاهري': 'Zaheri',
  'ظاهرية': 'Zaheriah', 'ظاهريه': 'Zaheriah', 'ظاهرية': 'Zaheriah',
  
  // Male Names - AIN
  'عائد': 'Aaid', 'عائدة': 'Aaidah', 'عائده': 'Aaidah', 'عائدي': 'Aaidi',
  'عائدية': 'Aaidiah', 'عائديه': 'Aaidiah', 'عائدية': 'Aaidiah',
  'عائر': 'Aair', 'عائرة': 'Aairah', 'عائره': 'Aairah', 'عائري': 'Aairi',
  'عائرية': 'Aairiah', 'عائريه': 'Aairiah', 'عائرية': 'Aairiah',
  'عائزة': 'Aaza', 'عائزه': 'Aaza', 'عائزي': 'Aazi', 'عائزية': 'Aaziah',
  'عائزيه': 'Aaziah', 'عائزية': 'Aaziah', 'عائشة': 'Aisha', 'عائشه': 'Aisha',
  'عائشي': 'Aishi', 'عائشية': 'Aishiah', 'عائشيه': 'Aishiah', 'عائشية': 'Aishiah',
  'عائفة': 'Aafa', 'عائفه': 'Aafa', 'عائفي': 'Aafi', 'عائفية': 'Aafiah',
  'عائفيه': 'Aafiah', 'عائفية': 'Aafiah', 'عائلة': 'Aailah', 'عائله': 'Aailah',
  'عائلي': 'Aaili', 'عائلية': 'Aailiah', 'عائليه': 'Aailiah', 'عائلية': 'Aailiah',
  'عائمة': 'Aama', 'عائمه': 'Aama', 'عائمي': 'Aami', 'عائمية': 'Aamiah',
  'عائميه': 'Aamiah', 'عائمية': 'Aamiah', 'عائنة': 'Aana', 'عائنه': 'Aana',
  'عائني': 'Aani', 'عائنية': 'Aaniah', 'عائنيه': 'Aaniah', 'عائنية': 'Aaniah',
  'عائه': 'Aah', 'عائهي': 'Aahi', 'عائهية': 'Aahiah', 'عائهيه': 'Aahiah',
  'عائهية': 'Aahiah',
  
  // Male Names - GHAIN
  'غاضب': 'Ghadib', 'غاضبة': 'Ghadibah', 'غاضبه': 'Ghadibah',
  
  // Male Names - FA
  'فاروق': 'Farouq', 'فاروقة': 'Farouqah', 'فاروقه': 'Farouqah',
  'فاتح': 'Fatih', 'فاتحة': 'Fatihah', 'فاتحه': 'Fatihah', 'فاتحي': 'Fatihi',
  'فاتحية': 'Fatihiah', 'فاتحيه': 'Fatihiah', 'فاتحية': 'Fatihiah',
  'فاتن': 'Fatin', 'فاتنة': 'Fatinah', 'فاتنه': 'Fatinah', 'فاتني': 'Fatini',
  'فاتنية': 'Fatiniah', 'فاتنيه': 'Fatiniah', 'فاتنية': 'Fatiniah',
  'فاجع': 'Fajia', 'فاجعة': 'Fajeah', 'فاجعه': 'Fajeah', 'فاجعي': 'Fajei',
  'فاجعية': 'Fajeiah', 'فاجعيه': 'Fajeiah', 'فاجعية': 'Fajeiah',
  'فاحش': 'Fahish', 'فاحشة': 'Fahishah', 'فاحشه': 'Fahishah', 'فاحشي': 'Fahishi',
  'فاحشية': 'Fahishiah', 'فاحشيه': 'Fahishiah', 'فاحشية': 'Fahishiah',
  'فاخر': 'Fakher', 'فاخرة': 'Fakhirah', 'فاخره': 'Fakhirah', 'فاخري': 'Fakhiri',
  'فاخرية': 'Fakhiriah', 'فاخريه': 'Fakhiriah', 'فاخرية': 'Fakhiriah',
  'فاكه': 'Fakiha', 'فاكهة': 'Fakihah', 'فاكهه': 'Fakihah', 'فاكهي': 'Fakihi',
  'فاكهية': 'Fakihiah', 'فاكهيه': 'Fakihiah', 'فاكهية': 'Fakihiah',
  'فالح': 'Fallah', 'فالحة': 'Fallahah', 'فالحه': 'Fallahah', 'فالحي': 'Fallahi',
  'فالحية': 'Fallahiah', 'فالحيه': 'Fallahiah', 'فالحية': 'Fallahiah',
  'فالج': 'Failaj', 'فالجة': 'Failajah', 'فالجه': 'Failajah', 'فالجي': 'Failaji',
  'فالجية': 'Failajiah', 'فالجيه': 'Failajiah', 'فالجية': 'Failajiah',
  'فالس': 'Failas', 'فالسة': 'Failasah', 'فالسه': 'Failasah', 'فالسي': 'Failasi',
  'فالسية': 'Failasiah', 'فالسيه': 'Failasiah', 'فالسية': 'Failasiah',
  'فالع': 'Failaa', 'فالعة': 'Failaah', 'فالعه': 'Failaah', 'فالعي': 'Failai',
  'فالعية': 'Failaiah', 'فالعيه': 'Failaiah', 'فالعية': 'Failaiah',
  'فالق': 'Failaq', 'فالقة': 'Failaqah', 'فالقه': 'Failaqah', 'فالقي': 'Failaqi',
  'فالقية': 'Failaqiah', 'فالقيه': 'Failaqiah', 'فالقية': 'Failaqiah',
  'فالك': 'Failak', 'فالكة': 'Failakah', 'فالكه': 'Failakah', 'فالكي': 'Failaki',
  'فالكية': 'Failakiah', 'فالكيه': 'Failakiah', 'فالكية': 'Failakiah',
  'فالي': 'Faali', 'فالية': 'Faaliah', 'فاليه': 'Faaliah', 'فاليّ': 'Faalli',
  'فاليّة': 'Faaliah', 'فاليّه': 'Faaliah', 'فاليّي': 'Faalli',
  'فاليّية': 'Faaliah', 'فاليّيه': 'Faaliah',
  'فامة': 'Fama', 'فامه': 'Fama', 'فامي': 'Fami', 'فامية': 'Famiah',
  'فاميه': 'Famiah', 'فاميّ': 'Fammi', 'فاميّة': 'Fammiah', 'فاميّه': 'Fammiah',
  'فاميّي': 'Fammi', 'فاميّية': 'Fammiah', 'فاميّيه': 'Fammiah',
  'فانة': 'Fana', 'فانه': 'Fana', 'فاني': 'Fani', 'فانية': 'Faniah',
  'فانيه': 'Faniah', 'فانيّ': 'Fanni', 'فانيّة': 'Fanniah', 'فانيّه': 'Fanniah',
  'فانيّي': 'Fanni', 'فانيّية': 'Fanniah', 'فانيّيه': 'Fanniah',
  'فاهة': 'Faha', 'فاهه': 'Faha', 'فاهي': 'Fahi', 'فاهية': 'Fahiah',
  'فاهيه': 'Fahiah', 'فاهيّ': 'Fahhi', 'فاهيّة': 'Fahhiah', 'فاهيّه': 'Fahhiah',
  'فاهيّي': 'Fahhi', 'فاهيّية': 'Fahhiah', 'فاهيّيه': 'Fahhiah',
  'فايق': 'Fayiq', 'فايقة': 'Fayiqah', 'فايقه': 'Fayiqah', 'فايقي': 'Fayiqi',
  'فايقية': 'Fayiqiah', 'فايقيه': 'Fayiqiah', 'فايقية': 'Fayiqiah',
  'فايزة': 'Faiza', 'فايزه': 'Faiza', 'فايزي': 'Faizi', 'فايزية': 'Faiziah',
  'فايزيه': 'Faiziah', 'فايزية': 'Faiziah',
  
  // Male Names - QAF
  'قاسم': 'Qasim', 'قاسمة': 'Qasimah', 'قاسمه': 'Qasimah', 'قاسمي': 'Qasimi',
  'قاسمية': 'Qasimiah', 'قاسميه': 'Qasimiah', 'قاسمية': 'Qasimiah',
  'قاهر': 'Qaher', 'قاهرة': 'Qaherah', 'قاهره': 'Qaherah', 'قاهري': 'Qaheri',
  'قاهرية': 'Qaheriah', 'قاهريه': 'Qaheriah', 'قاهرية': 'Qaheriah',
  
  // Male Names - KAF
  'كامل': 'Kamel', 'كاملة': 'Kamelah', 'كاملها': 'Kamelah', 'كاملي': 'Kameli',
  'كاملية': 'Kameliah', 'كاملها': 'Kameliah', 'كاملية': 'Kameliah',
  'كاهن': 'Kahn', 'كاهنة': 'Kahnah', 'كاهنه': 'Kahnah', 'كاهني': 'Kahni',
  'كاهنية': 'Kahniah', 'كاهنيه': 'Kahniah', 'كاهنية': 'Kahniah',
  
  // Male Names - LAM
  'ليث': 'Laith', 'ليثة': 'Laithah', 'ليثه': 'Laithah', 'ليثي': 'Laathi',
  'ليثية': 'Laathiah', 'ليثيه': 'Laathiah', 'ليثية': 'Laathiah',
  
  // Male Names - MEEM
  'ماجد': 'Majed', 'ماجدة': 'Majedah', 'ماجده': 'Majedah', 'ماجدي': 'Majedi',
  'ماجدية': 'Majediah', 'ماجديه': 'Majediah', 'ماجدية': 'Majediah',
  'مالك': 'Malik', 'مالكة': 'Malikah', 'مالكه': 'Malikah', 'مالكي': 'Maliki',
  'مالكية': 'Malikiah', 'مالكيه': 'Malikiah', 'مالكية': 'Malikiah',
  'ماهر': 'Maher', 'ماهرة': 'Maherah', 'ماهره': 'Maherah', 'ماهري': 'Maheri',
  'ماهرية': 'Maheriah', 'ماهريه': 'Maheriah', 'ماهرية': 'Maheriah',
  
  // Male Names - NOON
  'ناجي': 'Naji', 'ناجية': 'Najiah', 'ناجيه': 'Najiah', 'ناجيّ': 'Najji',
  'ناجيّة': 'Najjiah', 'ناجيّه': 'Najjiah', 'ناجيّي': 'Najji',
  'ناجيّية': 'Najjiah', 'ناجيّيه': 'Najjiah',
  'ناصح': 'Nasih', 'ناصحة': 'Nasihah', 'ناصحه': 'Nasihah', 'ناصحي': 'Nasihi',
  'ناصحية': 'Nasihiah', 'ناصحيه': 'Nasihiah', 'ناصحية': 'Nasihiah',
  'ناصر': 'Nasser', 'ناصرة': 'Nasserah', 'ناصره': 'Nasserah', 'ناصري': 'Nasseri',
  'ناصرية': 'Nasseriah', 'ناصريه': 'Nasseriah', 'ناصرية': 'Nasseriah',
  
  // Male Names - HA
  'هادي': 'Hadi', 'هادية': 'Hadiah', 'هاديه': 'Hadiah', 'هاديّ': 'Haddi',
  'هاديّة': 'Haddiah', 'هاديّه': 'Haddiah', 'هاديّي': 'Haddi',
  'هاديّية': 'Haddiah', 'هاديّيه': 'Haddiah',
  'هاشم': 'Hashem', 'هاشمة': 'Hashemah', 'هاشمه': 'Hashemah', 'هاشمي': 'Hashemi',
  'هاشمية': 'Hashemiah', 'هاشميه': 'Hashemiah', 'هاشمية': 'Hashemiah',
  
  // Male Names - WAW
  'وائل': 'Wail', 'وائلة': 'Wailah', 'وائله': 'Wailah', 'وائلي': 'Waili',
  'وائلية': 'Wailiah', 'وائليه': 'Wailiah', 'وائلية': 'Wailiah',
  'واصل': 'Wasel', 'واصلة': 'Waselah', 'واصله': 'Waselah', 'واصلي': 'Waseli',
  'واصلية': 'Waseliah', 'واصليه': 'Waseliah', 'واصلية': 'Waseliah',
  'واشي': 'Washi', 'واشية': 'Washiah', 'واشيه': 'Washiah', 'واشيّ': 'Washi',
  'واشيّة': 'Washiah', 'واشيّه': 'Washiah', 'واشيّي': 'Washi',
  'واشيّية': 'Washiah', 'واشيّيه': 'Washiah',
  
  // Male Names - YA
  'ياسر': 'Yaser', 'ياسرة': 'Yaserah', 'ياسره': 'Yaserah', 'ياسري': 'Yaseri',
  'ياسرية': 'Yaseriah', 'ياسريه': 'Yaseriah', 'ياسرية': 'Yaseriah',
  'ياقوت': 'Yaqout', 'ياقوتة': 'Yaqoutah', 'ياقوته': 'Yaqoutah', 'ياقوتي': 'Yaqouti',
  'ياقوتية': 'Yaqoutiah', 'ياقوتيه': 'Yaqoutiah', 'ياقوتية': 'Yaqoutiah',
  
  // ===== FEMALE NAMES - COMMON =====
  'فاطمة': 'Fatima', 'عائشة': 'Aisha', 'مريم': 'Maryam', 'خديجة': 'Khadija',
  'ليلى': 'Layla', 'سارة': 'Sarah', 'سلمى': 'Salma', 'أمل': 'Amal',
  'ياسمين': 'Yasmin', 'دينا': 'Dina', 'نور': 'Noor', 'ريم': 'Reem',
  'ريحانة': 'Reyhana', 'ليلى': 'Laila', 'وفاء': 'Wafa', 'غادة': 'Ghada',
  'ناديا': 'Nadia', 'لمى': 'Lama', 'روان': 'Rowan', 'ليندا': 'Linda',
  'آمال': 'Amal', 'آية': 'Aya', 'أسماء': 'Asma', 'أنوار': 'Anwar',
  'أسيا': 'Asia', 'أرجوان': 'Arjwan', 'ألين': 'Aline', 'آمنة': 'Amna',
  'ألفة': 'Alfa', 'أم': 'Um', 'إذا': 'Eza', 'إرينا': 'Irina',
  'إسراء': 'Isra', 'إسلام': 'Islam', 'إشراق': 'Ishraf', 'إطراء': 'Itraf',
  'إقبال': 'Iqbal', 'إكرام': 'Ikram', 'إلانا': 'Ilana',
  
  // Female Names - continuing...
  'بهية': 'Bahia', 'بتول': 'Batoul', 'بتوليا': 'Batoolia', 'بتولية': 'Batouliah',
  'بتوليه': 'Batouliah', 'بتولية': 'Batouliah', 'بتولي': 'Batouli',
  'بتولية': 'Batouliah', 'بتوليه': 'Batouliah', 'بتولية': 'Batouliah',
  'بشرى': 'Bishra', 'بشريا': 'Bishria', 'بشرية': 'Bishriah', 'بشريه': 'Bishriah',
  'بشرية': 'Bishriah', 'بشري': 'Bishri', 'بشريّ': 'Bishri',
  'بشريّة': 'Bishriah', 'بشريّه': 'Bishriah', 'بشريّية': 'Bishriah',
  
  // Common International names in Arabic
  'يوسف': 'Youssef', 'جورج': 'George', 'جوزيف': 'Joseph', 'بطرس': 'Boutros',
  'بطرس': 'Peter', 'أنطوان': 'Antoine', 'جاك': 'Jack', 'جون': 'John',
  'باول': 'Paul', 'برنار': 'Bernard', 'هنري': 'Henry', 'لويس': 'Louis',
  'فرانسوا': 'Francois', 'توماس': 'Thomas', 'أندريه': 'Andre', 'مارك': 'Marc',
  'روبير': 'Robert', 'فيليب': 'Philip', 'ألبير': 'Albert', 'الكسندر': 'Alexander',
  'نيقولا': 'Nicholas', 'سيمون': 'Simon', 'بيتر': 'Peter', 'جيمس': 'James',
  'ويليام': 'William', 'إدوارد': 'Edward', 'هارولد': 'Harold', 'ريتشارد': 'Richard',
  'ستيفن': 'Stephen', 'ديفيد': 'David', 'صموئيل': 'Samuel', 'جوناثان': 'Jonathan',
  'إسرائيل': 'Israel', 'يعقوب': 'Yakub', 'إسحاق': 'Ishaq', 'إسماعيل': 'Ismail',
  
  // Common Contemporary names
  'ديانا': 'Diana', 'جينيفر': 'Jennifer', 'كارولين': 'Caroline', 'فيرونيكا': 'Veronica',
  'إليزابيث': 'Elizabeth', 'مارجريت': 'Margaret', 'جين': 'Jane', 'شارلوت': 'Charlotte',
  'جاسمين': 'Jasmine', 'روزا': 'Rosa', 'فيولا': 'Viola', 'آنا': 'Anna',
  'إيفا': 'Eva', 'نينا': 'Nina', 'ليزا': 'Lisa', 'جوليا': 'Julia',
  'سوفيا': 'Sophia', 'أوليفيا': 'Olivia', 'إيميلي': 'Emily', 'أبيغيل': 'Abigail',
  'مايا': 'Maya', 'ملينا': 'Melina', 'لوسيا': 'Lucia', 'إيرينا': 'Irina',
  'فالينتينا': 'Valentina', 'إيلينا': 'Elena', 'ألينا': 'Alina', 'آنيتا': 'Anita',
  'باتريسيا': 'Patricia', 'لورا': 'Laura', 'سارة': 'Sarah', 'كايتلين': 'Caitlin',
  'إيرلين': 'Erlene', 'جارديت': 'Garget', 'هايدي': 'Heidi', 'جينيفر': 'Jennifer',
  
  // Additional Middle Eastern names
  'حكيم': 'Hakim', 'حكمة': 'Hikma', 'حكمي': 'Hikmi', 'حكمية': 'Hikmiah',
  'حكيمة': 'Hakimah', 'حكيمي': 'Hakimi', 'حكيمية': 'Hakimiah',
  
  // Female variations
  'محمد': 'Mohammad', 'محمودة': 'Mahmudah', 'أحمدية': 'Ahmadiah',
  'علية': 'Aliyah', 'حسنة': 'Hasanah', 'حسينة': 'Husainah',
  'إبراهيمة': 'Ibrahimah', 'خالدة': 'Khaldah', 'عبدالله': 'Abdullah',
  'عمر': 'Omar', 'عمّارة': 'Imarah', 'عامرة': 'Amirah', 'عمّاد': 'Imad',
  
  // Common Surnames
  'محمد': 'Muhammad', 'علي': 'Ali', 'الدين': 'Al-Din', 'الريس': 'Al-Reis',
  'السلام': 'Al-Assalam', 'عبد': 'Abd', 'عبدو': 'Abdu', 'آل': 'Al',
  'أب': 'Abu', 'أو': 'Abu', 'أبو': 'Abu', 'بن': 'Ben', 'بنت': 'Bint',
  'الحاج': 'Al-Hajj', 'الشيخ': 'Al-Shaikh', 'الدكتور': 'Al-Doctor',
  'الأستاذ': 'Al-Professor', 'السيد': 'Al-Sayyid', 'السيدة': 'Al-Sayyida',
  
  // ===== MALE NAMES (A-Z) =====
  'أحمد': 'Ahmad', 'أحمدي': 'Ahmadi',
  'أسامة': 'Osama', 'أسد': 'Assad',
  'أعظم': 'Azam',
  'أمين': 'Amin',
  'أنور': 'Anwar',
  'أيمن': 'Ayman',
  
  'بشير': 'Bashir', 'بشر': 'Bashar',
  'بحر': 'Bahr',
  'بدر': 'Badr',
  'بدري': 'Badri',
  'بسام': 'Bassam',
  'بصيل': 'Basil',
  'باسم': 'Basem',
  'بدراوي': 'Badrawi',
  'بهاء': 'Bahaa',
  'بهجت': 'Bahjat',
  'بهي': 'Bahy',
  'براء': 'Baraa',
  'برهان': 'Burhan',
  'بلال': 'Bilal',
  'بندر': 'Bandar',
  'بنيامين': 'Benjamin',
  
  'تيسير': 'Yasir', 'تامر': 'Tamer',
  'تاج': 'Taj',
  'تحسين': 'Tahseen',
  'تركي': 'Turki',
  'توفيق': 'Tawfik',
  'توحيد': 'Tawhid',
  'تاريخ': 'Tarikh',
  
  'ثابت': 'Thabit',
  'ثامر': 'Thamer',
  'ثروت': 'Tharwat',
  'ثقيل': 'Thaqil',
  
  'جابر': 'Jaber', 'جمال': 'Jamal',
  'جميل': 'Jameel',
  'جواد': 'Jawad',
  'جهاد': 'Jihad',
  'جعفر': 'Jafar',
  'جلال': 'Jalal',
  'جميل': 'Jameel',
  'جمعة': 'Jumah',
  'جندي': 'Jundi',
  'جورج': 'George',
  'جوزيف': 'Joseph',
  'جنيد': 'Junaid',
  'جهادي': 'Jihadi',
  
  'حاتم': 'Hatim',
  'حاج': 'Hajj',
  'حازم': 'Hazem',
  'حاكم': 'Hakim',
  'حامد': 'Hamed',
  'حبيب': 'Habib',
  'حجاج': 'Hajjaj',
  'حجر': 'Hajar',
  'حديث': 'Hadith',
  'حرب': 'Harb',
  'حسام': 'Hussam',
  'حساني': 'Hassani',
  'حسنة': 'Hasanah',
  'حشمت': 'Hashmat',
  'حصين': 'Hussain',
  'حكيم': 'Hakim',
  'حكمت': 'Hikmat',
  'حلمي': 'Helmi',
  'حمادة': 'Hamada',
  'حمزة': 'Hamza',
  'حميد': 'Hamid',
  'حميدة': 'Hamidah',
  'حمود': 'Hamud',
  'حمودة': 'Hamudah',
  'حمي': 'Hami',
  'حنان': 'Hanan',
  'حنش': 'Hanash',
  'حنفي': 'Hanafi',
  'حنين': 'Haneen',
  'حوقل': 'Hawkal',
  'حياة': 'Hayat',
  
  'خاشع': 'Khashi', 'خاطر': 'Khater',
  'خالق': 'Khaliq',
  'خالص': 'Khalis',
  'خالية': 'Khaliah',
  'خاموش': 'Khamosh',
  'خاين': 'Khain',
  'خباب': 'Khabbab',
  'خزيمة': 'Khuzaimah',
  'خضر': 'Khidr',
  'خريص': 'Khareess',
  'خزيمة': 'Khuzaimah',
  'خليفة': 'Khalifah',
  'خليل': 'Khalil',
  'خميس': 'Khamees',
  'خنجر': 'Khanjar',
  'خير': 'Khair',
  'خيري': 'Khayri',
  
  'داخل': 'Dakhil',
  'دار': 'Dar',
  'داوود': 'Dawood',
  'داي': 'Dai',
  'دايح': 'Dayh',
  'دباس': 'Dibas',
  'دبيس': 'Dubays',
  'دحام': 'Daham',
  'دحيم': 'Dahim',
  'دعيج': 'Duaij',
  'درويش': 'Darwish',
  'درويس': 'Darwis',
  'دسوقي': 'Desouki',
  'دعد': 'Daad',
  'دعيج': 'Duaij',
  'دغيثر': 'Dughaitir',
  'ديب': 'Deeb',
  'دليم': 'Dilim',
  'دلوه': 'Dilwah',
  'دلير': 'Delir',
  'دنيا': 'Dunya',
  
  'ذاكر': 'Thaker',
  'ذاكري': 'Thakeri',
  'ذاهب': 'Thahib',
  'ذايع': 'Thayi',
  'ذباح': 'Thabbah',
  'ذبيان': 'Thibyan',
  'ذكاء': 'Thakaa',
  'ذكراني': 'Thakrani',
  'ذكري': 'Thikri',
  'ذهب': 'Thahab',
  'ذهبان': 'Thahban',
  'ذوالفقار': 'Thulfiqar',
  'ذويب': 'Thuwayb',
  
  'سابق': 'Sabiq',
  'سابغ': 'Sabigh',
  'ساج': 'Saj',
  'ساجد': 'Sajid',
  'ساجي': 'Saji',
  'ساحل': 'Sahil',
  'سادة': 'Sadah',
  'سادن': 'Sadin',
  'سادي': 'Sadi',
  'ساري': 'Sari',
  'ساري': 'Sari',
  'ساشا': 'Sasha',
  'ساشي': 'Sashi',
  'ساطع': 'Sati',
  'ساعد': 'Saad',
  'سالب': 'Saleb',
  'سالح': 'Saleh',
  'سالص': 'Salis',
  'سالك': 'Salik',
  'سالم': 'Salem',
  'سالمة': 'Salamah',
  'سالي': 'Sali',
  'سامة': 'Samah',
  'سامر': 'Samer',
  'سامح': 'Sameh',
  'سامي': 'Sami',
  'سامية': 'Samiah',
  'سان': 'San',
  'ساند': 'Sand',
  'ساني': 'Sani',
  'سانية': 'Saniah',
  'ساه': 'Sah',
  'ساهر': 'Saher',
  'ساهق': 'Sahiq',
  'ساهي': 'Sahi',
  'سائب': 'Saib',
  'سائح': 'Saih',
  'سائد': 'Said',
  'سائس': 'Sais',
  'سائل': 'Sail',
  'سائم': 'Saim',
  'سائن': 'Sain',
  'سائر': 'Sair',
  'سائغ': 'Saigh',
  'سائي': 'Sayi',
  'سباح': 'Sabbah',
  'سباع': 'Sabbah',
  'سباعي': 'Sabai',
  'سباق': 'Sabbaq',
  'سبائك': 'Sabayik',
  'سباك': 'Sabbak',
  'سبتي': 'Sabti',
  'سبحان': 'Subhan',
  'سبحي': 'Subhi',
  'سبط': 'Sabt',
  'سبطان': 'Siptani',
  'سبطي': 'Sabti',
  'سبعاوي': 'Subai',
  'سبعاني': 'Subani',
  'سبعة': 'Sabah',
  'سبعي': 'Sabai',
  'سبق': 'Sabq',
  'سبقي': 'Sabqi',
  'سبكي': 'Sabki',
  'سبلة': 'Sablah',
  'سبني': 'Sabni',
  'سبهان': 'Subhan',
  'سبيحة': 'Subihah',
  'سبيع': 'Subai',
  'سبيلة': 'Sabilah',
  'سبيي': 'Sabayi',
  'سجاح': 'Sijjah',
  'سجاحة': 'Sijjahah',
  'سجاد': 'Sajjad',
  'سجادة': 'Sajjadah',
  'سجال': 'Sijjal',
  'سجالة': 'Sijjalah',
  'سجام': 'Sijjam',
  'سجامة': 'Sijjamah',
  'سجان': 'Sijjan',
  'سجار': 'Sijjar',
  'سجارة': 'Sijjarah',
  'سجاف': 'Sijjaf',
  'سجافة': 'Sijjafahh',
  'سجاي': 'Sijayi',
  'سجاية': 'Sijaiyah',
  'سجيدة': 'Sajidah',
  'سجيع': 'Sajai',
  'سجيل': 'Sajil',
  'سجيلة': 'Sajilah',
  'سجيم': 'Sajim',
  'سجيمة': 'Sajimah',
  'سجينة': 'Sajinah',
  'سحاب': 'Sahab',
  'سحابة': 'Sahabah',
  'سحاج': 'Sahaj',
  'سحاجة': 'Sahajah',
  'سحام': 'Saham',
  'سحامة': 'Sahamah',
  'سحان': 'Sahhan',
  'سحانة': 'Sahanah',
  'سحار': 'Sahar',
  'سحارة': 'Saharah',
  'سحاق': 'Sahaq',
  'سحاكة': 'Sahakah',
  'سحالة': 'Sahalah',
  'سحايم': 'Sahaim',
  'سحاية': 'Sahayah',
  'سحاي': 'Sahayi',
  'سحة': 'Sahah',
  'سحج': 'Sahaj',
  'سحجة': 'Sahajah',
  'سححة': 'Sahhah',
  'سحر': 'Sihr',
  'سحرة': 'Sahrah',
  'سحري': 'Sahri',
  'سحوة': 'Sahwah',
  'سحول': 'Sahul',
  'سحوم': 'Sahum',
  'سحيح': 'Sahih',
  'سحيجة': 'Sahijah',
  'سحيم': 'Sahim',
  'سحيمة': 'Sahimah',
  'سحين': 'Sahin',
  'سحينة': 'Sahinah',
  'سحيق': 'Sahiq',
  'سحيقة': 'Sahiqah',
  'سحيك': 'Sahik',
  'سحيكة': 'Sahikah',
  'سحيلة': 'Sahilah',
  
  'سياف': 'Sayaf',
  'سيار': 'Sayar',
  'سيارة': 'Sayarah',
  'سياق': 'Siyaq',
  'سياقة': 'Siyaqah',
  'سيال': 'Siyal',
  'سيالة': 'Siyalah',
  'سيام': 'Siyam',
  'سيامة': 'Siyamah',
  'سيان': 'Siyan',
  'سيانة': 'Siyanah',
  'سياوة': 'Siyawah',
  'سيب': 'Sayb',
  'سيبة': 'Saybah',
  'سيتة': 'Saytah',
  'سيتون': 'Saiton',
  'سيثة': 'Saythah',
  'سيح': 'Sayh',
  'سيحة': 'Sayhah',
  'سيخ': 'Saykh',
  'سيخة': 'Saykhah',
  'سيد': 'Syed',
  'سيدة': 'Sayyidah',
  'سيدي': 'Sayyidi',
  'سيدية': 'Sayyidiah',
  'سيدو': 'Saydu',
  'سيدون': 'Sidon',
  'سيدونة': 'Sidonah',
  'سيدي': 'Sayyidi',
  'سيدية': 'Sayyidiah',
  'سيدون': 'Sidon',
  'سيدونة': 'Sidonah',
  'سيدي': 'Sayyidi',
  'سيدية': 'Sayyidiah',
  'سيدول': 'Sidul',
  'سيدولة': 'Sidulah',
  
  'سياق': 'Siyaq',
  'سياقة': 'Siyaqah',
  
  // ===== MORE MALE NAMES =====
  'زكريا': 'Zakariya', 'زكي': 'Zaki',
  'زياد': 'Ziyad',
  'زيدان': 'Zaidan',
  'زايد': 'Zaid',
  'زهير': 'Zuhair',
  'زهر': 'Zahr',
  'زيد': 'Zaid',
  
  // ===== FEMALE NAMES =====
  'فاطمة': 'Fatima', 'فاتحة': 'Fatihah',
  'فاطيمة': 'Fatimah',
  'فاجرة': 'Fajrah',
  'فاخرة': 'Fakhrah',
  'فاضلة': 'Fadilah',
  'فاطمة': 'Fatima',
  'فائزة': 'Faizah',
  'فائقة': 'Faiqah',
  'فاية': 'Fayyah',
  
  'عائشة': 'Aisha', 'عائشة': 'Aisha',
  'عالية': 'Aliyah',
  'عالمة': 'Alimah',
  'عامرة': 'Amirah',
  'عاملة': 'Amilah',
  'عانة': 'Aanah',
  'عاقلة': 'Aqilah',
  'عاطفة': 'Atifah',
  'عاطلة': 'Atilah',
  'عاكفة': 'Akifah',
  'عالجة': 'Alijah',
  'عالمة': 'Alimah',
  'عامة': 'Amah',
  'عامرة': 'Amirah',
  'عاملة': 'Amilah',
  'عانسة': 'Ansah',
  'عاقلة': 'Aqilah',
  'عاشقة': 'Ashiqah',
  'عاشية': 'Ashiyah',
  'عاطفة': 'Atifah',
  'عاطلة': 'Atilah',
  'عاكفة': 'Akifah',
  'عالجة': 'Alijah',
  'عامة': 'Amah',
  'عامرة': 'Amirah',
  'عاملة': 'Amilah',
  'عانسة': 'Ansah',
  'عاقلة': 'Aqilah',
  'عاشقة': 'Ashiqah',
  
  'مريم': 'Maryam', 'مريمة': 'Mariyamah',
  'مامة': 'Mamah',
  'مالكة': 'Malikah',
  'مالية': 'Maliah',
  'مامية': 'Mamiyah',
  'مامونة': 'Mamunah',
  'مامية': 'Mamiyah',
  'مانة': 'Manah',
  'مائية': 'Mayiah',
  'مائسة': 'Maysah',
  'مائلة': 'Mailah',
  'مائمة': 'Maimah',
  'مائنة': 'Mainah',
  'مائرة': 'Mairah',
  'مائعة': 'Maah',
  'مائفة': 'Maifah',
  'مائكة': 'Maikah',
  'مائية': 'Mayiah',
  'مائسة': 'Maysah',
  
  'نور': 'Noor', 'نورة': 'Noorah',
  'نورية': 'Nouriah',
  'نورين': 'Noureen',
  'نورا': 'Noura',
  
  'ليلى': 'Layla', 'ليلة': 'Laylah',
  'ليلية': 'Layliah',
  'ليليا': 'Lailia',
  'لين': 'Leen',
  'لينة': 'Linah',
  'لينا': 'Lina',
  
  'أمل': 'Amal',
  'أملية': 'Amaliah',
  'أملج': 'Amlijj',
  
  'ياسمين': 'Yasmin',
  'ياسمينة': 'Yasminah',
  'ياسمة': 'Yasmah',
  
  'دينا': 'Dina',
  'دينة': 'Dinah',
  'دينية': 'Diniah',
  
  'سارة': 'Sarah',
  'سارية': 'Sariah',
  'ساريا': 'Saria',
  
  'سلمى': 'Salma',
  'سلمة': 'Salmah',
  'سلمية': 'Salmiah',
  
  'حنان': 'Hanan',
  'حنانة': 'Hananah',
  'حنانية': 'Hananiah',
  
  // ===== COMMON SURNAMES =====
  'محمد': 'Muhammad',
  'علي': 'Ali',
  'الدين': 'Al-Din',
  'الريس': 'Al-Reis',
  'السلام': 'Al-Assalam',
  'عبد': 'Abd',
  'عبدو': 'Abdu',
  'آل': 'Al',
  'أب': 'Abu',
  'أو': 'Abu',
  'أبو': 'Abu',
  'بن': 'Ben',
  'بنت': 'Bint',
  'الحاج': 'Al-Hajj',
  'الشيخ': 'Al-Shaikh',
  'الدكتور': 'Al-Doctor',
  'الأستاذ': 'Al-Professor',
  
  // ===== REGIONAL VARIATIONS =====
  'يوسف': 'Youssef', 'يوسف': 'Joseph',
  'جورج': 'George',
  'جوزيف': 'Joseph',
  'بطرس': 'Boutros', 'بطرس': 'Peter',
  'أنطوان': 'Antoine',
  'جاك': 'Jack',
  'جون': 'John',
  'باول': 'Paul',
  'برنار': 'Bernard',
  'هنري': 'Henry',
  'لويس': 'Louis',
  'فرانسوا': 'Francois'
};

// ===== INITIALIZATION =====
// Load custom translations from storage when extension starts
loadCustomTranslationsIntoMemory().then(() => {
  Logger.log('Extension initialized with custom translations', 'INFO');
});

loadSupplementalDictionaryFromStorage().then((dictionary) => {
  Logger.log('Loaded supplemental public name dictionary from storage', 'INFO', {
    count: Object.keys(dictionary).length,
    stale: shouldRefreshSupplementalDictionary()
  });

  if (shouldRefreshSupplementalDictionary()) {
    refreshSupplementalDictionary();
  }
});

// Start auto-exporting logs
Logger.startAutoExport();

if (chrome.alarms) {
  chrome.alarms.create(CLOUD_SYNC_ALARM_NAME, { periodInMinutes: 60 });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === AUTO_EXPORT_ALARM_NAME) {
      Logger.autoExportLogs();
    } else if (alarm.name === CLOUD_SYNC_ALARM_NAME) {
      syncCloudTranslationsForCurrentUser()
        .then((result) => {
          Logger.log('Cloud sync completed', 'INFO', result);
        })
        .catch((error) => {
          Logger.log('Cloud sync failed', 'WARN', { error: error.message });
        });
    }
  });
}

// ===== MESSAGE LISTENER =====

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  try {
    if (!request || typeof request.action !== 'string') {
      sendResponse({ success: false, error: 'Invalid message' });
      return false;
    }

    Logger.log('Message received', 'INFO', { action: request.action, text: request.text });
  
  if (request.action === 'translate') {
    Logger.log(`Translation request for: "${request.text}"`, 'INFO');
    
    translateArabicName(request.text, request.targetLanguage)
      .then(result => {
        Logger.log(`Translation successful: "${request.text}" → "${result}"`, 'INFO');
        sendResponse({ success: true, translatedText: result });
      })
      .catch(error => {
        Logger.log(`Translation failed: "${request.text}"`, 'ERROR', { error: error.message });
        sendResponse({ success: false, error: error.message });
      });
    
    return true;  // Keep the message channel open for sendResponse
  } else if (request.action === 'saveCustomTranslation') {
    Logger.log(`Save custom translation: "${request.arabicText}" → "${request.englishText}"`, 'INFO');
    if (request.useCloudStorage && request.ownerKey) {
      getCloudCustomTranslations(request.ownerKey)
        .then((translations) => {
          translations[request.arabicText.trim()] = request.englishText.trim();
          return saveCloudCustomTranslations(request.ownerKey, request.profile || {}, translations);
        })
        .then(() => {
          sendResponse({ success: true, message: 'Translation saved to cloud storage' });
        })
        .catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      return true;
    }

    saveCustomTranslation(request.arabicText, request.englishText)
      .then(() => {
        sendResponse({ success: true, message: 'Translation saved' });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  } else if (request.action === 'getCustomTranslation') {
    getCustomTranslation(request.arabicText).then((translation) => {
      sendResponse({ success: true, translation: translation });
    });
    return true;
  } else if (request.action === 'getAllCustomTranslations') {
    if (request.useCloudStorage && request.ownerKey) {
      getCloudCustomTranslations(request.ownerKey)
        .then((translations) => {
          sendResponse({ success: true, translations });
        })
        .catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      return true;
    }

    getAllCustomTranslations().then(translations => {
      sendResponse({ success: true, translations: translations });
    });
    return true;
  } else if (request.action === 'listSharedTranslationFiles') {
    listCloudSharedFiles({
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey
    })
      .then((files) => sendResponse({ success: true, files }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'loadSharedTranslationFile') {
    if (!request.ownerKey) {
      sendResponse({ success: false, error: 'ownerKey is required' });
      return true;
    }

    loadCloudTranslationFile(request.ownerKey, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey
    })
      .then((file) => {
        if (!file) {
          sendResponse({ success: false, error: 'File not found' });
          return;
        }
        sendResponse({ success: true, file });
      })
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'saveCloudTranslationFile') {
    if (!request.ownerKey) {
      sendResponse({ success: false, error: 'ownerKey is required' });
      return true;
    }
    if (!request.content || typeof request.content !== 'object') {
      sendResponse({ success: false, error: 'content must be an object' });
      return true;
    }

    saveCloudCustomTranslations(request.ownerKey, request.profile || {}, request.content, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      deviceId: request.deviceId || request.profile?.deviceId
    })
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'deleteSharedTranslationFile') {
    if (!request.ownerKey) {
      sendResponse({ success: false, error: 'ownerKey is required' });
      return true;
    }

    deleteCloudSharedFile(request.ownerKey, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      deviceId: request.deviceId
    })
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'getDeviceId') {
    getOrCreateDeviceId()
      .then((deviceId) => sendResponse({ success: true, deviceId, ownerKey: deviceIdToOwnerKey(deviceId) }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'registerDevice') {
    const username = String(request.username || '').trim();
    if (!username) {
      sendResponse({ success: false, error: 'username is required' });
      return true;
    }

    registerDeviceOnCloud(username, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey
    })
      .then((result) => sendResponse({ success: true, ...result }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'listAdminSharedFiles') {
    listAdminCloudFiles({
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      adminApiKey: request.adminApiKey
    })
      .then((files) => sendResponse({ success: true, files }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'setAdminFileLock') {
    if (!request.ownerKey) {
      sendResponse({ success: false, error: 'ownerKey is required' });
      return true;
    }

    setAdminCloudFileLock(request.ownerKey, request.locked !== false, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      adminApiKey: request.adminApiKey
    })
      .then((body) => sendResponse({ success: true, file: body.file }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'deleteAdminSharedFile') {
    if (!request.ownerKey) {
      sendResponse({ success: false, error: 'ownerKey is required' });
      return true;
    }

    deleteAdminCloudFile(request.ownerKey, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      adminApiKey: request.adminApiKey
    })
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'mergeSharedTranslations') {
    const superOwnerKey = String(request.superOwnerKey || 'superfile').trim();
    if (!superOwnerKey) {
      sendResponse({ success: false, error: 'superOwnerKey is required' });
      return true;
    }

    mergeCloudSharedFiles({
      superOwnerKey,
      displayName: request.displayName || 'Superfile',
      fileName: request.fileName || 'superfile.json',
      sourceOwnerKeys: Array.isArray(request.sourceOwnerKeys) ? request.sourceOwnerKeys : []
    }, {
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey,
      adminApiKey: request.adminApiKey
    })
      .then((body) => sendResponse({ success: true, file: body.file, entries: body.entries, mergedKeys: body.mergedKeys }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'syncCloudCustomTranslations') {
    syncCloudTranslationsForCurrentUser({
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey
    })
      .then((result) => sendResponse({ success: true, result }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  } else if (request.action === 'getAllMergedTranslations') {
    Promise.resolve(mergedNamesDictionary).then(translations => {
      sendResponse({ success: true, translations: translations });
    });
    return true;
  } else if (request.action === 'deleteCustomTranslation') {
    Logger.log(`Delete custom translation: "${request.arabicText}"`, 'INFO');
    if (request.useCloudStorage && request.ownerKey) {
      getCloudCustomTranslations(request.ownerKey)
        .then((translations) => {
          delete translations[request.arabicText.trim()];
          return saveCloudCustomTranslations(request.ownerKey, request.profile || {}, translations);
        })
        .then(() => {
          sendResponse({ success: true, message: 'Translation deleted from cloud storage' });
        })
        .catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      return true;
    }

    deleteCustomTranslation(request.arabicText)
      .then(() => {
        sendResponse({ success: true, message: 'Translation deleted' });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  } else if (request.action === 'importCustomTranslations') {
    if (request.useCloudStorage && request.ownerKey) {
      getCloudCustomTranslations(request.ownerKey)
        .then((translations) => ({ existing: translations }))
        .then(({ existing }) => {
          const imported = { ...existing, ...request.translations };
          return saveCloudCustomTranslations(request.ownerKey, request.profile || {}, imported);
        })
        .then(() => {
          sendResponse({ success: true, importedCount: Object.keys(request.translations || {}).length });
        })
        .catch((error) => {
          sendResponse({ success: false, error: error.message });
        });
      return true;
    }

    importCustomTranslations(request.translations)
      .then((count) => {
        sendResponse({ success: true, importedCount: count });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  } else if (request.action === 'lookupUserById') {
    resolveUserLookup({
      idValue: request.idValue,
      tableName: request.tableName,
      idColumn: request.idColumn,
      host: request.host,
      port: request.port,
      token: request.token,
      accessApiUrl: request.accessApiUrl,
      accessApiKey: request.accessApiKey
    })
      .then((result) => {
        Logger.log('User lookup succeeded', 'INFO', {
          tableName: request.tableName,
          idColumn: request.idColumn,
          sources: result?.sources
        });
        sendResponse({
          success: true,
          user: result?.user || null,
          sources: result?.sources,
          diagnostics: result?.debug || null
        });
      })
      .catch((error) => {
        Logger.log('User lookup failed', 'WARN', {
          error: error.message,
          tableName: request.tableName,
          idColumn: request.idColumn
        });
        sendResponse({ success: false, error: error.message });
      });
    return true;
  } else if (request.action === 'checkBridgeHealth') {
    checkBridgeHealth({
      host: request.host,
      port: request.port
    })
      .then((details) => {
        sendResponse({ success: true, details });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  } else if (request.action === 'exportLogs') {
    // Handle log export requests
    const format = request.format || 'json'; // 'json', 'csv', or 'txt'
    let exportPromise;
    
    if (format === 'csv') {
      exportPromise = Logger.exportLogsAsCSV();
    } else if (format === 'txt') {
      exportPromise = Logger.exportLogsAsText();
    } else {
      exportPromise = Logger.exportLogsAsJSON();
    }
    
    exportPromise.then(({ filename, content, mimeType }) => {
      return downloadTextContent(filename, content, mimeType).then((downloadId) => {
        Logger.log('Logs exported', 'INFO', { format, filename, downloadId });
        sendResponse({ success: true, filename, downloadId });
      });
    }).catch((error) => {
      Logger.log('Log export failed', 'ERROR', { format, error: error.message });
      sendResponse({ success: false, error: error.message });
    });
    return true;
  } else if (request.action === 'getLogFilesMetadata') {
    Logger.getLogFilesMetadata().then(metadata => {
      sendResponse({ success: true, metadata });
    });
    return true;
  } else if (request.action === 'getLogs') {
    Logger.getAllLogs().then(logs => {
      sendResponse({ success: true, logs });
    });
    return true;
  } else if (request.action === 'getLogsCount') {
    Logger.getLogsCount().then(count => {
      sendResponse({ success: true, count });
    });
    return true;
  } else if (request.action === 'reportExtensionError') {
    const errorData = request.error || {};
    Logger.log(request.message || 'Extension error reported', 'ERROR', {
      source: request.source || 'unknown',
      error: {
        message: errorData.message || String(errorData || ''),
        stack: errorData.stack || null,
        raw: errorData
      }
    });
    sendResponse({ success: true });
    return true;
  } else if (request.action === 'clearLogs') {
    Logger.clearLogs();
    sendResponse({ success: true, message: 'Logs cleared' });
  } else {
    Logger.log(`Unknown action: ${request.action}`, 'WARN');
    sendResponse({ success: false, error: 'Unknown action' });
  }
  } catch (handlerError) {
    Logger.log('Message handler error', 'ERROR', {
      action: request?.action,
      error: handlerError?.message || String(handlerError)
    });
    try {
      sendResponse({ success: false, error: handlerError?.message || 'Internal extension error' });
    } catch (sendErr) {
      /* ignore */
    }
    return false;
  }
});

self.addEventListener('error', (event) => {
  Logger.log('Background uncaught error', 'ERROR', {
    message: event.message || String(event.error || ''),
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
    stack: event.error?.stack || null
  });
});

self.addEventListener('unhandledrejection', (event) => {
  Logger.log('Background unhandled promise rejection', 'ERROR', {
    reason: event.reason ? (event.reason.message || String(event.reason)) : 'unknown',
    stack: event.reason?.stack || null
  });
});

Logger.log('Message listener registered', 'INFO');

/**
 * Translate Arabic names accurately using specialized methods
 */
async function translateArabicName(text, targetLanguage = 'en') {
  console.log(`[Background.js] translateArabicName() called with: "${text}"`);

  if (!text || text.trim().length === 0) {
    console.log('[Background.js] Input is empty, returning empty string');
    return '';
  }

  const trimmedText = text.trim();
  const cacheKey = `${trimmedText.toLowerCase()}|${targetLanguage}`;

  if (translationCache.has(cacheKey)) {
    const cached = translationCache.get(cacheKey);
    console.log(`[Background.js] ✓ Cache hit: "${trimmedText}" → "${cached}"`);
    return cached;
  }

  const lookupVariants = getNameLookupVariants(trimmedText);
  const cleanedText = lookupVariants[1] || trimmedText;
  const normalizedText = lookupVariants[2] || cleanedText;
  console.log(`[Background.js] Original: "${trimmedText}" → Cleaned: "${cleanedText}" → Normalized: "${normalizedText}"`);

  for (const variant of lookupVariants) {
    const knownTranslation = getKnownTranslation(variant);
    if (knownTranslation) {
      const normalizedTranslation = normalizeEnglishName(knownTranslation);
      translationCache.set(cacheKey, normalizedTranslation);
      trimCache();
      console.log(`[Background.js] ✓ Known translation found: "${variant}" → "${normalizedTranslation}"`);
      return normalizedTranslation;
    }
  }

  let result;

  try {
    if (isArabic(trimmedText) && (Object.keys(supplementalNamesDictionary).length === 0 || shouldRefreshSupplementalDictionary())) {
      await refreshSupplementalDictionary();
    }

    for (const variant of lookupVariants) {
      const supplementalTranslation = getKnownTranslation(variant);
      if (supplementalTranslation) {
        result = normalizeEnglishName(supplementalTranslation);
        console.log(`[Background.js] ✓ Supplemental dictionary match: "${variant}" → "${result}"`);
        break;
      }
    }

    if (!result && trimmedText.includes(' ')) {
      result = translateArabicNamePhrase(trimmedText);
      console.log(`[Background.js] Phrase translation result: "${result}"`);
    }

    if (!result && isArabic(trimmedText)) {
      console.log(`[Background.js] Text is Arabic, attempting Google Transliterate API`);
      result = await translateUsingGoogleTransliterate(trimmedText);
      console.log(`[Background.js] Google Transliterate result: "${result}"`);
    }

    if (!result) {
      console.log(`[Background.js] Text is not Arabic, using fallback transliteration`);
      result = transliterateArabicToEnglish(trimmedText);
      console.log(`[Background.js] Transliteration result: "${result}"`);
    }

    result = normalizeEnglishName(result);
    translationCache.set(cacheKey, result);
    trimCache();

    console.log(`[Background.js] Final result: "${result}"`);
    return result;
  } catch (error) {
    console.error(`[Background.js] Translation failed, using fallback transliteration:`, error);
    result = normalizeEnglishName(transliterateArabicToEnglish(trimmedText));
    translationCache.set(cacheKey, result);
    trimCache();
    console.log(`[Background.js] Fallback transliteration result: "${result}"`);
    return result;
  }
}

/**
 * Check if text is Arabic
 */
function isArabic(text) {
  const arabicRegex = /[\u0600-\u06FF]/;
  return arabicRegex.test(text);
}

/**
 * Advanced transliteration using multiple standards
 * Combines phonetic accuracy with common English conventions
 */
function transliterateArabicToEnglish(arabicText) {
  if (!isArabic(arabicText)) {
    return arabicText;
  }

  let cleanText = removeArabicDiacritics(arabicText);
  console.log('[Background.js] After removing diacritics:', cleanText);

  cleanText = normalizeArabicLetters(cleanText);
  console.log('[Background.js] After normalizing letters:', cleanText);

  let result = '';

  for (const char of cleanText) {
    result += arabicTransliterationMap[char] || char;
  }

  result = result
    .replace(/aa/g, 'aa')
    .replace(/([aeiou])\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();

  result = result
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  console.log('[Background.js] Final transliteration:', result);
  return result;
}

/**
 * Google Transliterate API (for better name accuracy)
 * Uses Google's transliteration service designed for proper nouns
 */
async function translateUsingGoogleTransliterate(arabicText) {
  try {
    const url = `https://www.google.com/inputtools/request?text=${encodeURIComponent(arabicText)}&itc=ar_name&num=5`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    
    // Google returns: [status, [[results]]]
    if (data && data[1] && data[1][0] && data[1][0][1]) {
      const options = data[1][0][1];
      // Return the first (most likely) option
      return options[0] || transliterateArabicToEnglish(arabicText);
    }
    
    throw new Error('No transliteration options returned');
  } catch (error) {
    console.warn('Transliterate API failed, using fallback:', error.message);
    return transliterateArabicToEnglish(arabicText);
  }
}

/**
 * Transliteration API from Forvo (crowdsourced accurate transliterations)
 */
async function translateUsingForvoAPI(arabicText) {
  try {
    // Note: Forvo's free API is limited, but worth trying
    const response = await fetch(`https://api.forvo.com/word/ar/${encodeURIComponent(arabicText)}/search/`, {
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.items && data.items[0]) {
        return data.items[0].name;
      }
    }
  } catch (error) {
    console.warn('Forvo API failed:', error.message);
  }
  
  return transliterateArabicToEnglish(arabicText);
}

/**
 * Expand dictionary with common surnames and prefixes
 */
function expandArabicNameDictionary() {
  // Common prefixes and suffixes
  const commonArabicPrefixes = {
    'أبو': 'Abu',
    'أم': 'Um',
    'بن': 'Ben',
    'بنت': 'Bent',
    'الـ': 'Al-'
  };

  // Common suffixes (al- prefix handled)
  const commonSuffixes = {
    'ي': 'i',
    'ية': 'ia',
    'ين': 'een',
    'ان': 'an'
  };

  return { commonArabicPrefixes, commonSuffixes };
}

/**
 * Save custom translation to localStorage and update merged dictionary
 * Replaces existing dictionary entry if it already exists
 */
function persistCustomTranslations(customTranslations) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [CUSTOM_TRANSLATIONS_KEY]: customTranslations }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      chrome.storage.sync.set({ [CUSTOM_TRANSLATIONS_SYNC_KEY]: customTranslations }, () => {
        if (chrome.runtime.lastError) {
          Logger.log('Failed to sync custom translations', 'WARN', {
            error: chrome.runtime.lastError.message
          });
        }
        resolve();
      });
    });
  });
}

function saveCustomTranslation(arabicText, englishText) {
  const trimmedArabic = arabicText.trim();
  const trimmedEnglish = englishText.trim();
  if (!trimmedArabic || !trimmedEnglish) {
    return Promise.reject(new Error('Arabic and English text are required'));
  }

  return new Promise((resolve, reject) => {
    chrome.storage.local.get([CUSTOM_TRANSLATIONS_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const customTranslations = result[CUSTOM_TRANSLATIONS_KEY] || {};
      const existingTranslation = customTranslations[trimmedArabic];

      customTranslations[trimmedArabic] = trimmedEnglish;
      mergedNamesDictionary[trimmedArabic] = trimmedEnglish;
      translationCache.clear();

      persistCustomTranslations(customTranslations)
        .then(() => {
          if (existingTranslation && existingTranslation !== trimmedEnglish) {
            Logger.log(`Custom translation updated: "${trimmedArabic}"`, 'INFO', {
              oldValue: existingTranslation,
              newValue: trimmedEnglish
            });
          } else {
            Logger.log(`Custom translation saved: "${trimmedArabic}"`, 'INFO', {
              value: trimmedEnglish
            });
          }
          resolve(trimmedEnglish);
        })
        .catch((error) => reject(error));
    });
  });
}

/**
 * Get custom translation from storage
 */
function getCustomTranslation(arabicText) {
  return getAllCustomTranslations().then((customTranslations) => {
    const translation = customTranslations[arabicText.trim()];
    return translation || null;
  });
}

/**
 * Get all custom translations
 */
function getAllCustomTranslations() {
  return new Promise((resolve) => {
    chrome.storage.sync.get([CUSTOM_TRANSLATIONS_SYNC_KEY], (result) => {
      const syncTranslations = result[CUSTOM_TRANSLATIONS_SYNC_KEY];
      if (syncTranslations && typeof syncTranslations === 'object') {
        resolve(syncTranslations);
        return;
      }

      chrome.storage.local.get([CUSTOM_TRANSLATIONS_KEY], (localResult) => {
        const customTranslations = localResult[CUSTOM_TRANSLATIONS_KEY] || {};
        resolve(customTranslations);
      });
    });
  });
}

/**
 * Load custom translations into merged dictionary
 * Call this on extension startup
 */
function loadCustomTranslationsIntoMemory() {
  return new Promise((resolve) => {
    chrome.storage.sync.get([CUSTOM_TRANSLATIONS_SYNC_KEY], (result) => {
      const syncCustomTranslations = result[CUSTOM_TRANSLATIONS_SYNC_KEY];
      if (syncCustomTranslations && typeof syncCustomTranslations === 'object') {
        mergedNamesDictionary = { ...arabicNamesDictionary, ...syncCustomTranslations };
        Logger.log(`Loaded synced custom translations into memory`, 'INFO', {
          count: Object.keys(syncCustomTranslations).length
        });
        resolve(mergedNamesDictionary);
        return;
      }

      chrome.storage.local.get([CUSTOM_TRANSLATIONS_KEY], (localResult) => {
        const customTranslations = localResult[CUSTOM_TRANSLATIONS_KEY] || {};
        mergedNamesDictionary = { ...arabicNamesDictionary, ...customTranslations };
        Logger.log(`Loaded local custom translations into memory`, 'INFO', {
          count: Object.keys(customTranslations).length
        });
        resolve(mergedNamesDictionary);
      });
    });
  });
}

/**
 * Get all translations (built-in + custom merged)
 */
function getAllMergedTranslations() {
  return mergedNamesDictionary;
}

/**
 * Delete custom translation from storage and restore built-in if exists
 */
function deleteCustomTranslation(arabicText) {
  const trimmedArabic = arabicText.trim();

  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([CUSTOM_TRANSLATIONS_SYNC_KEY], (result) => {
      const customTranslations = result[CUSTOM_TRANSLATIONS_SYNC_KEY] || {};
      delete customTranslations[trimmedArabic];
      translationCache.clear();

      persistCustomTranslations(customTranslations)
        .then(() => {
          if (arabicNamesDictionary[trimmedArabic]) {
            mergedNamesDictionary[trimmedArabic] = arabicNamesDictionary[trimmedArabic];
          } else {
            delete mergedNamesDictionary[trimmedArabic];
          }

          Logger.log(`Custom translation deleted: "${trimmedArabic}"`, 'INFO');
          resolve(true);
        })
        .catch((error) => reject(error));
    });
  });
}

function importCustomTranslations(translations) {
  if (!translations || typeof translations !== 'object' || Array.isArray(translations)) {
    return Promise.reject(new Error('Invalid translations payload'));
  }

  const sanitizedTranslations = Object.entries(translations).reduce((accumulator, [arabic, english]) => {
    if (typeof arabic !== 'string' || typeof english !== 'string') {
      return accumulator;
    }

    const trimmedArabic = arabic.trim();
    const trimmedEnglish = english.trim();

    if (trimmedArabic && trimmedEnglish) {
      accumulator[trimmedArabic] = trimmedEnglish;
    }

    return accumulator;
  }, {});

  return new Promise((resolve, reject) => {
    chrome.storage.sync.get([CUSTOM_TRANSLATIONS_SYNC_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }

      const existing = result[CUSTOM_TRANSLATIONS_SYNC_KEY] || {};
      const merged = { ...existing, ...sanitizedTranslations };

      persistCustomTranslations(merged)
        .then(() => {
          mergedNamesDictionary = { ...arabicNamesDictionary, ...merged };
          translationCache.clear();
          Logger.log('Custom translations imported', 'INFO', {
            importedCount: Object.keys(sanitizedTranslations).length
          });
          resolve(Object.keys(sanitizedTranslations).length);
        })
        .catch((error) => reject(error));
    });
  });
}

/**
 * Improve transliteration with smart vowel handling
 */
function improveTransliteration(text) {
  // Remove diacritics (tashkeel)
  let cleaned = text
    .replace(/[\u064B-\u0652]/g, '') // Remove Arabic diacritics
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ''); // Remove combining marks

  return transliterateArabicToEnglish(cleaned);
}
