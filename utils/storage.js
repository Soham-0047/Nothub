// Storage utility functions

export async function getSettings() {
  try {
    return await chrome.storage.sync.get(['githubToken', 'githubRepo', 'leetcodeEnabled', 'gfgEnabled']);
  } catch (error) {
    console.error('Failed to get settings:', error);
    return {};
  }
}

export async function isEnabled(platform) {
  try {
    const settings = await getSettings();
    return settings[`${platform}Enabled`] !== false;
  } catch (error) {
    return false;
  }
}

export async function saveSubmission(data) {
  try {
    const submissions = await chrome.storage.local.get(['submissions']);
    const allSubmissions = submissions.submissions || [];
    
    allSubmissions.push({
      ...data,
      timestamp: Date.now()
    });
    
    await chrome.storage.local.set({ submissions: allSubmissions });
  } catch (error) {
    console.error('Failed to save submission:', error);
  }
}