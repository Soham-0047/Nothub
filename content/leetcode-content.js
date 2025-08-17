// LeetCode content script

(function() {
  'use strict';
  
  let lastSubmissionId = null;
  
  // Initialize LeetCode monitoring
  init();
  
  function init() {
    console.log('LeetCode to GitHub extension loaded');
    
    // Monitor for successful submissions
    observeSubmissions();
    
    // Monitor URL changes (SPA navigation)
    let currentUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== currentUrl) {
        currentUrl = window.location.href;
        setTimeout(observeSubmissions, 1000);
      }
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
  }
  
  function observeSubmissions() {
    // Look for submission success indicators
    const checkSubmission = debounce(() => {
      const successElements = [
        '[data-e2e-locator="console-submit-result"]',
        '.text-green-s',
        '.text-green-60',
        '[class*="text-green"]'
      ];
      
      for (const selector of successElements) {
        const element = document.querySelector(selector);
        if (element && element.textContent.toLowerCase().includes('accepted')) {
          handleSuccessfulSubmission();
          break;
        }
      }
    }, 2000);
    
    // Monitor for changes in the submission area
    const submissionArea = document.querySelector('[data-track-load="description_content"]') || document.body;
    
    const submissionObserver = new MutationObserver(checkSubmission);
    submissionObserver.observe(submissionArea, {
      childList: true,
      subtree: true,
      characterData: true
    });
    
    // Initial check
    setTimeout(checkSubmission, 1000);
  }
  
  async function handleSuccessfulSubmission() {
    try {
      const settings = await chrome.storage.sync.get(['leetcodeEnabled']);
      if (settings.leetcodeEnabled === false) return;
      
      const submissionData = await extractSubmissionData();
      if (submissionData && submissionData.id !== lastSubmissionId) {
        lastSubmissionId = submissionData.id;
        
        // Send to background script
        chrome.runtime.sendMessage({
          action: 'submitSolution',
          data: submissionData
        });
        
        console.log('LeetCode submission captured:', submissionData.title);
      }
    } catch (error) {
      console.error('Failed to handle LeetCode submission:', error);
    }
  }
  
  async function extractSubmissionData() {
    // Extract problem title
    const titleElement = document.querySelector('[data-cy="question-title"]') || 
                        document.querySelector('h1') ||
                        document.querySelector('.css-v3d350');
    
    if (!titleElement) return null;
    
    const title = extractProblemTitle(titleElement.textContent);
    
    // Extract difficulty
    const difficultyElement = document.querySelector('[diff]') ||
                             document.querySelector('.text-difficulty-easy') ||
                             document.querySelector('.text-difficulty-medium') ||
                             document.querySelector('.text-difficulty-hard');
    
    const difficulty = difficultyElement ? getDifficulty(difficultyElement.textContent) : 'Unknown';
    
    // Extract code
    const codeEditor = document.querySelector('.monaco-editor textarea') ||
                      document.querySelector('#editor textarea') ||
                      document.querySelector('[data-mode-id] textarea');
    
    if (!codeEditor) return null;
    
    const code = codeEditor.value || '';
    const language = detectLanguage(code) || extractLanguageFromUI();
    
    return {
      id: Date.now() + Math.random(), // Simple unique ID
      platform: 'leetcode',
      title: title,
      difficulty: difficulty,
      language: language,
      code: code,
      url: window.location.href,
      timestamp: Date.now()
    };
  }
  
  function extractLanguageFromUI() {
    // Try to extract language from the language selector
    const languageButton = document.querySelector('[id*="headlessui-listbox-button"]') ||
                          document.querySelector('.ant-select-selection-item') ||
                          document.querySelector('[data-cy="lang-select"]');
    
    if (languageButton) {
      const langText = languageButton.textContent.toLowerCase();
      if (langText.includes('python')) return 'python';
      if (langText.includes('javascript')) return 'javascript';
      if (langText.includes('java')) return 'java';
      if (langText.includes('c++')) return 'cpp';
      if (langText.includes('c#')) return 'csharp';
      if (langText.includes('go')) return 'go';
    }
    
    return 'unknown';
  }
  
})();

// GeeksforGeeks content script

(function() {
  'use strict';
  
  let lastSubmissionId = null;
  
  // Initialize GFG monitoring
  init();
  
  function init() {
    console.log('GeeksforGeeks to GitHub extension loaded');
    
    // Monitor for successful submissions
    observeSubmissions();
    
    // Monitor URL changes
    let currentUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== currentUrl) {
        currentUrl = window.location.href;
        setTimeout(observeSubmissions, 1000);
      }
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
  }
  
  function observeSubmissions() {
    // Look for GFG submission success indicators
    const checkSubmission = debounce(() => {
      const successElements = [
        '.problems_submit_result',
        '.ui.success.message',
        '.congratulations',
        '[class*="success"]',
        '.accepted'
      ];
      
      for (const selector of successElements) {
        const element = document.querySelector(selector);
        if (element) {
          const text = element.textContent.toLowerCase();
          if (text.includes('correct') || text.includes('accepted') || text.includes('success')) {
            handleSuccessfulSubmission();
            break;
          }
        }
      }
      
      // Also check for specific GFG success messages
      const allElements = document.querySelectorAll('*');
      for (const element of allElements) {
        const text = element.textContent.toLowerCase();
        if (text.includes('problem solved successfully') || 
            text.includes('congratulations') ||
            text.includes('all test cases passed')) {
          handleSuccessfulSubmission();
          break;
        }
      }
    }, 2000);
    
    // Monitor the submission area
    const submissionArea = document.querySelector('.problems_wrapper') || 
                          document.querySelector('.ide_wrapper') ||
                          document.body;
    
    const submissionObserver = new MutationObserver(checkSubmission);
    submissionObserver.observe(submissionArea, {
      childList: true,
      subtree: true,
      characterData: true
    });
    
    // Initial check
    setTimeout(checkSubmission, 1000);
  }
  
  async function handleSuccessfulSubmission() {
    try {
      const settings = await chrome.storage.sync.get(['gfgEnabled']);
      if (settings.gfgEnabled === false) return;
      
      const submissionData = await extractSubmissionData();
      if (submissionData && submissionData.id !== lastSubmissionId) {
        lastSubmissionId = submissionData.id;
        
        // Send to background script
        chrome.runtime.sendMessage({
          action: 'submitSolution',
          data: submissionData
        });
        
        console.log('GFG submission captured:', submissionData.title);
      }
    } catch (error) {
      console.error('Failed to handle GFG submission:', error);
    }
  }
  
  async function extractSubmissionData() {
    // Extract problem title
    const titleElement = document.querySelector('.problems_header_content__title') ||
                        document.querySelector('.problem-title') ||
                        document.querySelector('h1') ||
                        document.querySelector('.header_content h1');
    
    if (!titleElement) return null;
    
    const title = extractProblemTitle(titleElement.textContent);
    
    // Extract difficulty (GFG uses different difficulty indicators)
    const difficultyElement = document.querySelector('.difficulty') ||
                             document.querySelector('[class*="difficulty"]') ||
                             document.querySelector('.problems_header_content__tags span');
    
    const difficulty = difficultyElement ? getDifficulty(difficultyElement.textContent) : 'Unknown';
    
    // Extract code from GFG editor
    const codeEditor = document.querySelector('#editor textarea') ||
                      document.querySelector('.ace_text-input') ||
                      document.querySelector('[class*="ace_editor"] textarea') ||
                      document.querySelector('.monaco-editor textarea');
    
    if (!codeEditor) {
      // Try to get code from ace editor
      const aceEditor = document.querySelector('.ace_editor');
      if (aceEditor && window.ace) {
        const editor = window.ace.edit(aceEditor);
        const code = editor.getValue();
        const language = detectLanguage(code) || extractLanguageFromGFG();
        
        return {
          id: Date.now() + Math.random(),
          platform: 'gfg',
          title: title,
          difficulty: difficulty,
          language: language,
          code: code,
          url: window.location.href,
          timestamp: Date.now()
        };
      }
      return null;
    }
    
    const code = codeEditor.value || '';
    const language = detectLanguage(code) || extractLanguageFromGFG();
    
    return {
      id: Date.now() + Math.random(),
      platform: 'gfg',
      title: title,
      difficulty: difficulty,
      language: language,
      code: code,
      url: window.location.href,
      timestamp: Date.now()
    };
  }
  
  function extractLanguageFromGFG() {
    // Try to extract language from GFG language selector
    const languageSelector = document.querySelector('#gfg_language_dropdown') ||
                           document.querySelector('.language-selector') ||
                           document.querySelector('[class*="language"] select');
    
    if (languageSelector) {
      const selectedOption = languageSelector.querySelector('option:checked') ||
                           languageSelector.querySelector('.selected');
      
      if (selectedOption) {
        const langText = selectedOption.textContent.toLowerCase();
        if (langText.includes('python')) return 'python';
        if (langText.includes('java')) return 'java';
        if (langText.includes('c++')) return 'cpp';
        if (langText.includes('javascript')) return 'javascript';
        if (langText.includes('c#')) return 'csharp';
      }
    }
    
    // Check URL for language hints
    const url = window.location.href.toLowerCase();
    if (url.includes('python')) return 'python';
    if (url.includes('java')) return 'java';
    if (url.includes('cpp')) return 'cpp';
    
    return 'unknown';
  }
  
})();