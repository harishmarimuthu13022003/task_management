const config = require('../config');
const { ApiError } = require('../middlewares/error');

/**
 * Request task suggestions from Groq AI
 * @param {string} title - Task title
 * @param {string} [description=""] - Optional initial description
 * @returns {Promise<object>} suggested details { description, priority }
 */
let apiKeyIndex = 0;

/**
 * Retrieve the next Groq API key in a round‑robin fashion.
 * If no keys are configured, returns undefined.
 */

function getNextApiKey() {
  const keys = config.groq.apiKeys;
  if (!keys || keys.length === 0) return undefined;
  const key = keys[apiKeyIndex % keys.length];
  apiKeyIndex = (apiKeyIndex + 1) % keys.length;
  return key;
}

const getTaskSuggestions = async (title, description = '') => {
  // Try each API key in round‑robin order until a successful response or all keys exhausted
  const maxAttempts = (config.groq.apiKeys && config.groq.apiKeys.length) || 1;
  let attempt = 0;
  let lastError;

  while (attempt < maxAttempts) {
    const apiKey = getNextApiKey();
    // Fallback mock if no API key available
    if (!apiKey) {
      console.warn('No Groq API key configured. Using mock suggestions.');
      return generateMockSuggestion(title, description);
    }

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: config.groq.model || 'llama3-70b-8192',
          messages: [
            {
              role: 'system',
              content: `You are an AI task assistant. The user will provide a task title and optionally a partial description. Your job is to return a detailed, professional, structured description and suggest a priority level ('Low', 'Medium', 'High') for the task.
You must respond ONLY with a valid JSON object matching this schema:
{
  "description": "string (the proposed detailed description)",
  "priority": "Low" | "Medium" | "High"
}
Do not include any other text, markdown formatting or backticks outside the JSON. Return only the raw JSON string.`
            },
            {
              role: 'user',
              content: `Title: "${title}"\nDescription: "${description ? description.slice(0, 1000) : ''}"`
            }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        const status = response.status;
        // If quota exhausted or rate‑limited, try next key
        if (status === 429 || status === 403) {
          console.warn(`Groq key quota exceeded or forbidden (status ${status}). Trying next key...`);
          attempt++;
          lastError = new ApiError(status, `Groq API Error: ${errorText}`);
          continue;
        }
        throw new ApiError(status, `Groq API Error: ${errorText}`);
      }

      const result = await response.json();
      const contentText = result.choices[0].message.content;
      const parsedData = JSON.parse(contentText);
      let suggestedDescription = parsedData.description || description || 'No description generated.';
      if (suggestedDescription.length > 1000) {
        suggestedDescription = suggestedDescription.slice(0, 997) + '...';
      }
      return {
        description: suggestedDescription,
        priority: ['Low', 'Medium', 'High'].includes(parsedData.priority) ? parsedData.priority : 'Medium'
      };
    } catch (error) {
      console.error('Error fetching suggestions from Groq:', error);
      // Network timeout or other fetch error – try next key
      if (error.name === 'FetchError' || (error.message && error.message.includes('timed out'))) {
        console.warn('Fetch error or timeout, switching to next API key...');
        attempt++;
        lastError = error;
        continue;
      }
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(500, `AI Suggestion failed: ${error.message}`);
    }
  }

  // All keys failed – fallback to mock suggestion
  console.warn('All Groq API keys failed. Using mock suggestion.');
  return generateMockSuggestion(title, description);
};

// Helper to generate mock suggestion (same as previous fallback logic)
function generateMockSuggestion(title, description) {
  let suggestedPriority = 'Medium';
  let detailedDescription = `This is an AI-generated description for "${title}".\n\n`;

  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('bug') || lowerTitle.includes('error') || lowerTitle.includes('crash') || lowerTitle.includes('fix')) {
    suggestedPriority = 'High';
    detailedDescription += `Investigate and resolve the issues related to: ${title}. Verify stack traces, write test cases, and deploy a hotfix.`;
  } else if (lowerTitle.includes('clean') || lowerTitle.includes('refactor') || lowerTitle.includes('doc')) {
    suggestedPriority = 'Low';
    detailedDescription += `Perform maintenance task: ${title}. Keep codebase neat and properly documented.`;
  } else {
    detailedDescription += `Please review and complete the task: "${title}". Ensure to test behavior before concluding.`;
  }

  if (description) {
    const slicedDesc = description.slice(0, 500);
    detailedDescription += `\n\nOriginal notes: ${slicedDesc}`;
  }

  if (detailedDescription.length > 1000) {
    detailedDescription = detailedDescription.slice(0, 997) + '...';
  }

  return {
    description: detailedDescription,
    priority: suggestedPriority
  };
}

module.exports = {
  getTaskSuggestions
};
