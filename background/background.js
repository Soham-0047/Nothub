// Background service worker for the extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('LeetCode & GFG to GitHub extension installed');
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'submitSolution') {
    handleSubmission(request.data);
  } else if (request.action === 'manualSync') {
    handleManualSync();
  }
  
  sendResponse({ success: true });
});

// Handle solution submission
async function handleSubmission(data) {
  try {
    const settings = await chrome.storage.sync.get(['githubToken', 'githubRepo', `${data.platform}Enabled`]);
    
    if (!settings.githubToken || !settings.githubRepo || !settings[`${data.platform}Enabled`]) {
      return;
    }
    
    // Import GitHub API utility
    const { GitHubAPI } = await import('../utils/github-api.js');
    const github = new GitHubAPI(settings.githubToken, settings.githubRepo);
    
    // Upload solution to GitHub
    await github.uploadSolution(data);
    
    // Update statistics
    await updateStats(data.platform);
    
    console.log(`Successfully uploaded ${data.platform} solution: ${data.title}`);
    
  } catch (error) {
    console.error('Failed to upload solution:', error);
  }
}

// Handle manual sync
async function handleManualSync() {
  // This would trigger a full sync - for now just update last sync time
  await chrome.storage.local.set({ lastSync: Date.now() });
}

// Update statistics
async function updateStats(platform) {
  try {
    const data = await chrome.storage.local.get(['stats']);
    const stats = data.stats || { leetcode: 0, gfg: 0 };
    
    stats[platform] = (stats[platform] || 0) + 1;
    
    await chrome.storage.local.set({ 
      stats: stats,
      lastSync: Date.now()
    });
  } catch (error) {
    console.error('Failed to update stats:', error);
  }
}