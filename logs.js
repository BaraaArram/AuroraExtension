/**
 * Logs Viewer Script
 * Displays and manages extension logs
 */

let allLogs = [];
let autoRefreshEnabled = true;
let autoRefreshIntervalId = null;
let filterDebounceId = null;

// Load logs on page load
document.addEventListener('DOMContentLoaded', () => {
  wireEvents();
  refreshLogs();
  startAutoRefresh();
});

function wireEvents() {
  const searchInput = document.getElementById('searchInput');
  const levelFilter = document.getElementById('levelFilter');
  const toggleBtn = document.getElementById('toggleAutoRefreshBtn');

  searchInput?.addEventListener('input', () => {
    if (filterDebounceId) {
      clearTimeout(filterDebounceId);
    }

    filterDebounceId = setTimeout(() => {
      displayLogs(allLogs);
    }, 140);
  });

  levelFilter?.addEventListener('change', () => {
    displayLogs(allLogs);
  });

  toggleBtn?.addEventListener('click', () => {
    autoRefreshEnabled = !autoRefreshEnabled;
    updateAutoRefreshState();

    if (autoRefreshEnabled) {
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }
  });

  document.getElementById('refreshLogsBtn')?.addEventListener('click', refreshLogs);
  document.getElementById('exportJsonBtn')?.addEventListener('click', exportJSON);
  document.getElementById('exportCsvBtn')?.addEventListener('click', exportCSV);
  document.getElementById('exportTextBtn')?.addEventListener('click', exportText);
  document.getElementById('clearLogsBtn')?.addEventListener('click', clearAllLogs);
}

function startAutoRefresh() {
  stopAutoRefresh();
  autoRefreshIntervalId = setInterval(() => {
    if (autoRefreshEnabled) {
      refreshLogs();
    }
  }, 5000);
  updateAutoRefreshState();
}

function stopAutoRefresh() {
  if (autoRefreshIntervalId) {
    clearInterval(autoRefreshIntervalId);
    autoRefreshIntervalId = null;
  }
}

function updateAutoRefreshState() {
  const stateEl = document.getElementById('autoRefreshState');
  const toggleBtn = document.getElementById('toggleAutoRefreshBtn');

  if (stateEl) {
    stateEl.textContent = autoRefreshEnabled ? 'ON' : 'OFF';
  }

  if (toggleBtn) {
    toggleBtn.textContent = autoRefreshEnabled ? 'Pause Auto Refresh' : 'Resume Auto Refresh';
  }
}

/**
 * Refresh logs from background script
 */
function refreshLogs() {
  chrome.runtime.sendMessage({ action: 'getLogs' }, (response) => {
    if (chrome.runtime.lastError) {
      showNotification(`Failed to load logs: ${chrome.runtime.lastError.message}`, 'error');
      return;
    }

    if (response?.success) {
      allLogs = response.logs || [];
      updateLogCountAndBreakdown();
      displayLogs(allLogs);
    }
  });
}

/**
 * Update summary counters
 */
function updateLogCountAndBreakdown() {
  document.getElementById('logCount').textContent = allLogs.length;

  const infoCount = allLogs.filter((log) => log.level === 'INFO').length;
  const warnCount = allLogs.filter((log) => log.level === 'WARN').length;
  const errorCount = allLogs.filter((log) => log.level === 'ERROR').length;

  document.getElementById('infoCount').textContent = infoCount;
  document.getElementById('warnCount').textContent = warnCount;
  document.getElementById('errorCount').textContent = errorCount;
}

/**
 * Display logs in the UI with filtering and searching
 */
function displayLogs(logs) {
  const container = document.getElementById('logsContainer');
  const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
  const levelFilter = document.getElementById('levelFilter').value;

  let filteredLogs = logs.filter((log) => {
    const matchesSearch = searchTerm === '' || 
      (log.message || '').toLowerCase().includes(searchTerm) ||
      (log.data && JSON.stringify(log.data).toLowerCase().includes(searchTerm));

    const matchesLevel = levelFilter === '' || log.level === levelFilter;

    return matchesSearch && matchesLevel;
  });

  if (filteredLogs.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No logs match your filters.</p></div>';
    return;
  }

  // Reverse to show newest first
  filteredLogs = filteredLogs.reverse();

  container.innerHTML = filteredLogs.map((log) => `
    <div class="log-entry ${log.level}">
      <div class="log-timestamp">${new Date(log.timestamp).toLocaleString()}</div>
      <div class="log-level ${log.level}">${log.level}</div>
      <div class="log-message">${escapeHtml(log.message)}</div>
      <div class="log-rel">${formatRelativeTime(log.timestamp)}</div>
      ${log.data ? `<div class="log-data">${escapeHtml(JSON.stringify(log.data, null, 2))}</div>` : ''}
    </div>
  `).join('');
}

function formatRelativeTime(timestamp) {
  const delta = Date.now() - new Date(timestamp).getTime();
  const seconds = Math.max(1, Math.floor(delta / 1000));

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Export logs as JSON file
 */
function exportJSON() {
  chrome.runtime.sendMessage({ action: 'exportLogs', format: 'json' }, (response) => {
    if (chrome.runtime.lastError) {
      showNotification(`Export failed: ${chrome.runtime.lastError.message}`, 'error');
      return;
    }

    if (response && response.success) {
      showNotification('Logs exported as JSON', 'success');
    }
  });
}

/**
 * Export logs as CSV file
 */
function exportCSV() {
  chrome.runtime.sendMessage({ action: 'exportLogs', format: 'csv' }, (response) => {
    if (chrome.runtime.lastError) {
      showNotification(`Export failed: ${chrome.runtime.lastError.message}`, 'error');
      return;
    }

    if (response && response.success) {
      showNotification('Logs exported as CSV', 'success');
    }
  });
}

/**
 * Export logs as plain text file
 */
function exportText() {
  chrome.runtime.sendMessage({ action: 'exportLogs', format: 'txt' }, (response) => {
    if (chrome.runtime.lastError) {
      showNotification(`Export failed: ${chrome.runtime.lastError.message}`, 'error');
      return;
    }

    if (response && response.success) {
      showNotification('Logs exported as TXT', 'success');
    }
  });
}

/**
 * Clear all logs
 */
function clearAllLogs() {
  if (confirm('Are you sure you want to clear all logs? This cannot be undone.')) {
    chrome.runtime.sendMessage({ action: 'clearLogs' }, (response) => {
      if (chrome.runtime.lastError) {
        showNotification(`Clear failed: ${chrome.runtime.lastError.message}`, 'error');
        return;
      }

      if (response && response.success) {
        allLogs = [];
        updateLogCountAndBreakdown();
        displayLogs([]);
        showNotification('All logs cleared', 'success');
      }
    });
  }
}

/**
 * Show notification message
 */
function showNotification(message, type = 'success') {
  const bg = type === 'error' ? '#b91c1c' : '#166534';
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${bg};
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 1000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 10px 18px rgba(15, 23, 42, 0.18);
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
