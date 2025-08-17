export class GitHubAPI {
  constructor(token, repo) {
    this.token = token;
    this.repo = repo;
    this.baseUrl = 'https://api.github.com';
  }

  async uploadSolution(data) {
    const filePath = this.generateFilePath(data);
    const content = this.generateFileContent(data);
    
    try {
      // Check if file exists
      const existingFile = await this.getFile(filePath);
      
      const requestBody = {
        message: `Add solution: ${data.title}`,
        content: btoa(unescape(encodeURIComponent(content))),
        branch: 'main'
      };
      
      if (existingFile) {
        requestBody.sha = existingFile.sha;
        requestBody.message = `Update solution: ${data.title}`;
      }
      
      const response = await fetch(`${this.baseUrl}/repos/${this.repo}/contents/${filePath}`, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${this.token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify(requestBody)
      });
      
      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.statusText}`);
      }
      
      return await response.json();
      
    } catch (error) {
      console.error('Failed to upload to GitHub:', error);
      throw error;
    }
  }

  async getFile(path) {
    try {
      const response = await fetch(`${this.baseUrl}/repos/${this.repo}/contents/${path}`, {
        headers: {
          'Authorization': `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  generateFilePath(data) {
    const platform = data.platform;
    const difficulty = data.difficulty || 'Unknown';
    const title = this.sanitizeFileName(data.title);
    const extension = this.getFileExtension(data.language);
    
    return `${platform}/${difficulty}/${title}${extension}`;
  }

  generateFileContent(data) {
    const header = this.generateHeader(data);
    return `${header}\n\n${data.code}`;
  }

  generateHeader(data) {
    const platform = data.platform.charAt(0).toUpperCase() + data.platform.slice(1);
    
    return `/*
 * ${platform} Problem: ${data.title}
 * Difficulty: ${data.difficulty || 'Unknown'}
 * Language: ${data.language}
 * Submission Date: ${new Date().toLocaleDateString()}
 * ${data.url ? `Problem URL: ${data.url}` : ''}
 */`;
  }

  sanitizeFileName(title) {
    return title
      .replace(/[^a-zA-Z0-9\s\-_.]/g, '')
      .replace(/\s+/g, '-')
      .toLowerCase();
  }

  getFileExtension(language) {
    const extensions = {
      'javascript': '.js',
      'python': '.py',
      'python3': '.py',
      'java': '.java',
      'c++': '.cpp',
      'cpp': '.cpp',
      'c': '.c',
      'csharp': '.cs',
      'c#': '.cs',
      'go': '.go',
      'kotlin': '.kt',
      'swift': '.swift',
      'rust': '.rs',
      'php': '.php',
      'ruby': '.rb',
      'scala': '.scala',
      'typescript': '.ts',
      'dart': '.dart'
    };
    
    return extensions[language.toLowerCase()] || '.txt';
  }
}