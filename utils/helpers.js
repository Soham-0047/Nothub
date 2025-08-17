// Helper utility functions

export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function extractProblemTitle(text) {
  // Remove numbers, special characters, and extra spaces
  return text
    .replace(/^\d+\.\s*/, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectLanguage(code) {
  // Simple language detection based on syntax
  if (code.includes('def ') || code.includes('import ') || code.includes('print(')) {
    return 'python';
  } else if (code.includes('function ') || code.includes('console.log') || code.includes('let ') || code.includes('const ')) {
    return 'javascript';
  } else if (code.includes('public class') || code.includes('System.out.println')) {
    return 'java';
  } else if (code.includes('#include') || code.includes('cout <<')) {
    return 'cpp';
  } else if (code.includes('func ') && code.includes('fmt.Println')) {
    return 'go';
  }
  
  return 'unknown';
}

export function getDifficulty(text) {
  const lowerText = text.toLowerCase();
  if (lowerText.includes('easy')) return 'Easy';
  if (lowerText.includes('medium')) return 'Medium';
  if (lowerText.includes('hard')) return 'Hard';
  return 'Unknown';
}