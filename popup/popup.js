// DOM elements
const setupSection = document.getElementById('setupSection');
const statusSection = document.getElementById('statusSection');
const githubToken = document.getElementById('githubToken');
const githubRepo = document.getElementById('githubRepo');
const saveSettings = document.getElementById('saveSettings');
const resetSettings = document.getElementById('resetSettings');
const manualSync = document.getElementById('manualSync');
const leetcodeEnabled = document.getElementById('leetcodeEnabled');
const gfgEnabled = document.getElementById('gfgEnabled');
const leetcodeCount = document.getElementById('leetcodeCount');
const gfgCount = document.getElementById('gfgCount');
const lastSync = document.getElementById('lastSync');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  await loadStats();
});

// Load settings from storage
async function loadSettings() {
  try {
    const data = await chrome.storage.sync.get(['githubToken', 'githubRepo', 'leetcodeEnabled', 'gfgEnabled']);
    
    if (data.githubToken && data.githubRepo) {
      githubToken.value = data.githubToken;
      githubRepo.value = data.githubRepo;
      leetcodeEnabled.checked = data.leetcodeEnabled !== false;
      gfgEnabled.checked = data.gfgEnabled !== false;
      
      setupSection.style.display = 'none';
      statusSection.style.display = 'block';
    } else {
      setupSection.style.display = 'block';
      statusSection.style.display = 'none';
    }
  } catch (error) {
    showError('Failed to load settings');
  }
}

// Load statistics
async function loadStats() {
  try {
    const data = await chrome.storage.local.get(['stats', 'lastSync']);
    
    if (data.stats) {
      leetcodeCount.textContent = data.stats.leetcode || 0;
      gfgCount.textContent = data.stats.gfg || 0;
    }
    
    if (data.lastSync) {
      lastSync.textContent = new Date(data.lastSync).toLocaleDateString();
    }
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

// Save settings
saveSettings.addEventListener('click', async () => {
  const token = githubToken.value.trim();
  const repo = githubRepo.value.trim();
  
  if (!token || !repo) {
    showError('Please fill in all fields');
    return;
  }
  
  if (!repo.includes('/')) {
    showError('Repository should be in format: username/repository');
    return;
  }
  
  try {
    // Test GitHub connection
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Invalid GitHub token or repository');
    }
    
    // Save settings
    await chrome.storage.sync.set({
      githubToken: token,
      githubRepo: repo,
      leetcodeEnabled: true,
      gfgEnabled: true
    });
    
    showSuccess('Settings saved successfully!');
    
    setTimeout(() => {
      setupSection.style.display = 'none';
      statusSection.style.display = 'block';
      loadStats();
    }, 1000);
    
  } catch (error) {
    showError(error.message || 'Failed to save settings');
  }
});

// Reset settings
resetSettings.addEventListener('click', async () => {
  if (confirm('Are you sure you want to reset all settings?')) {
    try {
      await chrome.storage.sync.clear();
      await chrome.storage.local.clear();
      
      setupSection.style.display = 'block';
      statusSection.style.display = 'none';
      
      githubToken.value = '';
      githubRepo.value = '';
      
      showSuccess('Settings reset successfully!');
    } catch (error) {
      showError('Failed to reset settings');
    }
  }
});

// Manual sync
manualSync.addEventListener('click', async () => {
  manualSync.disabled = true;
  manualSync.textContent = 'Syncing...';
  
  try {
    // Send message to background script to trigger sync
    await chrome.runtime.sendMessage({ action: 'manualSync' });
    showSuccess('Manual sync completed!');
    await loadStats();
  } catch (error) {
    showError('Sync failed: ' + error.message);
  } finally {
    manualSync.disabled = false;
    manualSync.textContent = 'Manual Sync';
  }
});

// Toggle settings
leetcodeEnabled.addEventListener('change', async () => {
  await chrome.storage.sync.set({ leetcodeEnabled: leetcodeEnabled.checked });
});

gfgEnabled.addEventListener('change', async () => {
  await chrome.storage.sync.set({ gfgEnabled: gfgEnabled.checked });
});

// Utility functions
function showSuccess(message) {
  showMessage(message, 'success');
}

function showError(message) {
  showMessage(message, 'error');
}

function showMessage(message, type) {
  // Remove existing messages
  const existingMessages = document.querySelectorAll('.success-message, .error-message');
  existingMessages.forEach(msg => msg.remove());
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `${type}-message`;
  messageDiv.textContent = message;
  
  const content = document.querySelector('.content');
  content.insertBefore(messageDiv, content.firstChild);
  
  setTimeout(() => {
    messageDiv.remove();
  }, 3000);
}