/**
 * Popup Script
 * Handles UI interactions in the extension popup
 */

function closeShareModal() {
  const modal = document.getElementById('shareModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const arabicInput = document.getElementById('arabicInput');
  const translateBtn = document.getElementById('translateBtn');
  const clearBtn = document.getElementById('clearBtn');
  const statusMessage = document.getElementById('statusMessage');
  const pageTabs = Array.from(document.querySelectorAll('.page-tab'));
  const pageScreens = Array.from(document.querySelectorAll('.page-screen'));
  const outputBox = document.getElementById('outputBox');
  const translatedOutput = document.getElementById('translatedOutput');
  const copyTranslationBtn = document.getElementById('copyTranslationBtn');
  const autoTranslateCheckbox = document.getElementById('autoTranslateEnabled');
  const showNotificationsCheckbox = document.getElementById('showNotifications');
  const enableEnterNavigationCheckbox = document.getElementById('enableEnterNavigation');
  const editArabicText = document.getElementById('editArabicText');
  const editEnglishText = document.getElementById('editEnglishText');
  const saveCustomBtn = document.getElementById('saveCustomBtn');
  const clearCustomBtn = document.getElementById('clearCustomBtn');
  const translationsList = document.getElementById('translationsList');
  const noCustomTranslations = document.getElementById('noCustomTranslations');
  const saveTranlationBtn = document.getElementById('saveTranlationBtn');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const viewLogsBtn = document.getElementById('viewLogsBtn');
  const customSearchInput = document.getElementById('customSearchInput');
  const quickNamesList = document.getElementById('quickNamesList');
  const lookupIdInput = document.getElementById('lookupIdInput');
  const lookupTableInput = document.getElementById('lookupTableInput');
  const lookupIdColumnInput = document.getElementById('lookupIdColumnInput');
  const bridgeWorkspaceInput = document.getElementById('bridgeWorkspaceInput');
  const bridgeTokenInput = document.getElementById('bridgeTokenInput');
  const bridgePortInput = document.getElementById('bridgePortInput');
  const bridgeQuickSetupBtn = document.getElementById('bridgeQuickSetupBtn');
  const checkBridgeBtn = document.getElementById('checkBridgeBtn');
  const copyBridgeCommandBtn = document.getElementById('copyBridgeCommandBtn');
  const toggleBridgeCommandPanelBtn = document.getElementById('toggleBridgeCommandPanelBtn');
  const copyBridgeCommandFromPanelBtn = document.getElementById('copyBridgeCommandFromPanelBtn');
  const bridgeCommandPanel = document.getElementById('bridgeCommandPanel');
  const bridgeCommandPreview = document.getElementById('bridgeCommandPreview');
  const bridgeHealthBadge = document.getElementById('bridgeHealthBadge');
  const bridgeHealthText = document.getElementById('bridgeHealthText');
  const openBridgeSetupBtn = document.getElementById('openBridgeSetupBtn');
  const lookupBridgeSummary = document.getElementById('lookupBridgeSummary');
  const advancedBridgeSettings = document.getElementById('advancedBridgeSettings');
  const bridgeWorkflowHint = document.getElementById('bridgeWorkflowHint');
  const bridgeStepSetup = document.getElementById('bridgeStepSetup');
  const bridgeStepRun = document.getElementById('bridgeStepRun');
  const bridgeStepConnected = document.getElementById('bridgeStepConnected');
  const bridgeStepSetupStatus = document.getElementById('bridgeStepSetupStatus');
  const bridgeStepRunStatus = document.getElementById('bridgeStepRunStatus');
  const bridgeStepConnectedStatus = document.getElementById('bridgeStepConnectedStatus');
  const lookupUserBtn = document.getElementById('lookupUserBtn');
  const lookupBtnText = document.getElementById('lookupBtnText');
  const saveBridgeSettingsBtn = document.getElementById('saveBridgeSettingsBtn');
  const lookupOutputBox = document.getElementById('lookupOutputBox');
  const lookupOutput = document.getElementById('lookupOutput');
  const autoFillAfterLookupCheckbox = document.getElementById('autoFillAfterLookup');
  const lookupActivityText = document.getElementById('lookupActivityText');
  const lookupActivitySpinner = document.getElementById('lookupActivitySpinner');
  const lookupResultPill = document.getElementById('lookupResultPill');
  const lookupActivityDetails = document.getElementById('lookupActivityDetails');
  const injectUserBtn = document.getElementById('injectUserBtn');
  const lookupUserName = document.getElementById('lookupUserName');
  const lookupUserMeta = document.getElementById('lookupUserMeta');
  const lookupUserStatus = document.getElementById('lookupUserStatus');
  const lookupDataGrid = document.getElementById('lookupDataGrid');
  const lookupActionsNote = document.getElementById('lookupActionsNote');
  const accessApiUrlInput = document.getElementById('accessApiUrlInput');
  const accessApiKeyInput = document.getElementById('accessApiKeyInput');
  const cloudflareWorkerUrlInput = document.getElementById('cloudflareWorkerUrlInput');
  const cloudflareWorkerKeyInput = document.getElementById('cloudflareWorkerKeyInput');
  const checkWorkerHealthBtn = document.getElementById('checkWorkerHealthBtn');
  const saveWorkerSettingsBtn = document.getElementById('saveWorkerSettingsBtn');
  const workerHealthBadgeJson = document.getElementById('workerHealthBadgeJson');
  const workerHealthTextJson = document.getElementById('workerHealthTextJson');
  const accessApiHealthBadge = document.getElementById('accessApiHealthBadge');
  const accessApiHealthText = document.getElementById('accessApiHealthText');
  const saveAccessApiSettingsBtn = document.getElementById('saveAccessApiSettingsBtn');
  const checkAccessApiBtn = document.getElementById('checkAccessApiBtn');
  const workerStoragePanel = document.getElementById('workerStoragePanel');
  const jsonOwnerKeyLabel = document.getElementById('jsonOwnerKeyLabel');
  const jsonOwnerDisplayNameLabel = document.getElementById('jsonOwnerDisplayNameLabel');
  const jsonOwnerEmailLabel = document.getElementById('jsonOwnerEmailLabel');
  const jsonFileUpdatedLabel = document.getElementById('jsonFileUpdatedLabel');
  const jsonFileEntriesLabel = document.getElementById('jsonFileEntriesLabel');
  const loadMyCloudFileBtn = document.getElementById('loadMyCloudFileBtn');
  const saveMyCloudFileBtn = document.getElementById('saveMyCloudFileBtn');
  const deleteMyCloudFileBtn = document.getElementById('deleteMyCloudFileBtn');
  const syncMyCloudFileBtn = document.getElementById('syncMyCloudFileBtn');
  const jsonSelectedFileDetails = document.getElementById('jsonSelectedFileDetails');
  const jsonSelectedFilePreview = document.getElementById('jsonSelectedFilePreview');
  const saveSelectedCloudFileBtn = document.getElementById('saveSelectedCloudFileBtn');
  const mergeSelectedCloudFileBtn = document.getElementById('mergeSelectedCloudFileBtn');
  const modeLocalBtn = document.getElementById('modeLocalBtn');
  const modeCloudBtn = document.getElementById('modeCloudBtn');
  const localBridgePanel = document.getElementById('localBridgePanel');
  const cloudWorkerPanel = document.getElementById('cloudWorkerPanel');
  const modeBadge = document.getElementById('modeBadge');
  const checkWorkerBtn = document.getElementById('checkWorkerBtn');
  const workerHealthBadge = document.getElementById('workerHealthBadge');
  const workerHealthText = document.getElementById('workerHealthText');
  const profileNameInput = document.getElementById('profileNameInput');
  const profileEmailLabel = document.getElementById('profileEmailLabel');
  const profileOwnerKeyLabel = document.getElementById('profileOwnerKeyLabel');
  const refreshProfileBtn = document.getElementById('refreshProfileBtn');
  const refreshSharedFilesBtn = document.getElementById('refreshSharedFilesBtn');
  const sharedFilesList = document.getElementById('sharedFilesList');
  const deviceIdLabel = document.getElementById('deviceIdLabel');
  const deviceUsernameInput = document.getElementById('deviceUsernameInput');
  const deviceLinkBadge = document.getElementById('deviceLinkBadge');
  const deviceLinkText = document.getElementById('deviceLinkText');
  const linkDeviceBtn = document.getElementById('linkDeviceBtn');
  const adminApiKeyInput = document.getElementById('adminApiKeyInput');
  const saveAdminKeyBtn = document.getElementById('saveAdminKeyBtn');
  const refreshAdminFilesBtn = document.getElementById('refreshAdminFilesBtn');
  const createSuperfileBtn = document.getElementById('createSuperfileBtn');
  const superfileOwnerKeyInput = document.getElementById('superfileOwnerKeyInput');
  const linkSuperfileBtn = document.getElementById('linkSuperfileBtn');
  const syncSuperfileBtn = document.getElementById('syncSuperfileBtn');
  const linkedSuperfileLabel = document.getElementById('linkedSuperfileLabel');
  const superfileLinkField = document.getElementById('superfileLinkField');
  const copySuperfileLinkBtn = document.getElementById('copySuperfileLinkBtn');
  const adminFilesList = document.getElementById('adminFilesList');

  let allCustomEntries = [];
  let currentDeviceId = '';
  let linkedSuperOwnerKey = '';

  function normalizeAccessApiValue(value) {
    let url = String(value ?? '')
      .replace(/^[\uFEFF\u200B-\u200D\u2060]+/, '')
      .trim();

    if (!url) {
      return '';
    }

    try {
      const parsed = new URL(url);
      let pathname = parsed.pathname.replace(/\/+$|^\/+$/, '');
      if (/\/(health|user|shared-translations)$/i.test(pathname)) {
        pathname = pathname.replace(/\/(health|user|shared-translations)$/i, '');
      }
      parsed.pathname = pathname ? `/${pathname}` : '/';
      parsed.search = '';
      parsed.hash = '';
      url = parsed.toString();
    } catch (_error) {
      // If the value is not a full URL, preserve the trimmed value and let validation handle it.
    }

    return url.replace(/\/+$/, '');
  }

  function normalizeApiKeyValue(value) {
    return String(value ?? '').replace(/^[\uFEFF\u200B-\u200D\u2060]+/, '').trim();
  }

  function getAccessApiUrlValue() {
    return normalizeAccessApiValue(accessApiUrlInput?.value);
  }

  function getAccessApiKeyValue() {
    return normalizeApiKeyValue(accessApiKeyInput?.value);
  }

  function getJsonTabAccessApiUrlValue() {
    return getCloudflareWorkerUrlValue();
  }

  function getJsonTabAccessApiKeyValue() {
    return normalizeApiKeyValue(cloudflareWorkerKeyInput?.value);
  }

  function loadJsonTabSettings() {
    // Load saved JSON Storage settings
    chrome.storage.sync.get(['remoteWorkerSettings'], (result) => {
      if (chrome.runtime.lastError) {
        return;
      }
      const settings = result.remoteWorkerSettings || {};
      if (settings.accessApiUrl && cloudflareWorkerUrlInput) {
        cloudflareWorkerUrlInput.value = settings.accessApiUrl;
      }
      if (settings.accessApiKey && cloudflareWorkerKeyInput) {
        cloudflareWorkerKeyInput.value = settings.accessApiKey;
      }
    });
  }

  function bindRemoteAccessFieldSync() {
    // No remote JSON worker sync is required in local storage mode.
  }

  function setRemoteAccessFields(accessApiUrl, accessApiKey) {
    const normalizedUrl = String(accessApiUrl || '').trim();
    const normalizedKey = String(accessApiKey || '').trim();
    if (accessApiUrlInput) {
      accessApiUrlInput.value = normalizedUrl;
    }
    if (accessApiKeyInput) {
      accessApiKeyInput.value = normalizedKey;
    }
  }

  function escapeHtmlAttr(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function translationContentToPreviewString(raw) {
    if (raw == null || raw === '') {
      return '';
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      try {
        return JSON.stringify(raw, null, 2);
      } catch (err) {
        return '';
      }
    }
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return JSON.stringify(parsed, null, 2);
        }
      } catch (err) {
        return raw;
      }
      return raw;
    }
    return String(raw);
  }

  function translationContentToObject(raw) {
    if (raw == null || raw === '') {
      return {};
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      return { ...raw };
    }
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      } catch (err) {
        return {};
      }
    }
    return {};
  }

  function getSharedFileEntryCount(file) {
    if (!file) {
      return 0;
    }
    if (typeof file.entries === 'number') {
      return file.entries;
    }
    return Object.keys(translationContentToObject(file.content)).length;
  }

  function getTranslationObjectForCloudSave() {
    const raw = jsonSelectedFilePreview?.value?.trim();
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
        showStatus('ملف JSON يجب أن يكون كائناً (مفاتيح عربية وقيم إنجليزية)، وليس مصفوفة', 'error');
      } catch (err) {
        showStatus('تعذر تحليل JSON في المعاينة. راجع الأقواس والفواصل', 'error');
      }
      return null;
    }
    return Object.fromEntries(allCustomEntries);
  }

  const LOCAL_SHARED_FILES_KEY = 'localSharedTranslationFiles';

  function getLocalSharedFiles() {
    return new Promise((resolve) => {
      chrome.storage.local.get([LOCAL_SHARED_FILES_KEY], (result) => {
        if (chrome.runtime.lastError) {
          resolve({});
          return;
        }
        resolve(result[LOCAL_SHARED_FILES_KEY] || {});
      });
    });
  }

  function saveLocalSharedFile(ownerKey, profile, content) {
    const sanitizedContent = translationContentToObject(content);
    const file = {
      ownerKey,
      ownerEmail: profile?.email || '',
      displayName: profile?.displayName || ownerKey,
      fileName: profile?.fileName || `${profile?.displayName || ownerKey}-translations.json`,
      updated_at: new Date().toISOString(),
      content: sanitizedContent
    };

    return new Promise((resolve, reject) => {
      getLocalSharedFiles().then((files) => {
        files[ownerKey] = file;
        chrome.storage.local.set({ [LOCAL_SHARED_FILES_KEY]: files }, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          resolve(file);
        });
      });
    });
  }

  function deleteLocalSharedFile(ownerKey) {
    return new Promise((resolve, reject) => {
      getLocalSharedFiles().then((files) => {
        if (!files[ownerKey]) {
          resolve(false);
          return;
        }
        delete files[ownerKey];
        chrome.storage.local.set({ [LOCAL_SHARED_FILES_KEY]: files }, () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          resolve(true);
        });
      });
    });
  }

  function getCloudflareWorkerUrlValue() {
    return normalizeAccessApiValue(cloudflareWorkerUrlInput?.value);
  }

  function getCloudflareWorkerKeyValue() {
    return normalizeAccessApiValue(cloudflareWorkerKeyInput?.value);
  }

  function getRemoteJsonStorageRequestParams() {
    return {
      accessApiUrl: getCloudflareWorkerUrlValue(),
      accessApiKey: getCloudflareWorkerKeyValue()
    };
  }

  function isRemoteJsonStorageEnabled() {
    return Boolean(getCloudflareWorkerUrlValue());
  }

  function sendRemoteJsonMessage(action, payload = {}) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action, ...payload }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!response?.success) {
          reject(new Error(response?.error || 'فشل الطلب إلى الخادم')); 
          return;
        }
        resolve(response);
      });
    });
  }

  function listRemoteSharedFiles() {
    return sendRemoteJsonMessage('listSharedTranslationFiles', getRemoteJsonStorageRequestParams())
      .then((response) => response.files || []);
  }

  function loadRemoteSharedFile(ownerKey) {
    return sendRemoteJsonMessage('loadSharedTranslationFile', {
      ownerKey,
      ...getRemoteJsonStorageRequestParams()
    }).then((response) => response.file || null);
  }

  function saveRemoteSharedFile(ownerKey, profile, content) {
    return sendRemoteJsonMessage('saveCloudTranslationFile', {
      ownerKey,
      deviceId: currentDeviceId,
      profile: {
        deviceId: currentDeviceId,
        username: profile?.username || deviceUsernameInput?.value?.trim() || profile?.displayName || '',
        displayName: profile?.displayName || deviceUsernameInput?.value?.trim() || '',
        email: profile?.email || '',
        fileName: profile?.fileName || `${profile?.displayName || ownerKey}-translations.json`
      },
      content,
      ...getRemoteJsonStorageRequestParams()
    });
  }

  function registerDeviceOnServer(username) {
    return sendRemoteJsonMessage('registerDevice', {
      username,
      ...getRemoteJsonStorageRequestParams()
    });
  }

  function listAdminSharedFiles() {
    return sendRemoteJsonMessage('listAdminSharedFiles', {
      adminApiKey: adminApiKeyInput?.value?.trim() || '',
      ...getRemoteJsonStorageRequestParams()
    }).then((response) => response.files || []);
  }

  function setAdminFileLock(ownerKey, locked) {
    return sendRemoteJsonMessage('setAdminFileLock', {
      ownerKey,
      locked,
      adminApiKey: adminApiKeyInput?.value?.trim() || '',
      ...getRemoteJsonStorageRequestParams()
    });
  }

  function deleteAdminSharedFile(ownerKey) {
    return sendRemoteJsonMessage('deleteAdminSharedFile', {
      ownerKey,
      adminApiKey: adminApiKeyInput?.value?.trim() || '',
      ...getRemoteJsonStorageRequestParams()
    });
  }

  function deviceIdToOwnerKey(deviceId) {
    const safe = String(deviceId || '')
      .trim()
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .slice(0, 200);
    return safe ? `device:${safe}` : '';
  }

  function initializeDeviceIdentity() {
    chrome.runtime.sendMessage({ action: 'getDeviceId' }, (response) => {
      if (chrome.runtime.lastError || !response?.success) {
        if (deviceIdLabel) {
          deviceIdLabel.textContent = 'تعذر تعيين معرف الجهاز';
        }
        return;
      }

      currentDeviceId = String(response.deviceId || '').trim();
      if (deviceIdLabel) {
        deviceIdLabel.textContent = currentDeviceId || 'غير متوفر';
      }

      chrome.storage.sync.get(['userProfile', 'adminApiKey'], (result) => {
        const profile = result.userProfile || {};
        if (deviceUsernameInput && profile.username) {
          deviceUsernameInput.value = profile.username;
        }
        if (adminApiKeyInput && result.adminApiKey) {
          adminApiKeyInput.value = result.adminApiKey;
        }
        if (profile.deviceLinked) {
          updateDeviceLinkStatus(true, profile.username || profile.displayName || '');
        }
        ensureOwnerKey(profile);
        renderCloudStorageStatus();
      });
    });
  }

  function updateDeviceLinkStatus(linked, username = '') {
    if (deviceLinkBadge) {
      deviceLinkBadge.textContent = linked ? 'مربوط' : 'غير مربوط';
      deviceLinkBadge.className = linked ? 'bridge-health-badge healthy' : 'bridge-health-badge offline';
    }
    if (deviceLinkText) {
      deviceLinkText.textContent = linked
        ? `الجهاز مربوط بملف: ${username || 'بدون اسم'}`
        : 'أدخل اسم المستخدم واضغط ربط الجهاز';
    }
  }

  function linkDeviceToServer() {
    const username = deviceUsernameInput?.value?.trim() || '';
    if (!username) {
      showStatus('أدخل اسم المستخدم على هذا الجهاز أولاً', 'error');
      return;
    }
    if (!isRemoteJsonStorageEnabled()) {
      showStatus('أدخل رابط خادم JSON Storage ومفتاح API أولاً', 'error');
      return;
    }
    if (!getCloudflareWorkerKeyValue()) {
      showStatus('أدخل مفتاح API للخادم أولاً', 'error');
      return;
    }

    if (linkDeviceBtn) {
      linkDeviceBtn.disabled = true;
    }

    registerDeviceOnServer(username)
      .then((response) => {
        const ownerKey = String(response.ownerKey || deviceIdToOwnerKey(currentDeviceId)).trim();
        currentOwnerKey = ownerKey;
        saveUserProfileData({
          ownerKey,
          deviceId: currentDeviceId,
          username,
          displayName: username,
          deviceLinked: true
        });
        if (profileOwnerKeyLabel) {
          profileOwnerKeyLabel.textContent = `معرف المستخدم: ${ownerKey}`;
        }
        updateDeviceLinkStatus(true, username);
        renderCloudStorageStatus();
        loadSharedTranslationFiles();
        showStatus('تم ربط الجهاز بملف JSON على الخادم', 'success');
      })
      .catch((error) => {
        showStatus(error.message || 'فشل ربط الجهاز', 'error');
      })
      .finally(() => {
        if (linkDeviceBtn) {
          linkDeviceBtn.disabled = false;
        }
      });
  }

  function saveAdminKeyLocally() {
    const adminApiKey = adminApiKeyInput?.value?.trim() || '';
    chrome.storage.sync.set({ adminApiKey }, () => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }
      showStatus('تم حفظ مفتاح المسؤول محلياً', 'success');
    });
  }

  function loadAdminSharedFiles() {
    if (!adminApiKeyInput?.value?.trim()) {
      showStatus('أدخل مفتاح المسؤول (ADMIN_API_KEY) أولاً', 'error');
      return;
    }
    if (!isRemoteJsonStorageEnabled()) {
      showStatus('أدخل إعدادات خادم JSON Storage أولاً', 'error');
      return;
    }

    listAdminSharedFiles()
      .then((files) => renderAdminFilesList(files))
      .catch((error) => {
        if (adminFilesList) {
          adminFilesList.innerHTML = '<div>فشل تحميل قائمة الإدارة</div>';
        }
        showStatus(error.message || 'فشل تحميل قائمة الإدارة', 'error');
      });
  }

  function renderAdminFilesList(files) {
    if (!adminFilesList) {
      return;
    }
    adminFilesList.innerHTML = '';
    const list = (files || []).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    if (list.length === 0) {
      adminFilesList.innerHTML = '<div>لا توجد ملفات على الخادم</div>';
      return;
    }

    list.forEach((file) => {
      const card = document.createElement('div');
      card.className = 'shared-file-card';
      const ownerKeyRaw = file.ownerKey || '';
      const locked = Boolean(file.locked);
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; gap: 8px; align-items:flex-start;">
          <div style="flex:1; min-width:0;">
            <div style="font-weight:600;">${escapeHtmlAttr(file.username || file.displayName || ownerKeyRaw)}</div>
            <div style="font-size:12px; color:var(--text-secondary);">${escapeHtmlAttr(file.deviceId || file.ownerKey || '')}</div>
          </div>
          <span class="bridge-health-badge ${locked ? 'offline' : 'healthy'}">${locked ? 'مقفل' : 'مفتوح'}</span>
        </div>
        <div style="font-size: 11px; color: var(--text-muted); margin: 4px 0 6px;">
          ترجمات: ${file.entries || 0} · تحديث: ${escapeHtmlAttr(file.updatedAt || '—')}
        </div>
        <div style="display:flex; gap: 6px; flex-wrap: wrap;">
          <button type="button" class="btn-secondary btn-small" data-admin-action="toggle-lock" data-owner-key="${escapeHtmlAttr(ownerKeyRaw)}" data-locked="${locked}">${locked ? 'فتح' : 'قفل'}</button>
          <button type="button" class="btn-secondary btn-small" data-admin-action="delete" data-owner-key="${escapeHtmlAttr(ownerKeyRaw)}">حذف</button>
          <button type="button" class="btn-secondary btn-small" data-admin-action="load" data-owner-key="${escapeHtmlAttr(ownerKeyRaw)}">تحميل</button>
        </div>
      `;
      adminFilesList.appendChild(card);
    });
  }

  function deleteRemoteSharedFile(ownerKey) {
    return sendRemoteJsonMessage('deleteSharedTranslationFile', {
      ownerKey,
      ...getRemoteJsonStorageRequestParams()
    });
  }

  function isCloudTranslationStorageAvailable() {
    return true;
  }

  function getCurrentCloudWorkerSettings() {
    return {};
  }

  let currentOwnerKey = '';
  let selectedSharedOwnerKey = '';
  let selectedCloudFileMeta = null;
  let lastCloudSyncAt = 0;

  let showNotificationsEnabled = true;
  let liveTranslateTimeout = null;
  let popupDisposed = false;
  let lastLookupUser = null;
  const defaultLookupTable = 'Sgaza';
  const defaultBridgePort = 8765;
  const defaultBridgeHost = '127.0.0.1';
  const defaultBridgeWorkspaceRoot = 'c:\\Projects\\English ext';
  const defaultAccessApiUrl = '';
  const defaultAccessApiKey = '';
  const bridgeWorkflowState = {
    quickSetupDone: false,
    commandCopied: false,
    bridgeHealthy: false
  };

  window.addEventListener('unload', () => {
    popupDisposed = true;
    if (liveTranslateTimeout) {
      clearTimeout(liveTranslateTimeout);
      liveTranslateTimeout = null;
    }
  });

  try {
  loadSettings();
  updateBridgeWorkflowSteps();
  loadBridgeSettings();
  loadRemoteWorkerSettings();
  loadJsonTabSettings();
  loadLookupSettings();
  initializeDeviceIdentity();
  initializePageNavigation();
  setLookupActivity('idle', 'جاهز للبحث', 'أدخل الهوية ثم اضغط جلب المستخدم');
  resetLookupResult();
  loadCustomTranslations();
  setupKeyboardNavigation();
  wireQuickNames();

  translateBtn?.addEventListener('click', () => {
    const arabicText = arabicInput.value.trim();
    if (!arabicText) {
      showStatus('يرجى إدخال نص عربي للترجمة', 'error');
      return;
    }
    performTranslation(arabicText);
  });

  clearBtn?.addEventListener('click', () => {
    arabicInput.value = '';
    if (outputBox) {
      outputBox.style.display = 'none';
    }
    if (statusMessage) {
      statusMessage.style.display = 'none';
      statusMessage.textContent = '';
    }
    arabicInput.focus();
  });

  saveCustomBtn?.addEventListener('click', () => {
    const arabic = editArabicText.value.trim();
    const english = editEnglishText.value.trim();

    if (!arabic || !english) {
      showStatus('يرجى إدخال النص العربي والترجمة الإنجليزية', 'error');
      return;
    }

    chrome.runtime.sendMessage({
      action: 'saveCustomTranslation',
      arabicText: arabic,
      englishText: english,
      useCloudStorage: shouldUseCloudStorage(),
      ownerKey: currentOwnerKey,
      profile: {
        displayName: profileNameInput?.value?.trim() || '',
        email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
      }
    }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success) {
        showStatus('تم حفظ الترجمة المخصصة', 'success');
        editArabicText.value = '';
        editEnglishText.value = '';
        loadCustomTranslations();
        if (isRemoteJsonStorageEnabled() && currentOwnerKey) {
          syncMyCloudFileNow();
        }
      } else {
        showStatus(response?.error || 'تعذر حفظ الترجمة', 'error');
      }
    });
  });

  clearCustomBtn.addEventListener('click', () => {
    editArabicText.value = '';
    editEnglishText.value = '';
    editArabicText.focus();
  });

  copyTranslationBtn?.addEventListener('click', async () => {
    const output = translatedOutput.textContent.trim();
    if (!output) {
      showStatus('لا يوجد نص مترجم للنسخ', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(output);
      showStatus('تم نسخ الترجمة', 'success');
    } catch (error) {
      showStatus('تعذر النسخ. انسخ النص يدويا.', 'error');
    }
  });

  arabicInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      translateBtn.click();
    }
  });

  arabicInput?.addEventListener('input', () => {
    const value = arabicInput.value.trim();
    if (liveTranslateTimeout) {
      clearTimeout(liveTranslateTimeout);
    }

    if (value.length < 2) {
      return;
    }

    liveTranslateTimeout = setTimeout(() => {
      performTranslation(value, true);
    }, 450);
  });

  customSearchInput?.addEventListener('input', () => {
    renderCustomTranslations();
  });

  autoTranslateCheckbox?.addEventListener('change', function onAutoTranslateChange() {
    chrome.storage.sync.set({ autoTranslateEnabled: this.checked });
  });

  showNotificationsCheckbox?.addEventListener('change', function onNotificationsChange() {
    showNotificationsEnabled = this.checked;
    chrome.storage.sync.set({ showNotificationsEnabled: this.checked });
  });

  enableEnterNavigationCheckbox?.addEventListener('change', function onEnterNavigationChange() {
    chrome.storage.sync.set({ enableEnterNavigation: this.checked });
  });

  autoFillAfterLookupCheckbox?.addEventListener('change', function onLookupAutofillChange() {
    chrome.storage.sync.set({ lookupAutoFillEnabled: this.checked });
  });

  profileNameInput?.addEventListener('change', () => {
    saveUserProfileData({ displayName: profileNameInput.value.trim() });
  });

  refreshProfileBtn?.addEventListener('click', () => {
    fetchBrowserProfileEmail();
  });

  refreshSharedFilesBtn?.addEventListener('click', () => {
    loadSharedTranslationFiles();
  });

  linkDeviceBtn?.addEventListener('click', linkDeviceToServer);
  saveAdminKeyBtn?.addEventListener('click', saveAdminKeyLocally);
  refreshAdminFilesBtn?.addEventListener('click', loadAdminSharedFiles);

  deviceUsernameInput?.addEventListener('change', () => {
    const username = deviceUsernameInput.value.trim();
    if (username) {
      saveUserProfileData({ username, displayName: username });
    }
  });

  adminFilesList?.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !(target instanceof HTMLElement)) {
      return;
    }
    const action = target.dataset.adminAction;
    const ownerKey = target.dataset.ownerKey;
    if (!action || !ownerKey) {
      return;
    }
    if (action === 'load') {
      loadSharedTranslationFile(ownerKey);
      return;
    }
    if (action === 'toggle-lock') {
      const locked = target.dataset.locked === 'true';
      setAdminFileLock(ownerKey, !locked)
        .then(() => {
          showStatus(locked ? 'تم فتح الملف' : 'تم قفل الملف', 'success');
          loadAdminSharedFiles();
          loadSharedTranslationFiles();
        })
        .catch((error) => showStatus(error.message || 'فشل تغيير حالة القفل', 'error'));
      return;
    }
    if (action === 'delete') {
      deleteAdminSharedFile(ownerKey)
        .then(() => {
          showStatus('تم حذف الملف من الخادم', 'success');
          loadAdminSharedFiles();
          loadSharedTranslationFiles();
        })
        .catch((error) => showStatus(error.message || 'فشل حذف الملف', 'error'));
    }
  });

  sharedFilesList?.addEventListener('click', (event) => {
    const target = event.target;
    if (!target || !(target instanceof HTMLElement)) {
      return;
    }
    const action = target.dataset.action;
    const ownerKey = target.dataset.ownerKey;
    if (action === 'load' && ownerKey) {
      loadSharedTranslationFile(ownerKey);
    }
  });

  syncMyCloudFileBtn?.addEventListener('click', syncMyCloudFileNow);
  loadMyCloudFileBtn?.addEventListener('click', loadMyCloudFile);
  saveMyCloudFileBtn?.addEventListener('click', syncMyCloudFileNow);
  deleteMyCloudFileBtn?.addEventListener('click', deleteMyCloudFile);
  saveSelectedCloudFileBtn?.addEventListener('click', saveSelectedCloudFile);
  mergeSelectedCloudFileBtn?.addEventListener('click', mergeSelectedCloudFile);
  linkSuperfileBtn?.addEventListener('click', linkToSuperfile);
  syncSuperfileBtn?.addEventListener('click', () => {
    if (!linkedSuperOwnerKey) {
      showStatus('لم يتم ربط أي Superfile بعد', 'error');
      return;
    }
    loadSuperfileAndImport(linkedSuperOwnerKey, true);
  });
  copySuperfileLinkBtn?.addEventListener('click', async () => {
    if (!linkedSuperOwnerKey) {
      showStatus('لا يوجد Superfile مرتبط لنسخه', 'error');
      return;
    }
    const link = getSuperfileLink(linkedSuperOwnerKey);
    if (!link) {
      showStatus('لم يتم تكوين رابط Superfile بعد', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      showStatus('تم نسخ رابط Superfile بنجاح');
    } catch (error) {
      console.error(error);
      showStatus('فشل نسخ رابط Superfile. يرجى نسخه يدويًا.', 'error');
    }
  });
  createSuperfileBtn?.addEventListener('click', createSuperfile);

  injectUserBtn?.addEventListener('click', () => {
    if (!lastLookupUser) {
      showStatus('ابحث عن مستخدم أولا قبل محاولة الحقن في الصفحة', 'info');
      return;
    }

    autofillActiveTab(lastLookupUser, { initiatedByUser: true });
  });

  lookupIdInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      lookupUserBtn?.click();
    }
  });

  if (saveTranlationBtn) {
    saveTranlationBtn.addEventListener('click', () => {
      const arabicText = arabicInput.value.trim();
      const englishText = translatedOutput.textContent.trim();

      if (!arabicText || !englishText) {
        showStatus('لا يمكن حفظ ترجمة فارغة', 'error');
        return;
      }

      chrome.runtime.sendMessage({
        action: 'saveCustomTranslation',
        arabicText,
        englishText,
        useCloudStorage: shouldUseCloudStorage(),
        ownerKey: currentOwnerKey,
        profile: {
          displayName: profileNameInput?.value?.trim() || '',
          email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
        }
      }, (response) => {
        if (chrome.runtime.lastError) {
          showStatus(chrome.runtime.lastError.message, 'error');
          return;
        }

        if (response?.success) {
          showStatus('تم حفظ الترجمة بنجاح', 'success');
          loadCustomTranslations();
          if (isRemoteJsonStorageEnabled() && currentOwnerKey) {
            syncMyCloudFileNow();
          }
        } else {
          showStatus(response?.error || 'فشل حفظ الترجمة', 'error');
        }
      });
    });
  }

  exportBtn?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'getAllCustomTranslations' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success) {
        const translations = response.translations || {};
        const dataStr = JSON.stringify(translations, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `arabic-english-translations-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showStatus('تم تصدير الترجمات بنجاح', 'success');
      } else {
        showStatus(response?.error || 'فشل تصدير الترجمات', 'error');
      }
    });
  });

  // Share code generation
  const shareCodeBtn = document.getElementById('shareCodeBtn');
  shareCodeBtn?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'getAllCustomTranslations' }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success && Object.keys(response.translations || {}).length > 0) {
        const translations = response.translations || {};
        const jsonStr = JSON.stringify(translations);
        // Simple base64 encoding for share code
        const shareCode = btoa(jsonStr)
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=/g, '');
        
        // Show modal or alert with share code
        const modal = document.getElementById('shareModal');
        if (modal) {
          document.getElementById('shareCodeDisplay').value = shareCode;
          modal.classList.add('active');
        }
        showStatus('تم إنشاء رمز المشاركة', 'success');
      } else {
        showStatus('لا توجد ترجمات مخصصة لمشاركتها', 'info');
      }
    });
  });

  // Import from share code
  const importShareCodeBtn = document.getElementById('importShareCodeBtn');
  importShareCodeBtn?.addEventListener('click', () => {
    const shareCode = document.getElementById('shareCodeInput')?.value?.trim();
    if (!shareCode) {
      showStatus('يرجى إدخال رمز المشاركة', 'info');
      return;
    }

    try {
      // Reverse the base64 encoding
      const reversedCode = shareCode
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      // Add padding if needed
      const padded = reversedCode + '='.repeat((4 - reversedCode.length % 4) % 4);
      const jsonStr = atob(padded);
      const translations = JSON.parse(jsonStr);

      chrome.runtime.sendMessage({
        action: 'importCustomTranslations',
        translations,
        useCloudStorage: shouldUseCloudStorage(),
        ownerKey: currentOwnerKey,
        profile: {
          displayName: profileNameInput?.value?.trim() || '',
          email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
        }
      }, (response) => {
        if (chrome.runtime.lastError) {
          showStatus(chrome.runtime.lastError.message, 'error');
          return;
        }

        if (response?.success) {
          showStatus(`تم استيراد ${response.importedCount} ترجمة من رمز المشاركة`, 'success');
          loadCustomTranslations();
          document.getElementById('shareCodeInput').value = '';
          closeShareModal();
        } else {
          showStatus(response?.error || 'فشل الاستيراد', 'error');
        }
      });
    } catch (error) {
      showStatus('رمز مشاركة غير صالح', 'error');
    }
  });

  importBtn?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        try {
          const translations = JSON.parse(readerEvent.target.result);
          chrome.runtime.sendMessage({
            action: 'importCustomTranslations',
            translations,
            useCloudStorage: shouldUseCloudStorage(),
            ownerKey: currentOwnerKey,
            profile: {
              displayName: profileNameInput?.value?.trim() || '',
              email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
            }
          }, (response) => {
            if (chrome.runtime.lastError) {
              showStatus(chrome.runtime.lastError.message, 'error');
              return;
            }

            if (response?.success) {
              showStatus(`تم استيراد ${response.importedCount} ترجمة`, 'success');
              loadCustomTranslations();
            } else {
              showStatus(response?.error || 'فشل الاستيراد', 'error');
            }
          });
        } catch (error) {
          showStatus('ملف JSON غير صالح', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });

  viewLogsBtn?.addEventListener('click', () => {
    const logsUrl = chrome.runtime.getURL('logs.html');
    chrome.tabs.create({ url: logsUrl });
  });

  saveBridgeSettingsBtn?.addEventListener('click', () => {
    saveBridgeSettings({ showToast: true, runHealthCheck: true });
  });

  saveAccessApiSettingsBtn?.addEventListener('click', () => {
    saveAccessApiSettings({ showToast: true });
  });

  checkWorkerHealthBtn?.addEventListener('click', () => checkWorkerHealth({ showToast: true }));
  saveWorkerSettingsBtn?.addEventListener('click', () => saveWorkerSettings({ showToast: true }));

  modeLocalBtn?.addEventListener('click', () => applyMode('local', true));
  modeCloudBtn?.addEventListener('click', () => applyMode('cloud', true));
  checkAccessApiBtn?.addEventListener('click', () => checkAccessApiHealth({ showToast: true }));

  bridgeQuickSetupBtn?.addEventListener('click', async () => {
    if (lookupTableInput && !lookupTableInput.value.trim()) {
      lookupTableInput.value = defaultLookupTable;
    }

    if (lookupIdColumnInput && !lookupIdColumnInput.value.trim()) {
      lookupIdColumnInput.value = 'الهوية';
    }

    if (bridgePortInput && !bridgePortInput.value.trim()) {
      bridgePortInput.value = String(defaultBridgePort);
    }

    if (bridgeWorkspaceInput && !bridgeWorkspaceInput.value.trim()) {
      bridgeWorkspaceInput.value = defaultBridgeWorkspaceRoot;
    }

    if (bridgeTokenInput && !bridgeTokenInput.value.trim()) {
      bridgeTokenInput.value = generateBridgeToken();
    }

    const saved = await saveBridgeSettings({ showToast: false, runHealthCheck: false });
    if (!saved) {
      return;
    }

    const copied = await copyBridgeStartCommand();
    if (!copied) {
      return;
    }

    bridgeWorkflowState.quickSetupDone = true;
    bridgeWorkflowState.commandCopied = true;
    updateBridgeWorkflowSteps();
    showStatus('تم تجهيز الإعدادات ونسخ أمر التشغيل. الصقه في PowerShell ثم اضغط فحص الاتصال', 'success');
    setBridgeHealthState('offline', 'شغّل الأمر المنسوخ في PowerShell. بعد ظهور Access bridge running اضغط فحص الاتصال.');
  });

  checkBridgeBtn?.addEventListener('click', () => {
    refreshBridgeHealth({ showToast: true });
  });

  openBridgeSetupBtn?.addEventListener('click', () => {
    switchPopupPage('bridge');
  });

  toggleBridgeCommandPanelBtn?.addEventListener('click', () => {
    const shouldShow = !bridgeCommandPanel?.classList.contains('visible');
    setBridgeCommandPanelVisible(shouldShow);
  });

  copyBridgeCommandFromPanelBtn?.addEventListener('click', async () => {
    await copyBridgeStartCommand();
  });

  copyBridgeCommandBtn?.addEventListener('click', async () => {
    const saved = await saveBridgeSettings({ showToast: false, runHealthCheck: false });
    if (!saved) {
      return;
    }

    const copied = await copyBridgeStartCommand();
    if (copied) {
      bridgeWorkflowState.commandCopied = true;
      if (!bridgeWorkflowState.quickSetupDone) {
        bridgeWorkflowState.quickSetupDone = true;
      }
      updateBridgeWorkflowSteps();
    }
  });

  lookupUserBtn?.addEventListener('click', () => {
    const idValue = lookupIdInput?.value?.trim() || '';
    const tableName = lookupTableInput?.value?.trim() || '';
    const idColumn = lookupIdColumnInput?.value?.trim() || '';

    if (!idValue || !tableName || !idColumn) {
      resetLookupResult();
      setLookupActivity('error', 'البيانات المطلوبة غير مكتملة', 'تأكد من تعبئة: رقم الهوية، اسم الجدول، واسم عمود الهوية');
      showStatus('أدخل رقم الهوية واسم الجدول واسم عمود الهوية قبل البحث', 'error');
      return;
    }

    lookupUserBtn.disabled = true;
    if (lookupBtnText) {
      lookupBtnText.textContent = 'جاري الفحص...';
    }
    setLookupActivity('scanning', `جاري فحص الهوية ${idValue}`, `الجدول: ${tableName} | العمود: ${idColumn}`);

    // Check mode and validate required fields
    chrome.storage.sync.get(['flyApiSettings'], (result) => {
      const settings = result.flyApiSettings || {};
      const mode = String(settings.mode || 'local');
      const isCloud = mode === 'cloud';

      if (isCloud) {
        // Remote mode: validate access API URL for user lookups
        const accessApiUrl = String(settings.accessApiUrl || '').trim();

        if (!accessApiUrl) {
          lookupUserBtn.disabled = false;
          if (lookupBtnText) {
            lookupBtnText.textContent = 'جلب المستخدم';
          }
          resetLookupResult();
          setLookupActivity('error', 'رابط واجهة البحث عن المستخدمين غير موجود', 'أدخل رابط Access API في تبويب الإعدادات');
          showStatus('أدخل رابط واجهة البحث عن المستخدمين في الإعدادات أولا', 'error');
          return;
        }

        const accessApiKey = String(settings.accessApiKey || '').trim();

        // Send cloud lookup request (independent from Worker/JSON files)
        chrome.runtime.sendMessage({
          action: 'lookupUserById',
          idValue,
          tableName,
          idColumn,
          mode: 'cloud',
          accessApiUrl,
          accessApiKey
        }, (response) => {
          lookupUserBtn.disabled = false;
          if (lookupBtnText) {
            lookupBtnText.textContent = 'جلب المستخدم';
          }

          if (chrome.runtime.lastError) {
            const friendlyRuntimeError = formatLookupError(chrome.runtime.lastError.message || 'Unknown runtime error');
            resetLookupResult();
            setLookupActivity('error', 'تعذر الاتصال بـ Access API', friendlyRuntimeError.details);
            showStatus(friendlyRuntimeError.message, 'error');
            return;
          }

          if (response?.success) {
            const user = response.user || {};
            lastLookupUser = user;
            lookupOutput.textContent = JSON.stringify(user, null, 2);
            lookupOutputBox.style.display = 'block';
            renderLookupResult(user, {
              tableName,
              idValue,
              idColumn,
              sources: response.sources || { primary: true, extra: false },
              diagnostics: response.diagnostics || null
            });
            setLookupActivity('found', 'تم العثور على نتيجة', 'تم استرجاع بيانات المستخدم بنجاح. راجع البطاقة ثم اضغط حقن في الصفحة أو فعّل التعبئة التلقائية.');
            if (autoFillAfterLookupCheckbox?.checked !== false) {
              autofillActiveTab(user, { initiatedByUser: false });
            } else {
              showStatus('تم جلب بيانات المستخدم. اضغط حقن البيانات في الصفحة عند الاستعداد', 'success');
            }
          } else {
            const lookupError = String(response?.error || 'Unknown lookup error').trim();
            const friendlyLookupError = formatLookupError(lookupError);
            resetLookupResult();
            if (friendlyLookupError.state === 'not-found') {
              setLookupActivity('not-found', 'لم يتم العثور على نتيجة', friendlyLookupError.details);
            } else {
              setLookupActivity('error', 'فشل البحث', friendlyLookupError.details);
            }
            showStatus(friendlyLookupError.message, friendlyLookupError.state === 'not-found' ? 'info' : 'error');
          }
        });
      } else {
        // Local mode: validate bridge token and port
        const token = bridgeTokenInput?.value?.trim() || '';
        const port = parseInt(bridgePortInput?.value?.trim() || '8765', 10);

        if (!token) {
          lookupUserBtn.disabled = false;
          if (lookupBtnText) {
            lookupBtnText.textContent = 'جلب المستخدم';
          }
          resetLookupResult();
          setLookupActivity('error', 'رمز الجسر غير موجود', 'أدخل Bridge Token في الحقل المخصص أو احفظ إعدادات الجسر');
          showStatus('رمز الجسر مطلوب. انسخه من نافذة PowerShell ثم احفظ الإعدادات', 'error');
          return;
        }

        if (!Number.isInteger(port) || port < 1 || port > 65535) {
          lookupUserBtn.disabled = false;
          if (lookupBtnText) {
            lookupBtnText.textContent = 'جلب المستخدم';
          }
          resetLookupResult();
          setLookupActivity('error', 'منفذ الجسر غير صالح', 'تأكد أن المنفذ رقم بين 1 و 65535');
          showStatus('منفذ الجسر غير صالح', 'error');
          return;
        }

        // Send local lookup request
        chrome.runtime.sendMessage({
          action: 'lookupUserById',
          idValue,
          tableName,
          idColumn,
          host: '127.0.0.1',
          port,
          token
        }, (response) => {
          lookupUserBtn.disabled = false;
          if (lookupBtnText) {
            lookupBtnText.textContent = 'جلب المستخدم';
          }

          if (chrome.runtime.lastError) {
            const friendlyRuntimeError = formatLookupError(chrome.runtime.lastError.message || 'Unknown runtime error');
            resetLookupResult();
            setLookupActivity('error', 'تعذر الاتصال بالجسر المحلي', friendlyRuntimeError.details);
            showStatus(friendlyRuntimeError.message, 'error');
            return;
          }

          if (response?.success) {
            const user = response.user || {};
            lastLookupUser = user;
            lookupOutput.textContent = JSON.stringify(user, null, 2);
            lookupOutputBox.style.display = 'block';
            renderLookupResult(user, {
              tableName,
              idValue,
              idColumn,
              sources: response.sources || { primary: true, extra: false },
              diagnostics: response.diagnostics || null
            });
            setLookupActivity('found', 'تم العثور على نتيجة', 'تم استرجاع بيانات المستخدم بنجاح. راجع البطاقة ثم اضغط حقن في الصفحة أو فعّل التعبئة التلقائية.');
            if (autoFillAfterLookupCheckbox?.checked !== false) {
              autofillActiveTab(user, { initiatedByUser: false });
            } else {
              showStatus('تم جلب بيانات المستخدم. اضغط حقن البيانات في الصفحة عند الاستعداد', 'success');
            }
          } else {
            const lookupError = String(response?.error || 'Unknown lookup error').trim();
            const friendlyLookupError = formatLookupError(lookupError);
            resetLookupResult();
            if (friendlyLookupError.state === 'not-found') {
              setLookupActivity('not-found', 'لم يتم العثور على نتيجة', friendlyLookupError.details);
            } else {
              setLookupActivity('error', 'فشل البحث', friendlyLookupError.details);
            }
            showStatus(friendlyLookupError.message, friendlyLookupError.state === 'not-found' ? 'info' : 'error');
          }
        });
      }
    });
  });

  function autofillActiveTab(user, options = {}) {
    const initiatedByUser = options.initiatedByUser === true;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      const activeTabId = tabs?.[0]?.id;
      if (!activeTabId) {
        setLookupActivity('found', 'تم العثور على نتيجة (لا يوجد تبويب نشط)', 'افتح صفحة النموذج المطلوبة ثم اضغط زر حقن البيانات في الصفحة.');
        showStatus('تم العثور على البيانات، لكن لا يوجد تبويب نشط لاستقبالها', 'info');
        return;
      }

      chrome.tabs.sendMessage(activeTabId, {
        action: 'autofillUserData',
        user
      }, (fillResponse) => {
        if (chrome.runtime.lastError) {
          const details = initiatedByUser
            ? 'الصفحة الحالية لا تقبل الحقن من الإضافة أو لا تحتوي سكربت المحتوى المطلوب.'
            : 'تم العثور على السجل، لكن الصفحة الحالية ليست صفحة نموذج مدعومة للتعبئة التلقائية.';
          setLookupActivity('found', 'تم العثور على نتيجة (الحقن غير متاح هنا)', details);
          showStatus('افتح صفحة النموذج الصحيحة ثم اضغط حقن البيانات في الصفحة', 'info');
          return;
        }

        if (fillResponse?.success) {
          const successMessage = initiatedByUser
            ? `تم حقن البيانات وتعبئة ${fillResponse.updatedCount} حقل في الصفحة`
            : `تم العثور على نتيجة وتعبئة ${fillResponse.updatedCount} حقل تلقائيا`;
          setLookupActivity('found', successMessage, 'تمت تعبئة الحقول المطابقة في الصفحة النشطة بنجاح.');
          showStatus(successMessage, 'success');
        } else {
          const friendlyFillError = formatInjectionError(fillResponse?.error || 'No matching fields were found in this page');
          setLookupActivity('error', 'تم الجلب لكن تعذر الحقن في الصفحة', friendlyFillError.details);
          showStatus(friendlyFillError.message, 'error');
        }
      });
    });
  }

  function resetLookupResult() {
    lastLookupUser = null;
    if (lookupOutputBox) {
      lookupOutputBox.style.display = 'none';
    }
    if (lookupOutput) {
      lookupOutput.textContent = '';
    }
    if (lookupUserName) {
      lookupUserName.textContent = 'لا توجد نتيجة بعد';
    }
    if (lookupUserMeta) {
      lookupUserMeta.textContent = 'سيظهر هنا اسم المستخدم والهوية بعد الجلب.';
    }
    if (lookupUserStatus) {
      lookupUserStatus.textContent = 'جاهز';
    }
    if (lookupDataGrid) {
      lookupDataGrid.innerHTML = '';
    }
    if (lookupActionsNote) {
      lookupActionsNote.textContent = 'بعد العثور على السجل يمكنك حقنه في الصفحة الحالية من الزر أعلاه.';
    }
    if (injectUserBtn) {
      injectUserBtn.disabled = true;
    }
  }

  function renderLookupResult(user, context = {}) {
    const fullName = [user['الاسم'], user['الاب'], user['الجد'], user['العائلة']]
      .map((value) => String(value || '').trim())
      .filter(Boolean)
      .join(' ');
    const identityValue = String(user['الهوية'] || user['الهوية رقم'] || context.idValue || '').trim();
    const sources = context.sources || { primary: true, extra: false };
    const diagnostics = context.diagnostics || {};
    
    // Build data source indicator
    let dbSourceText = '';
    if (sources.primary && sources.extra) {
      dbSourceText = '✓ قاعدة البيانات الأساسية + قاعدة البيانات الإضافية';
    } else if (sources.extra) {
      dbSourceText = '✓ قاعدة البيانات الإضافية فقط';
    } else if (sources.primary) {
      dbSourceText = '✓ قاعدة البيانات الأساسية فقط';
    }

    const priorityFields = [
      ['رقم الهوية', identityValue],
      ['الاسم الأول', user['الاسم']],
      ['اسم الأب', user['الاب']],
      ['اسم الجد', user['الجد']],
      ['اسم العائلة', user['العائلة']],
      ['اسم الأم', user['اسم الام']],
      ['تاريخ الميلاد', user['تاريخ الميلاد']],
      ['الجنس', user['الجنس']],
      ['الجدول', context.tableName],
      ['عمود الهوية', context.idColumn]
    ].filter(([, value]) => String(value ?? '').trim());

    if (lookupUserName) {
      lookupUserName.textContent = fullName || 'تم العثور على السجل';
    }
    if (lookupUserMeta) {
      const metaParts = [];
      if (identityValue) {
        metaParts.push(`رقم الهوية: ${identityValue}`);
      }
      if (dbSourceText) {
        metaParts.push(dbSourceText);
      }
      lookupUserMeta.textContent = metaParts.join(' | ') || 'تم العثور على سجل مستخدم من قاعدة البيانات';
    }
    if (lookupUserStatus) {
      lookupUserStatus.textContent = 'جاهز للحقن';
    }
    if (lookupDataGrid) {
      lookupDataGrid.innerHTML = '';
      priorityFields.forEach(([label, value]) => {
        const item = document.createElement('div');
        item.className = 'lookup-data-item';

        const labelDiv = document.createElement('div');
        labelDiv.className = 'lookup-data-label';
        labelDiv.textContent = label;

        const valueDiv = document.createElement('div');
        valueDiv.className = 'lookup-data-value';
        valueDiv.textContent = String(value).trim();

        item.appendChild(labelDiv);
        item.appendChild(valueDiv);
        lookupDataGrid.appendChild(item);
      });

      // Add database sources section
      if (dbSourceText || (sources.primary || sources.extra)) {
        const sourcesItem = document.createElement('div');
        sourcesItem.className = 'lookup-data-item lookup-sources-item';
        
        const sourceLabel = document.createElement('div');
        sourceLabel.className = 'lookup-data-label';
        sourceLabel.textContent = 'مصادر البيانات';
        
        const sourceValue = document.createElement('div');
        sourceValue.className = 'lookup-data-value lookup-sources-value';
        
        if (sources.primary) {
          const badge = document.createElement('span');
          badge.className = 'db-source-badge primary-db';
          badge.textContent = 'أساسي';
          sourceValue.appendChild(badge);
        }
        if (sources.extra) {
          const badge = document.createElement('span');
          badge.className = 'db-source-badge extra-db';
          badge.textContent = 'إضافي';
          sourceValue.appendChild(badge);
        }
        
        sourcesItem.appendChild(sourceLabel);
        sourcesItem.appendChild(sourceValue);
        lookupDataGrid.appendChild(sourcesItem);
      }

      if (diagnostics && (diagnostics.primary || diagnostics.extra)) {
        const debugItem = document.createElement('div');
        debugItem.className = 'lookup-data-item lookup-debug-item';

        const debugLabel = document.createElement('div');
        debugLabel.className = 'lookup-data-label';
        debugLabel.textContent = 'مقارنة الاستعلامات';

        const debugValue = document.createElement('div');
        debugValue.className = 'lookup-data-value lookup-debug-value';
        debugValue.style.whiteSpace = 'pre-line';

        const lines = [];
        if (diagnostics.primary) {
          lines.push(`أساسي: ${diagnostics.primary.rowFound ? 'وجد' : 'لم يُجد'} | جدول: ${diagnostics.primary.tableName} | عمود: ${diagnostics.primary.idColumn}`);
          if (diagnostics.primary.error) {
            lines.push(`  خطأ أساسي: ${diagnostics.primary.error}`);
          }
        }
        if (diagnostics.extra) {
          lines.push(`إضافي: ${diagnostics.extra.rowFound ? 'وجد' : 'لم يُجد'} | جدول: ${diagnostics.extra.tableName} | عمود: ${diagnostics.extra.idColumn}`);
          if (diagnostics.extra.error) {
            lines.push(`  خطأ إضافي: ${diagnostics.extra.error}`);
          }
        }

        debugValue.textContent = lines.join('\n');
        debugItem.appendChild(debugLabel);
        debugItem.appendChild(debugValue);
        lookupDataGrid.appendChild(debugItem);
      }
    }

    if (lookupActionsNote) {
      if (sources.primary && !sources.extra) {
        if (diagnostics && diagnostics.extra) {
          if (diagnostics.extra.error) {
            lookupActionsNote.textContent = `قاعدة البيانات الإضافية أرجعت خطأ: ${diagnostics.extra.error}`;
          } else if (!diagnostics.extra.rowFound) {
            lookupActionsNote.textContent = `قاعدة البيانات الإضافية لم ترجع بيانات لهذا السجل. جدول إضافي: ${diagnostics.extra.tableName}، عمود: ${diagnostics.extra.idColumn}.`;
          } else {
            lookupActionsNote.textContent = 'قاعدة البيانات الإضافية لم ترجع بيانات لهذا السجل.';
          }
        } else {
          lookupActionsNote.textContent = 'لم يتم استلام تفاصيل التصحيح من الخادم. تأكد من أن Access API يعيد حقل debug أو أن الخلفية ترسل التفاصيل.';
        }
      } else if (!sources.primary && sources.extra) {
        if (diagnostics && diagnostics.primary && diagnostics.primary.error) {
          lookupActionsNote.textContent = `تم جلب البيانات من القاعدة الإضافية فقط. حدث خطأ في القاعدة الأساسية: ${diagnostics.primary.error}`;
        } else {
          lookupActionsNote.textContent = 'تم جلب البيانات من القاعدة الإضافية فقط. تأكد من أن السجل موجود في القاعدة الأساسية إذا كنت تتوقع دمجاً كاملاً.';
        }
      } else {
        lookupActionsNote.textContent = 'راجع البيانات الظاهرة ثم اضغط حقن البيانات في الصفحة لملء النموذج الحالي.';
      }
    }
    if (lookupOutputBox) {
      lookupOutputBox.style.display = 'block';
    }
    if (injectUserBtn) {
      injectUserBtn.disabled = false;
    }
  }

  function formatLookupError(rawError) {
    const errorText = String(rawError || '').trim();
    const normalized = errorText.toLowerCase();

    if (normalized.includes('user not found') || normalized.includes('لم يتم العثور')) {
      return {
        state: 'not-found',
        message: 'لم يتم العثور على مستخدم بهذه الهوية',
        details: 'تحقق من رقم الهوية أو غيّر الجدول إذا كنت تبحث في مصدر بيانات مختلف.'
      };
    }

    if (normalized.includes('unauthorized')) {
      return {
        state: 'error',
        message: 'رمز الجسر غير صحيح',
        details: 'انسخ Bridge Token من نافذة PowerShell كما هو، ثم اضغط حفظ إعدادات الجسر.'
      };
    }

    if (normalized.includes('timed out') || normalized.includes('abort')) {
      return {
        state: 'error',
        message: 'انتهت مهلة الاتصال بالجسر المحلي',
        details: 'تأكد أن Start-AccessBridge.ps1 يعمل وأن المنفذ في الإضافة يطابق المنفذ الظاهر في PowerShell.'
      };
    }

    if (normalized.includes('failed to fetch') || normalized.includes('networkerror') || normalized.includes('fetch failed')) {
      return {
        state: 'error',
        message: 'تعذر الوصول إلى الجسر المحلي',
        details: 'شغّل الجسر المحلي أولا وتأكد أن الإضافة تستخدم 127.0.0.1 والمنفذ الصحيح.'
      };
    }

    if (normalized.includes('table') && normalized.includes('not found')) {
      return {
        state: 'error',
        message: 'اسم الجدول غير موجود في قاعدة البيانات',
        details: errorText
      };
    }

    if (normalized.includes('column') && normalized.includes('resolve')) {
      return {
        state: 'error',
        message: 'تعذر تحديد عمود الهوية',
        details: errorText
      };
    }

    return {
      state: 'error',
      message: 'تعذر جلب بيانات المستخدم',
      details: errorText || 'حدث خطأ غير متوقع أثناء البحث.'
    };
  }

  function formatInjectionError(rawError) {
    const errorText = String(rawError || '').trim();
    const normalized = errorText.toLowerCase();

    if (normalized.includes('no matching editable fields')) {
      return {
        message: 'تم العثور على المستخدم لكن الصفحة الحالية لا تحتوي الحقول المتوقعة',
        details: 'افتح صفحة النموذج المدعومة ثم حاول الحقن مرة أخرى.'
      };
    }

    return {
      message: 'تم العثور على المستخدم لكن تعذر حقن البيانات في الصفحة',
      details: errorText || 'الصفحة الحالية لا تدعم الحقن من الإضافة.'
    };
  }

  function setLookupActivity(state, message, details = '') {
    if (lookupActivityText) {
      const spinnerHtml = '<span class="lookup-spinner" id="lookupActivitySpinner"></span>';
      lookupActivityText.innerHTML = `${spinnerHtml}${message}`;
    }

    const liveSpinner = document.getElementById('lookupActivitySpinner');
    if (liveSpinner) {
      liveSpinner.style.display = state === 'scanning' ? 'inline-block' : 'none';
    }

    if (lookupResultPill) {
      lookupResultPill.classList.remove('scanning', 'found', 'not-found', 'error');
      if (state === 'scanning') {
        lookupResultPill.classList.add('scanning');
        lookupResultPill.textContent = 'جارٍ';
      } else if (state === 'found') {
        lookupResultPill.classList.add('found');
        lookupResultPill.textContent = 'تم';
      } else if (state === 'not-found') {
        lookupResultPill.classList.add('not-found');
        lookupResultPill.textContent = 'لا يوجد';
      } else if (state === 'error') {
        lookupResultPill.classList.add('error');
        lookupResultPill.textContent = 'خطأ';
      } else {
        lookupResultPill.textContent = 'جاهز';
      }
    }

    if (lookupActivityDetails) {
      lookupActivityDetails.textContent = details || '';
      lookupActivityDetails.classList.toggle('error', state === 'error');
    }
  }

  function setupKeyboardNavigation() {
    if (editArabicText) {
      editArabicText.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          editEnglishText?.focus();
          editEnglishText?.select();
        }
      });
    }

    if (editEnglishText) {
      editEnglishText.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          saveCustomBtn?.click();
        }
      });
    }
  }

  function initializePageNavigation() {
    const savedPage = getStoredPopupPage() || 'lookup';
    switchPopupPage(savedPage);
    attachPageHotkeys();

    pageTabs.forEach((tabButton) => {
      tabButton.addEventListener('click', () => {
        const pageName = tabButton.getAttribute('data-page-target');
        switchPopupPage(pageName);
      });
    });
  }

  function attachPageHotkeys() {
    document.addEventListener('keydown', (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      const pageByHotkey = {
        Digit1: 'lookup',
        Numpad1: 'lookup',
        Digit2: 'bridge',
        Numpad2: 'bridge',
        Digit3: 'translate',
        Numpad3: 'translate',
        Digit4: 'custom',
        Numpad4: 'custom',
        Digit5: 'json',
        Numpad5: 'json',
        Digit6: 'settings',
        Numpad6: 'settings'
      };

      const targetPage = pageByHotkey[event.code];
      if (!targetPage) {
        return;
      }

      event.preventDefault();
      switchPopupPage(targetPage);
    });
  }

  function switchPopupPage(pageName) {
    const fallbackPage = 'lookup';
    const targetPage = pageScreens.some((screen) => screen.getAttribute('data-page') === pageName)
      ? pageName
      : fallbackPage;

    pageTabs.forEach((tabButton) => {
      tabButton.classList.toggle('active', tabButton.getAttribute('data-page-target') === targetPage);
    });

    pageScreens.forEach((screen) => {
      screen.classList.toggle('active', screen.getAttribute('data-page') === targetPage);
    });

    setStoredPopupPage(targetPage);

    if (targetPage === 'json') {
      renderCloudStorageStatus();
      loadSharedTranslationFiles();
    }
  }

  function getStoredPopupPage() {
    try {
      return localStorage.getItem('popupActivePage');
    } catch (error) {
      console.warn('[Popup] Could not read popupActivePage from localStorage:', error?.message || error);
      return null;
    }
  }

  function setStoredPopupPage(pageName) {
    try {
      localStorage.setItem('popupActivePage', pageName);
    } catch (error) {
      console.warn('[Popup] Could not write popupActivePage to localStorage:', error?.message || error);
    }
  }

  function wireQuickNames() {
    quickNamesList?.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const name = chip.getAttribute('data-name') || chip.textContent || '';
        arabicInput.value = name.trim();
        arabicInput.focus();
        performTranslation(arabicInput.value.trim());
      });
    });
  }

  function performTranslation(text, silent = false) {
    if (!text) {
      return;
    }

    const spinner = translateBtn?.querySelector('.spinner');
    const btnText = document.getElementById('btnText');
    if (!spinner || !btnText || !translateBtn) {
      return;
    }
    spinner.style.display = 'inline-block';
    btnText.textContent = 'جاري الترجمة...';
    translateBtn.disabled = true;

    chrome.runtime.sendMessage({
      action: 'translate',
      text,
      targetLanguage: 'en'
    }, (response) => {
      spinner.style.display = 'none';
      btnText.textContent = 'ترجمة';
      translateBtn.disabled = false;

      if (chrome.runtime.lastError) {
        if (!silent) {
          showStatus(`فشلت الترجمة: ${chrome.runtime.lastError.message}`, 'error');
        }
        return;
      }

      if (response?.success && response.translatedText) {
        if (!popupDisposed && translatedOutput) {
          translatedOutput.textContent = response.translatedText;
        }
        if (!popupDisposed && outputBox) {
          outputBox.style.display = 'block';
        }
        if (!silent) {
          showStatus('تمت الترجمة بنجاح', 'success');
        }
      } else if (!silent) {
        showStatus(response?.error || 'تعذر إتمام الترجمة', 'error');
      }
    });
  }

  function showStatus(message, type) {
    if (popupDisposed || !statusMessage) {
      return;
    }

    if (!showNotificationsEnabled && type !== 'error') {
      return;
    }

    statusMessage.textContent = message;
    statusMessage.classList.remove('success', 'error', 'info');
    statusMessage.classList.add(type);
    statusMessage.style.display = 'block';

    if (type === 'success' || type === 'info') {
      setTimeout(() => {
        if (!popupDisposed && statusMessage) {
          statusMessage.style.display = 'none';
        }
      }, 2200);
    }
  }

  function loadSettings() {
    chrome.storage.sync.get(['autoTranslateEnabled', 'showNotificationsEnabled', 'enableEnterNavigation', 'userProfile'], (result) => {
      if (autoTranslateCheckbox) {
        autoTranslateCheckbox.checked = result.autoTranslateEnabled !== false;
      }
      if (showNotificationsCheckbox) {
        showNotificationsCheckbox.checked = result.showNotificationsEnabled !== false;
      }
      if (enableEnterNavigationCheckbox) {
        enableEnterNavigationCheckbox.checked = result.enableEnterNavigation !== false;
      }
      if (profileNameInput) {
        profileNameInput.value = String(result.userProfile?.displayName || '');
      }
      if (profileEmailLabel) {
        profileEmailLabel.textContent = result.userProfile?.email
          ? `البريد: ${result.userProfile.email}`
          : 'لم يتم العثور على بريد الحساب بعد';
      }
      if (profileOwnerKeyLabel) {
        currentOwnerKey = String(result.userProfile?.ownerKey || '');
        profileOwnerKeyLabel.textContent = currentOwnerKey
          ? `معرف المستخدم: ${currentOwnerKey}`
          : 'جارٍ التعيين...';
      }
      showNotificationsEnabled = result.showNotificationsEnabled !== false;

      if (!result.userProfile?.email) {
        fetchBrowserProfileEmail();
      }
      if (!currentOwnerKey) {
        ensureOwnerKey(result.userProfile || {});
      }
      renderCloudStorageStatus();
      loadLinkedSuperfileKey();
    });
  }

  function getActiveCloudOwnerKey() {
    return selectedSharedOwnerKey || currentOwnerKey;
  }

  function shouldUseCloudStorage() {
    return Boolean(isRemoteJsonStorageEnabled() && currentOwnerKey);
  }

  function setLinkedSuperOwnerKey(ownerKey) {
    linkedSuperOwnerKey = String(ownerKey || '').trim();
    chrome.storage.sync.set({ linkedSuperOwnerKey }, () => {
      renderSuperfileStatus();
    });
  }

  function getSuperfileLink(ownerKey) {
    const workerUrl = getCloudflareWorkerUrlValue();
    if (!workerUrl || !ownerKey) {
      return '';
    }
    try {
      const url = new URL(workerUrl);
      url.searchParams.set('ownerKey', ownerKey);
      return url.toString();
    } catch (error) {
      console.error('Invalid worker URL for Superfile link', error);
      return '';
    }
  }

  function renderSuperfileStatus() {
    if (linkedSuperfileLabel) {
      linkedSuperfileLabel.textContent = linkedSuperOwnerKey
        ? `Superfile مرتبط: ${linkedSuperOwnerKey}`
        : 'لم يتم ربط Superfile';
    }
    if (superfileLinkField) {
      superfileLinkField.value = linkedSuperOwnerKey
        ? getSuperfileLink(linkedSuperOwnerKey)
        : '';
    }
    if (syncSuperfileBtn) {
      syncSuperfileBtn.disabled = !linkedSuperOwnerKey || !currentOwnerKey;
    }
  }

  function loadLinkedSuperfileKey() {
    chrome.storage.sync.get(['linkedSuperOwnerKey'], (result) => {
      linkedSuperOwnerKey = String(result.linkedSuperOwnerKey || '').trim();
      if (superfileOwnerKeyInput) {
        superfileOwnerKeyInput.value = linkedSuperOwnerKey;
      }
      renderSuperfileStatus();
    });
  }

  function linkToSuperfile() {
    const ownerKey = String(superfileOwnerKeyInput?.value || 'superfile').trim() || 'superfile';
    if (!ownerKey) {
      showStatus('يرجى إدخال ownerKey لربط Superfile', 'error');
      return;
    }
    setLinkedSuperOwnerKey(ownerKey);
    loadSuperfileAndImport(ownerKey, true);
  }

  function loadSuperfileAndImport(ownerKey, showSuccess = false) {
    if (!isRemoteJsonStorageEnabled()) {
      showStatus('يجب تمكين خادم JSON البعيد لتحميل Superfile', 'error');
      return;
    }

    loadRemoteSharedFile(ownerKey)
      .then((file) => {
        if (!file) {
          showStatus('لم يتم العثور على Superfile بهذا المعرف', 'error');
          return;
        }

        const translations = translationContentToObject(file.content);
        if (!Object.keys(translations).length) {
          showStatus('Superfile لا يحتوي على ترجمات صالحة', 'error');
          return;
        }

        chrome.runtime.sendMessage({
          action: 'importCustomTranslations',
          useCloudStorage: shouldUseCloudStorage(),
          ownerKey: currentOwnerKey,
          translations
        }, (response) => {
          if (chrome.runtime.lastError) {
            showStatus(chrome.runtime.lastError.message, 'error');
            return;
          }

          if (response?.success) {
            if (showSuccess) {
              showStatus('تم ربط Superfile واستيراد الترجمات بنجاح', 'success');
            }
            loadCustomTranslations();
            if (shouldUseCloudStorage()) {
              syncMyCloudFileNow();
            }
          } else {
            showStatus(response?.error || 'فشل استيراد Superfile', 'error');
          }
        });
      })
      .catch((error) => {
        showStatus(error.message || 'فشل تحميل Superfile', 'error');
      });
  }

  function createSuperfile() {
    if (!adminApiKeyInput?.value?.trim()) {
      showStatus('أدخل مفتاح المسؤول أولاً لإنشاء Superfile', 'error');
      return;
    }
    if (!isRemoteJsonStorageEnabled()) {
      showStatus('يجب تمكين خادم JSON البعيد لإنشاء Superfile', 'error');
      return;
    }

    const superOwnerKey = String(superfileOwnerKeyInput?.value || 'superfile').trim() || 'superfile';
    const payload = {
      action: 'mergeSharedTranslations',
      superOwnerKey,
      displayName: 'Superfile',
      fileName: 'superfile.json',
      sourceOwnerKeys: [],
      adminApiKey: adminApiKeyInput.value.trim(),
      accessApiUrl: getCloudflareWorkerUrlValue(),
      accessApiKey: getCloudflareWorkerKeyValue()
    };

    chrome.runtime.sendMessage(payload, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success) {
        showStatus('تم إنشاء/تحديث Superfile بنجاح', 'success');
        loadSharedTranslationFiles();
        setLinkedSuperOwnerKey(superOwnerKey);
      } else {
        showStatus(response?.error || 'فشل إنشاء Superfile', 'error');
      }
    });
  }

  function renderCloudStorageStatus() {
    if (jsonOwnerKeyLabel) {
      jsonOwnerKeyLabel.textContent = currentOwnerKey || 'لم يتم تعيينه بعد';
    }
    if (jsonOwnerDisplayNameLabel) {
      jsonOwnerDisplayNameLabel.textContent = deviceUsernameInput?.value?.trim() || profileNameInput?.value?.trim() || '-';
    }
    if (jsonOwnerEmailLabel) {
      const email = profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : '';
      jsonOwnerEmailLabel.textContent = email || '-';
    }
    if (loadMyCloudFileBtn) {
      loadMyCloudFileBtn.disabled = !currentOwnerKey;
    }
    if (saveMyCloudFileBtn) {
      saveMyCloudFileBtn.disabled = !currentOwnerKey;
    }
    if (deleteMyCloudFileBtn) {
      deleteMyCloudFileBtn.disabled = !currentOwnerKey;
    }
    if (syncMyCloudFileBtn) {
      syncMyCloudFileBtn.disabled = !currentOwnerKey;
    }
    if (saveSelectedCloudFileBtn) {
      saveSelectedCloudFileBtn.disabled = !selectedSharedOwnerKey;
    }
    if (mergeSelectedCloudFileBtn) {
      mergeSelectedCloudFileBtn.disabled = !selectedSharedOwnerKey;
    }
  }

  function updateSelectedCloudFileDisplay(file, ownerKey) {
    selectedSharedOwnerKey = ownerKey || '';
    selectedCloudFileMeta = file || null;

    if (jsonSelectedFileDetails) {
      jsonSelectedFileDetails.textContent = ownerKey
        ? `الملف المحدد: ${ownerKey}`
        : 'لم يتم تحديد ملف بعد';
    }
    if (jsonSelectedFilePreview) {
      jsonSelectedFilePreview.value = file ? translationContentToPreviewString(file.content) : '';
    }
    if (saveSelectedCloudFileBtn) {
      saveSelectedCloudFileBtn.disabled = !selectedSharedOwnerKey;
    }
  }

  function setCurrentCloudFileMetadata(file) {
    if (jsonFileUpdatedLabel) {
      jsonFileUpdatedLabel.textContent = file?.updated_at || file?.updatedAt || '---';
    }
    if (jsonFileEntriesLabel) {
      const asObj = translationContentToObject(file?.content);
      jsonFileEntriesLabel.textContent = String(Object.keys(asObj).length);
    }
  }

  function loadMyCloudFile() {
    if (!currentOwnerKey) {
      showStatus('لا يوجد معرف مستخدم محدد للتحميل', 'error');
      return;
    }
    loadSharedTranslationFile(currentOwnerKey);
  }

  function syncMyCloudFileNow() {
    if (!currentOwnerKey) {
      showStatus('لا يوجد معرف مستخدم محدد للمزامنة', 'error');
      return;
    }

    const username = deviceUsernameInput?.value?.trim() || '';
    if (isRemoteJsonStorageEnabled() && currentOwnerKey.startsWith('device:') && !username) {
      showStatus('اربط الجهاز أولاً: أدخل اسم المستخدم واضغط ربط الجهاز', 'error');
      return;
    }

    const content = Object.fromEntries(allCustomEntries);
    const profile = {
      username,
      displayName: username || profileNameInput?.value?.trim() || '',
      email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
    };

    if (isRemoteJsonStorageEnabled()) {
      saveRemoteSharedFile(currentOwnerKey, profile, content)
        .then(() => {
          lastCloudSyncAt = Date.now();
          setCurrentCloudFileMetadata({ ownerKey: currentOwnerKey, updatedAt: new Date().toISOString(), content });
          loadSharedTranslationFiles();
          renderCloudStorageStatus();
          showStatus('تم حفظ ملفك على الخادم بنجاح', 'success');
        })
        .catch((error) => {
          showStatus(error.message || 'فشل حفظ الملف على الخادم', 'error');
        });
      return;
    }

    saveLocalSharedFile(currentOwnerKey, profile, content)
      .then((file) => {
        lastCloudSyncAt = Date.now();
        setCurrentCloudFileMetadata(file);
        loadSharedTranslationFiles();
        renderCloudStorageStatus();
        showStatus('تم حفظ ملفك المحلي بنجاح', 'success');
      })
      .catch((error) => {
        showStatus(error.message || 'فشل حفظ الملف المحلي', 'error');
      });
  }

  function saveSelectedCloudFile() {
    if (!selectedSharedOwnerKey) {
      showStatus('لا يوجد ملف محدد للحفظ', 'error');
      return;
    }

    const content = getTranslationObjectForCloudSave();
    if (!content) {
      return;
    }

    const profile = {
      displayName: profileNameInput?.value?.trim() || '',
      email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
    };

    const destinationOwnerKey = currentOwnerKey || selectedSharedOwnerKey;
    const shouldSaveToMyFile = Boolean(currentOwnerKey);

    const finalizeSave = () => {
      chrome.runtime.sendMessage({
        action: 'importCustomTranslations',
        useCloudStorage: shouldUseCloudStorage(),
        ownerKey: currentOwnerKey,
        translations: content
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Import failed:', chrome.runtime.lastError.message);
        } else if (response?.success) {
          loadCustomTranslations();
        }
      });
    };

    if (isRemoteJsonStorageEnabled()) {
      saveRemoteSharedFile(destinationOwnerKey, profile, content)
        .then(() => {
          showStatus(shouldSaveToMyFile
            ? 'تم حفظ الملف المحدد كملفي على الخادم بنجاح' 
            : 'تم حفظ الملف المحدد على الخادم بنجاح', 'success');
          if (destinationOwnerKey === currentOwnerKey) {
            setCurrentCloudFileMetadata({ ownerKey: destinationOwnerKey, updatedAt: new Date().toISOString(), content });
          }
          loadSharedTranslationFiles();
          finalizeSave();
        })
        .catch((error) => {
          showStatus(error.message || 'فشل حفظ الملف المحدد على الخادم', 'error');
        });
      return;
    }

    saveLocalSharedFile(destinationOwnerKey, profile, content)
      .then((file) => {
        showStatus(shouldSaveToMyFile
          ? 'تم حفظ الملف المحدد كملفي محليًا بنجاح' 
          : 'تم حفظ الملف المحلي المحدد بنجاح', 'success');
        if (destinationOwnerKey === currentOwnerKey) {
          setCurrentCloudFileMetadata(file);
        }
        loadSharedTranslationFiles();
        finalizeSave();
      })
      .catch((error) => {
        showStatus(error.message || 'فشل حفظ الملف المحلي المحدد', 'error');
      });
  }

  function mergeSelectedCloudFile() {
    if (!selectedCloudFileMeta) {
      showStatus('يجب تحديد ملف أولاً لدمجه', 'error');
      return;
    }

    const imported = translationContentToObject(selectedCloudFileMeta.content);
    if (!Object.keys(imported).length) {
      showStatus('الملف المحدد لا يحتوي على ترجمات صالحة للدمج', 'error');
      return;
    }

    const merged = { ...Object.fromEntries(allCustomEntries), ...imported };
    allCustomEntries = Object.entries(merged).sort((a, b) => a[0].localeCompare(b[0], 'ar'));
    renderCustomTranslations();

    chrome.runtime.sendMessage({
      action: 'importCustomTranslations',
      useCloudStorage: shouldUseCloudStorage(),
      ownerKey: currentOwnerKey,
      translations: imported
    }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }
      if (!response?.success) {
        showStatus(response?.error || 'فشل استيراد الترجمات', 'error');
        return;
      }

      showStatus('تم دمج الترجمات من الملف المحدد إلى ملفي', 'success');

      if (isRemoteJsonStorageEnabled() && currentOwnerKey) {
        syncMyCloudFileNow();
      }
    });
  }

  function deleteMyCloudFile() {
    if (!currentOwnerKey) {
      showStatus('لا يوجد معرف مستخدم محدد للحذف', 'error');
      return;
    }

    if (isRemoteJsonStorageEnabled()) {
      deleteRemoteSharedFile(currentOwnerKey)
        .then(() => {
          showStatus('تم حذف ملفك من الخادم بنجاح', 'success');
          setCurrentCloudFileMetadata(null);
          loadSharedTranslationFiles();
        })
        .catch((error) => {
          showStatus(error.message || 'فشل حذف الملف من الخادم', 'error');
        });
      return;
    }

    deleteLocalSharedFile(currentOwnerKey)
      .then((removed) => {
        if (!removed) {
          showStatus('لم يتم العثور على ملفك المحلي للحذف', 'error');
          return;
        }
        showStatus('تم حذف ملفك المحلي بنجاح', 'success');
        setCurrentCloudFileMetadata(null);
        loadSharedTranslationFiles();
      })
      .catch((error) => {
        showStatus(error.message || 'فشل حذف الملف المحلي', 'error');
      });
  }

  function loadBridgeSettings() {
    chrome.storage.sync.get(['localAccessBridgeSettings'], (result) => {
      const settings = result.localAccessBridgeSettings || {};
      const token = String(settings.token || '').trim() || generateBridgeToken();
      const port = Number(settings.port) || defaultBridgePort;
      const host = settings.host === 'localhost' ? 'localhost' : defaultBridgeHost;
      const workspaceRoot = String(settings.workspaceRoot || '').trim() || defaultBridgeWorkspaceRoot;

      bridgeWorkflowState.quickSetupDone = Boolean(token && Number.isInteger(port));
      updateBridgeWorkflowSteps();

      if (bridgeTokenInput) {
        bridgeTokenInput.value = token;
      }

      if (bridgePortInput) {
        bridgePortInput.value = String(port);
      }

      if (bridgeWorkspaceInput) {
        bridgeWorkspaceInput.value = workspaceRoot;
      }

      renderBridgeStartCommandPreview();

      chrome.storage.sync.set({
        localAccessBridgeSettings: {
          host,
          port,
          token,
          workspaceRoot
        }
      });

      refreshBridgeHealth({ showToast: false });
    });
  }

  function loadLookupSettings() {
    chrome.storage.sync.get(['lookupAutoFillEnabled'], (result) => {
      if (autoFillAfterLookupCheckbox) {
        autoFillAfterLookupCheckbox.checked = result.lookupAutoFillEnabled !== false;
      }
    });
  }

  function saveUserProfileData(profileUpdates) {
    chrome.storage.sync.get(['userProfile'], (result) => {
      const existing = result.userProfile || {};
      const updatedProfile = {
        ...existing,
        ...profileUpdates,
        updatedAt: Date.now()
      };
      chrome.storage.sync.set({ userProfile: updatedProfile }, () => {
        if (chrome.runtime.lastError) {
          showStatus(`تعذر حفظ إعدادات الملف الشخصي: ${chrome.runtime.lastError.message}`, 'error');
          return;
        }
        if (profileEmailLabel && profileEmailLabel.textContent.startsWith('البريد:')) {
          showStatus('تم حفظ إعدادات الملف الشخصي والمزامنة', 'success');
        } else {
          showStatus('تم حفظ اسم العرض', 'success');
        }
      });
    });
  }

  function fetchBrowserProfileEmail() {
    if (!chrome.identity || !chrome.identity.getProfileUserInfo) {
      if (profileEmailLabel) {
        profileEmailLabel.textContent = 'واجهة هوية المتصفح غير مدعومة';
      }
      return;
    }

    chrome.identity.getProfileUserInfo({ accountStatus: 'ANY' }, (accountInfo) => {
      if (chrome.runtime.lastError) {
        if (profileEmailLabel) {
          profileEmailLabel.textContent = 'تعذر جلب بريد الحساب';
        }
        return;
      }

      const email = accountInfo?.email || '';
      if (profileEmailLabel) {
        profileEmailLabel.textContent = email ? `البريد: ${email}` : 'لم يتم ربط بريد المستعرض';
      }
      saveUserProfileData({ email, ownerKey: resolveOwnerKey(email, String(profileNameInput?.value || '')) });
    });
  }

  function resolveOwnerKey(email, displayName) {
    if (currentDeviceId) {
      const deviceOwnerKey = deviceIdToOwnerKey(currentDeviceId);
      if (deviceOwnerKey) {
        return deviceOwnerKey;
      }
    }
    if (email) {
      return `user:${email.toLowerCase()}`;
    }
    const normalizedName = String(displayName || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (normalizedName) {
      return `user:${normalizedName}`;
    }
    const randomSuffix = Math.random().toString(36).slice(2, 10);
    return `user:${randomSuffix}`;
  }

  function ensureOwnerKey(profile) {
    const savedOwnerKey = String(profile?.ownerKey || '');
    const email = String(profile?.email || '');
    const displayName = String(profile?.displayName || profile?.username || '');
    const computedOwnerKey = savedOwnerKey || resolveOwnerKey(email, displayName);
    currentOwnerKey = computedOwnerKey;
    if (profileOwnerKeyLabel) {
      profileOwnerKeyLabel.textContent = `معرف المستخدم: ${computedOwnerKey}`;
    }
    if (!savedOwnerKey) {
      saveUserProfileData({ ownerKey: computedOwnerKey });
    }
  }

  function generateBridgeToken() {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
  }

  function getCurrentBridgeSettings() {
    const token = bridgeTokenInput?.value?.trim() || '';
    const portValue = parseInt(bridgePortInput?.value?.trim() || String(defaultBridgePort), 10);
    const workspaceRoot = bridgeWorkspaceInput?.value?.trim() || defaultBridgeWorkspaceRoot;

    return {
      host: defaultBridgeHost,
      token,
      port: portValue,
      workspaceRoot
    };
  }

  function loadRemoteWorkerSettings() {
    chrome.storage.sync.get(['flyApiSettings', 'remoteWorkerSettings'], (result) => {
      const flySettings = result.flyApiSettings || {};
      const remoteSettings = result.remoteWorkerSettings || {};
      const accessApiUrl = String(flySettings.accessApiUrl || '').trim().replace(/\/+$/, '');
      const accessApiKey = String(flySettings.accessApiKey || '').trim().replace(/^\uFEFF/, '') || defaultAccessApiKey;
      const jsonStorageUrl = String(remoteSettings.accessApiUrl || '').trim();
      const jsonStorageKey = String(remoteSettings.accessApiKey || '').trim();
      const mode = String(flySettings.mode || 'local');

      setRemoteAccessFields(accessApiUrl, accessApiKey);
      if (cloudflareWorkerUrlInput) {
        cloudflareWorkerUrlInput.value = jsonStorageUrl;
      }
      if (cloudflareWorkerKeyInput) {
        cloudflareWorkerKeyInput.value = jsonStorageKey;
      }

      const persistedFlySettings = {
        ...flySettings,
        accessApiUrl,
        accessApiKey,
        mode
      };
      const persistedRemoteSettings = {
        ...remoteSettings
      };

      chrome.storage.sync.set({ flyApiSettings: persistedFlySettings, remoteWorkerSettings: persistedRemoteSettings }, () => {
        if (chrome.runtime.lastError) {
          console.error('Failed to persist remote settings:', chrome.runtime.lastError);
        }
      });

      applyMode(mode, false);
      loadSharedTranslationFiles();
      if (accessApiUrlInput && accessApiUrlInput.value.trim()) {
        checkAccessApiHealth({ showToast: false });
      }
    });
  }

  function revertToLocalModeUi() {
    if (localBridgePanel) {
      localBridgePanel.style.display = 'block';
    }
    if (cloudWorkerPanel) {
      cloudWorkerPanel.style.display = 'none';
    }
    if (workerStoragePanel) {
      workerStoragePanel.style.display = 'block';
    }
    if (modeLocalBtn) {
      modeLocalBtn.classList.add('active');
    }
    if (modeCloudBtn) {
      modeCloudBtn.classList.remove('active');
    }
    if (modeBadge) {
      modeBadge.textContent = 'الوضع الحالي: محلي (Local)';
      modeBadge.className = 'mode-badge mode-local';
    }
  }

  function applyMode(mode, save) {
    const isCloud = mode === 'cloud';

    if (localBridgePanel) {
      localBridgePanel.style.display = isCloud ? 'none' : 'block';
    }
    if (cloudWorkerPanel) {
      cloudWorkerPanel.style.display = isCloud ? 'block' : 'none';
    }
    if (workerStoragePanel) {
      workerStoragePanel.style.display = 'block';
    }
    if (modeLocalBtn) {
      modeLocalBtn.classList.toggle('active', !isCloud);
    }
    if (modeCloudBtn) {
      modeCloudBtn.classList.toggle('active', isCloud);
    }
    if (modeBadge) {
      modeBadge.textContent = isCloud ? 'الوضع الحالي: بحث عن المستخدمين عن بعد (Access API)' : 'الوضع الحالي: محلي (Local)';
      modeBadge.className = `mode-badge ${isCloud ? 'mode-cloud' : 'mode-local'}`;
    }

    if (!save) {
      return;
    }

    if (isCloud) {
      const accessApiUrl = getAccessApiUrlValue();
      const accessApiKey = getAccessApiKeyValue();
      if (!accessApiUrl || !/^https?:\/\//i.test(accessApiUrl)) {
        chrome.storage.sync.get(['flyApiSettings'], (result) => {
          const existing = result.flyApiSettings || {};
          chrome.storage.sync.set({ flyApiSettings: { ...existing, mode } }, () => {
            if (chrome.runtime.lastError) {
              showStatus(chrome.runtime.lastError.message, 'error');
              revertToLocalModeUi();
              return;
            }
            showStatus('تم التبديل إلى وضع البحث عن المستخدمين عن بعد. أدخل رابط Access API وحفظ الإعدادات.', 'info');
          });
        });
        return;
      }
      if (!accessApiKey) {
        chrome.storage.sync.get(['flyApiSettings'], (result) => {
          const existing = result.flyApiSettings || {};
          chrome.storage.sync.set({ flyApiSettings: { ...existing, mode, accessApiUrl } }, () => {
            if (chrome.runtime.lastError) {
              showStatus(chrome.runtime.lastError.message, 'error');
              revertToLocalModeUi();
              return;
            }
            showStatus('تم التبديل إلى وضع البحث عن المستخدمين عن بعد. أدخل مفتاح API ثم احفظ الإعدادات.', 'info');
          });
        });
        return;
      }

      chrome.storage.sync.get(['flyApiSettings'], (result) => {
        const existing = result.flyApiSettings || {};
        chrome.storage.sync.set({ flyApiSettings: { ...existing, mode, accessApiUrl, accessApiKey } }, () => {
          if (chrome.runtime.lastError) {
            showStatus(chrome.runtime.lastError.message, 'error');
            revertToLocalModeUi();
            return;
          }
          showStatus('تم التبديل إلى وضع البحث عن المستخدمين عن بعد (Access API)', 'success');
        });
      });
    } else {
      chrome.storage.sync.get(['flyApiSettings'], (result) => {
        const existing = result.flyApiSettings || {};
        chrome.storage.sync.set({ flyApiSettings: { ...existing, mode } }, () => {
          if (chrome.runtime.lastError) {
            showStatus(chrome.runtime.lastError.message, 'error');
            return;
          }
          showStatus('تم التبديل إلى الوضع المحلي (PowerShell Bridge)', 'success');
        });
      });
    }
  }

  function checkWorkerHealth(options) {
    const { showToast = false } = options || {};
    const url = getJsonTabAccessApiUrlValue();
    const apiKey = getJsonTabAccessApiKeyValue();

    if (!url) {
      if (showToast) {
        showStatus('أدخل رابط خادم JSON Storage أولاً', 'error');
      }
      return;
    }

    if (workerHealthBadge) {
      workerHealthBadge.textContent = 'جاري الفحص...';
      workerHealthBadge.className = 'bridge-health-badge checking';
    }
    if (workerHealthText) {
      workerHealthText.textContent = 'جاري التحقق من الاتصال...';
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const base = url.replace(/\/+$/, '');
    const headers = {};
    if (apiKey) {
      headers['X-Api-Key'] = apiKey;
    }

    fetch(`${base}/health`, {
      method: 'GET',
      headers,
      signal: controller.signal
    })
      .then(async (res) => {
        const payload = await res.json().catch(() => ({}));
        return { res, payload };
      })
      .then(({ res, payload }) => {
        clearTimeout(timeoutId);
        if (payload && payload.success === true) {
          if (workerHealthBadge) {
            workerHealthBadge.textContent = 'متصل';
            workerHealthBadge.className = 'bridge-health-badge healthy';
          }
          if (workerHealthText) {
            workerHealthText.textContent = apiKey
              ? 'خادم JSON Storage متصل وجاهز للاستخدام'
              : 'خادم JSON Storage متصل (مسار /health). أدخل مفتاح API واحفظ الإعدادات لاستخدام التخزين والملفات المشتركة';
          }
          if (showToast) {
            showStatus(apiKey ? 'خادم JSON Storage متصل وجاهز' : 'الخادم يستجيب — أضف مفتاح API للمزامنة', 'success');
          }
          return;
        }
        if (res.status === 401) {
          throw new Error('Unauthorized على /health — تحقق من الرابط أو من أن الخادم لا يتطلب مفتاحاً على هذا المسار');
        }
        throw new Error(payload?.error || `HTTP ${res.status}`);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        const msg = err.name === 'AbortError' ? 'انتهت المهلة' : String(err.message || 'فشل الفحص').slice(0, 120);
        if (workerHealthBadge) {
          workerHealthBadge.textContent = 'غير متصل';
          workerHealthBadge.className = 'bridge-health-badge offline';
        }
        if (workerHealthText) {
          workerHealthText.textContent = msg;
        }
        if (showToast) {
          showStatus(`فشل فحص خادم JSON Storage: ${msg}`, 'error');
        }
      });
  }

  function persistRemoteAccessFromInputs(options = {}) {
    const { showToast = false } = options;
    const accessApiUrl = normalizeAccessApiValue(getAccessApiUrlValue()).replace(/\/+$|^[\uFEFF]+/g, '');
    const keyFromInput = normalizeAccessApiValue(getAccessApiKeyValue());

    if (!accessApiUrl || !/^https?:\/\//i.test(accessApiUrl)) {
      if (showToast) {
        showStatus('رابط Access API غير صالح', 'error');
      }
      return;
    }

    chrome.storage.sync.get(['flyApiSettings'], (existingResult) => {
      const existingFly = existingResult.flyApiSettings || {};
      const nextFly = {
        ...existingFly,
        accessApiUrl,
        accessApiKey: keyFromInput || existingFly.accessApiKey || ''
      };

      chrome.storage.sync.set({ flyApiSettings: nextFly }, () => {
        if (chrome.runtime.lastError) {
          if (showToast) {
            showStatus(chrome.runtime.lastError.message, 'error');
          }
          return;
        }
        setRemoteAccessFields(nextFly.accessApiUrl, String(nextFly.accessApiKey || '').trim());
        if (showToast) {
          showStatus(keyFromInput ? 'تم حفظ الرابط والمفتاح' : 'تم حفظ الرابط (المفتاح السابق محفوظ إن وُجد)', 'success');
        }
      });
    });
  }

  function saveAccessApiSettings(options = {}) {
    persistRemoteAccessFromInputs(options);
  }

  function checkAccessApiHealth(options) {
    const { showToast = false } = options || {};
    const url = getAccessApiUrlValue();

    if (!url) {
      if (showToast) {
        showStatus('أدخل رابط Access API أولا', 'error');
      }
      return;
    }

    if (accessApiHealthBadge) {
      accessApiHealthBadge.textContent = 'جاري الفحص...';
      accessApiHealthBadge.className = 'bridge-health-badge checking';
    }
    if (accessApiHealthText) {
      accessApiHealthText.textContent = 'جاري التحقق من الاتصال...';
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    fetch(`${url.replace(/\/+$/, '')}/health`, {
      method: 'GET',
      signal: controller.signal
    })
      .then(async (res) => {
        const text = await res.text();
        const contentType = res.headers.get('content-type') || '';
        let payload = {};

        if (contentType.includes('application/json')) {
          try {
            payload = JSON.parse(text);
          } catch (_error) {
            payload = { success: false, error: 'السيرفر رد JSON غير صالح.' };
          }
        } else {
          const isHtml = text.trim().toLowerCase().startsWith('<!doctype html>') || contentType.includes('text/html');
          if (res.status === 404) {
            payload = {
              success: false,
              error: 'رابط نشر Fly API غير صحيح أو يشير إلى صفحة غير موجودة. تأكد من إدخال الرابط الأساسي فقط، مثل https://access-api.fly.dev'
            };
          } else if (isHtml) {
            payload = {
              success: false,
              error: 'الخادم رد بصفحة HTML بدلاً من JSON. تحقق من أن الرابط هو رابط Fly API الأساسي وليس رابط Cloudflare أو صفحة ويب.'
            };
          } else {
            payload = {
              success: false,
              error: `استجابة غير صالحة (${res.status})`
            };
          }
        }

        return { res, payload };
      })
      .then(({ res, payload }) => {
        clearTimeout(timeoutId);
        if (payload && payload.success === true) {
          if (accessApiHealthBadge) {
            accessApiHealthBadge.textContent = 'متصل';
            accessApiHealthBadge.className = 'bridge-health-badge healthy';
          }
          if (accessApiHealthText) {
            accessApiHealthText.textContent = getAccessApiKeyValue()
              ? 'Fly API متصل — تم تحديث الإعدادات'
              : 'Fly API متصل — أدخل مفتاح API ثم احفظ لتفعيل البحث عن المستخدمين عن بعد';
          }
          if (showToast) {
            showStatus('Fly API متصل', 'success');
          }
          persistRemoteAccessFromInputs({ showToast: false });
          return;
        }
        throw new Error(payload?.error || `HTTP ${res.status}`);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        const msg = err.name === 'AbortError' ? 'انتهت المهلة' : String(err.message || 'فشل الفحص').slice(0, 120);
        if (accessApiHealthBadge) {
          accessApiHealthBadge.textContent = 'غير متصل';
          accessApiHealthBadge.className = 'bridge-health-badge offline';
        }
        if (accessApiHealthText) {
          accessApiHealthText.textContent = msg;
        }
        if (showToast) {
          showStatus(`فشل فحص Access API: ${msg}`, 'error');
        }
      });
  }

  function saveJsonTabSettings(options) {
    const { showToast = true } = options || {};
    const accessApiUrl = getJsonTabAccessApiUrlValue().replace(/\/+$/, '');
    const accessApiKey = getJsonTabAccessApiKeyValue().replace(/^\uFEFF/, '');

    if (!accessApiUrl || !/^https?:\/\//i.test(accessApiUrl)) {
      showStatus('رابط خادم JSON Storage غير صالح. يجب أن يبدأ بـ https://', 'error');
      return;
    }

    if (!accessApiKey) {
      showStatus('أدخل مفتاح API الخاص بخادم JSON Storage', 'error');
      return;
    }

    setRemoteAccessFields(accessApiUrl, accessApiKey);

    chrome.storage.sync.set({ remoteWorkerSettings: { accessApiUrl, accessApiKey } }, () => {
        if (chrome.runtime.lastError) {
          showStatus(chrome.runtime.lastError.message, 'error');
          return;
        }
        renderCloudStorageStatus();
        if (isCloudTranslationStorageAvailable()) {
          loadSharedTranslationFiles();
        }
        if (showToast) {
          showStatus('تم حفظ إعدادات خادم JSON Storage', 'success');
        }
      });
  }

  function checkWorkerHealth(options = {}) {
    const { showToast = false } = options;
    const url = getCloudflareWorkerUrlValue();

    if (!url) {
      if (showToast) {
        showStatus('أدخل رابط خادم JSON Storage أولاً', 'error');
      }
      return;
    }

    if (workerHealthBadgeJson) {
      workerHealthBadgeJson.textContent = 'جاري الفحص...';
      workerHealthBadgeJson.className = 'bridge-health-badge checking';
    }
    if (workerHealthTextJson) {
      workerHealthTextJson.textContent = 'جاري التحقق من الاتصال...';
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    fetch(`${url.replace(/\/+$/, '')}/health`, {
      method: 'GET',
      signal: controller.signal
    })
      .then(async (res) => {
        const text = await res.text();
        const contentType = res.headers.get('content-type') || '';
        let payload = {};

        if (contentType.includes('application/json')) {
          try {
            payload = JSON.parse(text);
          } catch (_error) {
            payload = { success: false, error: 'السيرفر رد JSON غير صالح.' };
          }
        } else {
          payload = { success: false, error: `استجابة غير صالحة (${res.status})` };
        }

        return { res, payload };
      })
      .then(({ res, payload }) => {
        clearTimeout(timeoutId);
        if (payload && payload.success === true) {
          if (workerHealthBadgeJson) {
            workerHealthBadgeJson.textContent = 'متصل';
            workerHealthBadgeJson.className = 'bridge-health-badge healthy';
          }
          if (workerHealthTextJson) {
            workerHealthTextJson.textContent = getCloudflareWorkerKeyValue()
              ? 'خادم JSON Storage متصل — تم تحديث الإعدادات'
              : 'خادم JSON Storage متصل — أدخل مفتاح API ثم احفظ لتفعيل التخزين';
          }
          if (showToast) {
            showStatus('خادم JSON Storage متصل', 'success');
          }
          return;
        }
        throw new Error(payload?.error || `HTTP ${res.status}`);
      })
      .catch((err) => {
        clearTimeout(timeoutId);
        const msg = err.name === 'AbortError' ? 'انتهت المهلة' : String(err.message || 'فشل الفحص').slice(0, 120);
        if (workerHealthBadgeJson) {
          workerHealthBadgeJson.textContent = 'غير متصل';
          workerHealthBadgeJson.className = 'bridge-health-badge offline';
        }
        if (workerHealthTextJson) {
          workerHealthTextJson.textContent = msg;
        }
        if (showToast) {
          showStatus(`فشل فحص خادم JSON Storage: ${msg}`, 'error');
        }
      });
  }

  function saveWorkerSettings(options = {}) {
    const { showToast = true } = options;
    const url = getCloudflareWorkerUrlValue().replace(/\/+$/, '');
    const key = getCloudflareWorkerKeyValue().replace(/^\uFEFF/, '');

    if (!url || !/^https?:\/\//i.test(url)) {
      showStatus('رابط خادم JSON Storage غير صالح. يجب أن يبدأ بـ https://', 'error');
      return;
    }

    if (!key) {
      showStatus('أدخل مفتاح API الخاص بخادم JSON Storage', 'error');
      return;
    }

    chrome.storage.sync.set({ remoteWorkerSettings: { accessApiUrl: url, accessApiKey: key } }, () => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }
      if (showToast) {
        showStatus('تم حفظ إعدادات خادم JSON Storage', 'success');
      }
      loadSharedTranslationFiles();
    });
  }

  function saveBridgeSettings(options = {}) {
    const { showToast = true, runHealthCheck = false } = options;
    const settings = getCurrentBridgeSettings();

    if (!settings.token) {
      showStatus('رمز الجسر مفقود. اضغط تجهيز سريع لإنشائه تلقائيا', 'error');
      return Promise.resolve(false);
    }

    if (!Number.isInteger(settings.port) || settings.port < 1 || settings.port > 65535) {
      showStatus('منفذ الجسر غير صالح', 'error');
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      chrome.storage.sync.set({
        localAccessBridgeSettings: settings
      }, () => {
        if (chrome.runtime.lastError) {
          showStatus(chrome.runtime.lastError.message, 'error');
          resolve(false);
          return;
        }

        if (showToast) {
          showStatus('تم حفظ إعدادات الجسر', 'success');
        }

        bridgeWorkflowState.quickSetupDone = true;
        updateBridgeWorkflowSteps();

        if (runHealthCheck) {
          refreshBridgeHealth({ showToast: false }).finally(() => resolve(true));
          return;
        }

        resolve(true);
      });
    });
  }

  function escapePowerShellSingleQuoted(value) {
    return String(value || '').replace(/'/g, "''");
  }

  function buildBridgeStartCommand() {
    const token = bridgeTokenInput?.value?.trim() || '';
    const port = parseInt(bridgePortInput?.value?.trim() || String(defaultBridgePort), 10);
    const tableName = lookupTableInput?.value?.trim() || defaultLookupTable;
    const idColumn = lookupIdColumnInput?.value?.trim() || 'الهوية';
    const workspaceRoot = bridgeWorkspaceInput?.value?.trim() || defaultBridgeWorkspaceRoot;
    const dbPath = '.\\access-api\\database.accdb';

    return `Set-Location '${escapePowerShellSingleQuoted(workspaceRoot)}'; .\\data_tools\\Start-AccessBridge.ps1 -Port ${port} -DbPath '${escapePowerShellSingleQuoted(dbPath)}' -TableName '${escapePowerShellSingleQuoted(tableName)}' -IdColumn '${escapePowerShellSingleQuoted(idColumn)}' -Token '${escapePowerShellSingleQuoted(token)}'`;
  }

  function renderBridgeStartCommandPreview() {
    if (!bridgeCommandPreview) {
      return;
    }

    bridgeCommandPreview.value = buildBridgeStartCommand();
  }

  function setBridgeCommandPanelVisible(visible) {
    if (!bridgeCommandPanel) {
      return;
    }

    bridgeCommandPanel.classList.toggle('visible', Boolean(visible));
    if (toggleBridgeCommandPanelBtn) {
      toggleBridgeCommandPanelBtn.textContent = visible ? 'إخفاء الأمر' : 'عرض الأمر';
    }
    if (visible && bridgeCommandPreview) {
      bridgeCommandPreview.focus();
      bridgeCommandPreview.select();
    }
  }

  async function copyBridgeStartCommand() {
    const command = buildBridgeStartCommand();
    renderBridgeStartCommandPreview();

    try {
      await navigator.clipboard.writeText(command);
      showStatus('تم نسخ أمر تشغيل الجسر', 'success');
      return true;
    } catch (error) {
      setBridgeCommandPanelVisible(true);
      showStatus('تعذر النسخ التلقائي. استخدم لوحة الأمر لنسخه يدويا', 'error');
      return false;
    }
  }

  function setBridgeHealthState(state, message) {
    if (bridgeHealthBadge) {
      bridgeHealthBadge.classList.remove('healthy', 'offline', 'checking');
      if (state === 'healthy') {
        bridgeHealthBadge.classList.add('healthy');
        bridgeHealthBadge.textContent = 'متصل';
      } else if (state === 'checking') {
        bridgeHealthBadge.classList.add('checking');
        bridgeHealthBadge.textContent = 'جارٍ الفحص';
      } else {
        bridgeHealthBadge.classList.add('offline');
        bridgeHealthBadge.textContent = 'غير متصل';
      }
    }

    if (lookupBridgeSummary) {
      if (state === 'healthy') {
        lookupBridgeSummary.textContent = 'حالة الجسر: متصل ويمكنك الجلب الآن';
      } else if (state === 'checking') {
        lookupBridgeSummary.textContent = 'حالة الجسر: جاري الفحص...';
      } else {
        lookupBridgeSummary.textContent = 'حالة الجسر: غير متصل. افتح إعدادات الجسر للتشغيل';
      }
    }

    if (bridgeHealthText) {
      bridgeHealthText.textContent = message;
    }

    setAdvancedSettingsVisibility(state !== 'healthy');
  }

  function refreshBridgeHealth(options = {}) {
    const { showToast = false } = options;
    const settings = getCurrentBridgeSettings();
    setBridgeHealthState('checking', 'جاري التحقق من الجسر المحلي على 127.0.0.1...');

    return new Promise((resolve) => {
      chrome.runtime.sendMessage({
        action: 'checkBridgeHealth',
        host: settings.host,
        port: settings.port
      }, (response) => {
        if (chrome.runtime.lastError) {
          setBridgeHealthState('offline', 'تعذر تنفيذ فحص الجسر المحلي من الإضافة.');
          if (showToast) {
            showStatus('تعذر فحص الجسر المحلي', 'error');
          }
          resolve(false);
          return;
        }

        if (response?.success) {
          bridgeWorkflowState.bridgeHealthy = true;
          updateBridgeWorkflowSteps();
          setBridgeHealthState('healthy', `الجسر يعمل على ${response.details.host}:${response.details.port} ويمكنك البحث الآن.`);
          if (showToast) {
            showStatus('الجسر المحلي متصل وجاهز', 'success');
          }
          resolve(true);
          return;
        }

        bridgeWorkflowState.bridgeHealthy = false;
        updateBridgeWorkflowSteps();
        setBridgeHealthState('offline', 'الجسر غير شغال حاليا. استخدم تجهيز سريع ثم نسخ أمر التشغيل لتشغيله في PowerShell.');
        if (showToast) {
          showStatus('الجسر المحلي غير شغال بعد', 'info');
        }
        resolve(false);
      });
    });
  }

  function setAdvancedSettingsVisibility(showAdvanced) {
    if (!advancedBridgeSettings) {
      return;
    }

    if (showAdvanced) {
      advancedBridgeSettings.open = true;
    } else {
      advancedBridgeSettings.open = false;
    }
  }

  function setBridgeStepState(stepElement, statusElement, state, statusText) {
    if (!stepElement || !statusElement) {
      return;
    }

    stepElement.classList.remove('pending', 'active', 'done');
    stepElement.classList.add(state);
    statusElement.textContent = statusText;
  }

  function updateBridgeWorkflowSteps() {
    const setupDone = bridgeWorkflowState.quickSetupDone;
    const runDone = bridgeWorkflowState.commandCopied;
    const connectedDone = bridgeWorkflowState.bridgeHealthy;

    setBridgeStepState(
      bridgeStepSetup,
      bridgeStepSetupStatus,
      setupDone ? 'done' : 'active',
      setupDone ? 'تم' : 'ابدأ الآن'
    );

    let runState = 'pending';
    let runText = 'بانتظار';
    if (setupDone && !runDone) {
      runState = 'active';
      runText = 'التالي';
    } else if (runDone) {
      runState = 'done';
      runText = 'تم';
    }
    setBridgeStepState(bridgeStepRun, bridgeStepRunStatus, runState, runText);

    let connectedState = 'pending';
    let connectedText = 'بانتظار';
    if (runDone && !connectedDone) {
      connectedState = 'active';
      connectedText = 'افحص';
    } else if (connectedDone) {
      connectedState = 'done';
      connectedText = 'متصل';
    }
    setBridgeStepState(bridgeStepConnected, bridgeStepConnectedStatus, connectedState, connectedText);

    if (bridgeWorkflowHint) {
      if (!setupDone) {
        bridgeWorkflowHint.textContent = 'الخطوة الحالية: 1 من 3 - اضغط تجهيز سريع';
      } else if (!runDone) {
        bridgeWorkflowHint.textContent = 'الخطوة الحالية: 2 من 3 - انسخ الأمر وشغّله في PowerShell';
      } else if (!connectedDone) {
        bridgeWorkflowHint.textContent = 'الخطوة الحالية: 3 من 3 - اضغط فحص الاتصال';
      } else {
        bridgeWorkflowHint.textContent = 'اكتمل الإعداد. الجسر متصل وجاهز للبحث بالهوية.';
      }
    }
  }

  function loadCustomTranslations() {
    chrome.runtime.sendMessage({
      action: 'getAllCustomTranslations',
      useCloudStorage: shouldUseCloudStorage(),
      ownerKey: currentOwnerKey
    }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success) {
        allCustomEntries = Object.entries(response.translations || {})
          .sort((a, b) => a[0].localeCompare(b[0], 'ar'));
        renderCustomTranslations();
      }
    });
  }

  function loadSharedTranslationFiles() {
    if (isRemoteJsonStorageEnabled()) {
      listRemoteSharedFiles().then((files) => {
        const list = files.sort((a, b) => String(b.updatedAt || b.updated_at || '').localeCompare(String(a.updatedAt || a.updated_at || '')));
        if (!sharedFilesList) {
          return;
        }

        sharedFilesList.innerHTML = '';
        if (list.length === 0) {
          sharedFilesList.innerHTML = '<div>لا توجد ملفات مشتركة على الخادم</div>';
          return;
        }

        list.forEach((file) => {
          const card = document.createElement('div');
          card.className = 'shared-file-card';
          const entryCount = getSharedFileEntryCount(file);
          const title = file.username || file.displayName || file.fileName || file.ownerKey || 'ملف مشترك';
          const subtitle = file.deviceId ? `جهاز: ${file.deviceId}` : (file.ownerEmail || file.ownerKey || '');
          const lockLabel = file.locked ? ' · مقفل' : '';
          const ownerKeyRaw = file.ownerKey || '';
          card.innerHTML = `
            <div style="display:flex; justify-content:space-between; gap: 8px; align-items:center;">
              <div style="flex:1; min-width:0;">
                <div style="font-weight:600;">${escapeHtmlAttr(title)}</div>
                <div style="font-size:12px; color:var(--text-secondary);">${escapeHtmlAttr(subtitle)}${lockLabel}</div>
              </div>
              <div style="display:flex; gap: 6px; flex-wrap: wrap; justify-content:flex-end;">
                <button type="button" class="btn-secondary btn-small" data-action="load" data-owner-key="${escapeHtmlAttr(ownerKeyRaw)}">تحميل</button>
              </div>
            </div>
            <div style="display:flex; gap: 12px; font-size: 11px; color: var(--text-muted);">
              <div>آخر تحديث: ${escapeHtmlAttr(file.updatedAt || file.updated_at || 'غير محدد')}</div>
              <div>عدد الترجمات: ${entryCount}</div>
            </div>
          `;
          sharedFilesList.appendChild(card);
        });
      }).catch((error) => {
        if (sharedFilesList) {
          sharedFilesList.innerHTML = '<div>حدث خطأ أثناء تحميل الملفات من الخادم</div>';
        }
        showStatus(error.message || 'فشل تحميل الملفات من الخادم', 'error');
      });
      return;
    }

    getLocalSharedFiles().then((files) => {
      const list = Object.values(files).sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
      if (!sharedFilesList) {
        return;
      }

      sharedFilesList.innerHTML = '';
      if (list.length === 0) {
        sharedFilesList.innerHTML = '<div>لا توجد ملفات محلية مشتركة</div>';
        return;
      }

      list.forEach((file) => {
        const card = document.createElement('div');
        card.className = 'shared-file-card';
        const entryCount = getSharedFileEntryCount(file);
        const title = file.displayName || file.fileName || file.ownerKey || 'ملف محلي';
        const subtitle = file.ownerEmail || file.ownerKey || '';
        const ownerKeyRaw = file.ownerKey || '';
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; gap: 8px; align-items:center;">
            <div style="flex:1; min-width:0;">
              <div style="font-weight:600;">${escapeHtmlAttr(title)}</div>
              <div style="font-size:12px; color:var(--text-secondary);">${escapeHtmlAttr(subtitle)}</div>
            </div>
            <div style="display:flex; gap: 6px; flex-wrap: wrap; justify-content:flex-end;">
              <button type="button" class="btn-secondary btn-small" data-action="load" data-owner-key="${escapeHtmlAttr(ownerKeyRaw)}">تحميل</button>
            </div>
          </div>
          <div style="display:flex; gap: 12px; font-size: 11px; color: var(--text-muted);">
            <div>آخر تحديث: ${escapeHtmlAttr(file.updated_at || 'غير محدد')}</div>
            <div>عدد الترجمات: ${entryCount}</div>
          </div>
        `;
        sharedFilesList.appendChild(card);
      });
    }).catch((error) => {
      if (sharedFilesList) {
        sharedFilesList.innerHTML = '<div>حدث خطأ أثناء تحميل الملفات المحلية</div>';
      }
      showStatus(error.message || 'فشل تحميل الملفات المحلية', 'error');
    });
  }

  function loadSharedTranslationFile(ownerKey) {
    if (isRemoteJsonStorageEnabled()) {
      loadRemoteSharedFile(ownerKey).then((file) => {
        if (!file) {
          showStatus('تعذر العثور على الملف المحدد على الخادم', 'error');
          return;
        }

        const translations = translationContentToObject(file.content);
        allCustomEntries = Object.entries(translations).sort((a, b) => a[0].localeCompare(b[0], 'ar'));
        renderCustomTranslations();
        updateSelectedCloudFileDisplay(file, ownerKey);
        if (ownerKey === currentOwnerKey) {
          setCurrentCloudFileMetadata({ ...file, updated_at: file.updatedAt || file.updated_at });
        }
        showStatus('تم تحميل الملف من الخادم بنجاح', 'success');
      }).catch((error) => {
        showStatus(error.message || 'تعذر تحميل الملف من الخادم', 'error');
      });
      return;
    }

    getLocalSharedFiles().then((files) => {
      const file = files[ownerKey] || null;
      if (!file) {
        showStatus('تعذر العثور على الملف المحلي المحدد', 'error');
        return;
      }

      const translations = translationContentToObject(file.content);
      allCustomEntries = Object.entries(translations).sort((a, b) => a[0].localeCompare(b[0], 'ar'));
      renderCustomTranslations();
      updateSelectedCloudFileDisplay(file, ownerKey);
      if (ownerKey === currentOwnerKey) {
        setCurrentCloudFileMetadata(file);
      }
      showStatus('تم تحميل الملف المحلي بنجاح', 'success');
    }).catch((error) => {
      showStatus(error.message || 'تعذر تحميل الملف المحلي', 'error');
    });
  }

  [lookupTableInput, bridgeTokenInput, bridgePortInput, bridgeWorkspaceInput].forEach((field) => {
    field?.addEventListener('input', () => {
      renderBridgeStartCommandPreview();
    });
  });

  function renderCustomTranslations() {
    if (!translationsList || !noCustomTranslations) {
      return;
    }

    translationsList.innerHTML = '';
    const query = (customSearchInput?.value || '').trim().toLowerCase();

    const filtered = allCustomEntries.filter(([arabic, english]) => {
      if (!query) {
        return true;
      }

      return arabic.toLowerCase().includes(query) || english.toLowerCase().includes(query);
    });

    noCustomTranslations.style.display = filtered.length === 0 ? 'block' : 'none';

    filtered.forEach(([arabic, english]) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'translation-item';

      const textDiv = document.createElement('div');
      textDiv.className = 'translation-item-text';

      const arabicStrong = document.createElement('strong');
      arabicStrong.textContent = arabic;

      const separator = document.createTextNode(' -> ');
      const englishEm = document.createElement('em');
      englishEm.textContent = english;

      textDiv.appendChild(arabicStrong);
      textDiv.appendChild(separator);
      textDiv.appendChild(englishEm);

      const deleteButton = document.createElement('button');
      deleteButton.className = 'translation-item-delete';
      deleteButton.type = 'button';
      deleteButton.textContent = 'حذف';
      deleteButton.addEventListener('click', () => {
        deleteCustomTranslation(arabic);
      });

      itemDiv.appendChild(textDiv);
      itemDiv.appendChild(deleteButton);
      translationsList.appendChild(itemDiv);
    });
  }

  function deleteCustomTranslation(arabicText) {
    chrome.runtime.sendMessage({
      action: 'deleteCustomTranslation',
      arabicText,
      useCloudStorage: shouldUseCloudStorage(),
      ownerKey: currentOwnerKey,
      profile: {
        displayName: profileNameInput?.value?.trim() || '',
        email: profileEmailLabel?.textContent.includes('البريد:') ? profileEmailLabel.textContent.replace('البريد: ', '') : ''
      }
    }, (response) => {
      if (chrome.runtime.lastError) {
        showStatus(chrome.runtime.lastError.message, 'error');
        return;
      }

      if (response?.success) {
        showStatus('تم حذف الترجمة', 'info');
        loadCustomTranslations();
        if (isRemoteJsonStorageEnabled() && currentOwnerKey) {
          syncMyCloudFileNow();
        }
      }
    });
  }

  const shareModalBackdrop = document.getElementById('shareModal');
  shareModalBackdrop?.addEventListener('click', (event) => {
    if (event.target === shareModalBackdrop) {
      closeShareModal();
    }
  });

  } catch (error) {
    console.error('[Popup] Initialization error:', error);
    if (statusMessage) {
      statusMessage.textContent = `فشل تحميل واجهة الإضافة: ${error?.message || 'Unknown error'}`;
      statusMessage.classList.remove('success', 'info');
      statusMessage.classList.add('error');
      statusMessage.style.display = 'block';
    }
  }
});

// Global modal helper functions
function switchTab(tabName) {
  const tabs = document.querySelectorAll('.tab-content');
  const buttons = document.querySelectorAll('.tab-button');
  
  tabs.forEach(tab => tab.classList.remove('active'));
  buttons.forEach(btn => btn.classList.remove('active'));
  
  if (tabName === 'generate') {
    const generateTab = document.getElementById('generate-tab');
    if (generateTab) {
      generateTab.classList.add('active');
      buttons[0].classList.add('active');
    }
  } else if (tabName === 'import') {
    const importTab = document.getElementById('import-tab');
    if (importTab) {
      importTab.classList.add('active');
      buttons[1].classList.add('active');
    }
  }
}

function copyShareCode(evt) {
  const textArea = document.getElementById('shareCodeDisplay');
  if (!textArea) return;
  textArea.select();
  document.execCommand('copy');
  const btn = evt?.target || document.activeElement;
  if (!btn || !('textContent' in btn)) {
    return;
  }
  const originalText = btn.textContent;
  btn.textContent = '✓ تم النسخ!';
  setTimeout(() => {
    btn.textContent = originalText;
  }, 2000);
}
