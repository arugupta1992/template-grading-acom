/* Template Grading Service */
/* Integrated from template-grading project */

/**
 * Template Item structure
 * @typedef {Object} TemplateItem
 * @property {string} id
 * @property {string} thumbnail
 * @property {string} redirectionUrl
 * @property {string} complexity - Simple, Standard, Moderate, Advance
 * @property {number} width
 * @property {number} height
 */

const API_BASE_URL = 'https://blue-devops-ffc.adobe.io/core/v1/templates/search';

/**
 * Maps grade from API to complexity level
 * @param {string} grade 
 * @returns {string}
 */
function mapGradeToComplexity(grade) {
  const gradeUpper = grade.toUpperCase();
  const gradeMap = {
    'SIMPLE': 'Simple',
    'STANDARD': 'Standard',
    'MODERATE': 'Moderate',
    'ADVANCE': 'Advance'
  };
  return gradeMap[gradeUpper] || 'Standard';
}

/**
 * Estimates dimensions for template card
 * @returns {{width: number, height: number}}
 */
function estimateDimensions() {
  const sizes = [
    { width: 800, height: 1000 },
    { width: 1200, height: 628 },
    { width: 1080, height: 1080 },
    { width: 600, height: 900 },
    { width: 900, height: 1200 },
    { width: 1920, height: 1080 },
  ];
  return sizes[Math.floor(Math.random() * sizes.length)];
}

/**
 * Searches templates by topic
 * @param {string} query - Search query (e.g., "invitation")
 * @returns {Promise<TemplateItem[]>}
 */
export async function searchTemplates(query) {
  try {
    const url = `${API_BASE_URL}?topic=${encodeURIComponent(query)}`;
    console.log('🌐 Fetching from:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    console.log('📡 Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API error response:', errorText);
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('📦 Raw API response:', data);

    if (!Array.isArray(data)) {
      console.error('❌ API response is not an array:', typeof data);
      return [];
    }

    const templates = data.map((item) => {
      const dimensions = estimateDimensions();
      return {
        id: item.id,
        thumbnail: item.thumbnailUrl,
        redirectionUrl: item.redirectionUrl,
        complexity: mapGradeToComplexity(item.grade),
        width: dimensions.width,
        height: dimensions.height,
      };
    });

    console.log('✅ Successfully processed', templates.length, 'templates');
    return templates;
  } catch (error) {
    console.error('❌ Failed to fetch templates:', error);
    console.error('❌ Error type:', error.name);
    console.error('❌ Error message:', error.message);
    if (error.stack) console.error('❌ Stack trace:', error.stack);
    return [];
  }
}

/**
 * Gets complexity badge color
 * @param {string} complexity 
 * @returns {{text: string, bg: string}}
 */
export function getComplexityColor(complexity) {
  switch (complexity) {
    case 'Simple':
      return { text: '#FFFFFF', bg: '#388E3C' };
    case 'Standard':
      return { text: '#FFFFFF', bg: '#303F9F' };
    case 'Moderate':
      return { text: '#FFFFFF', bg: '#F57C00' };
    case 'Advance':
      return { text: '#FAFAFA', bg: '#212121' };
    default:
      return { text: '#5f5f5f', bg: '#f5f5f5' };
  }
}

