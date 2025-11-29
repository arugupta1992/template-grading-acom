/* Template Grading Block */
/* Integrated from template-grading project */

import { searchTemplates, getComplexityColor } from '../../scripts/template-grading-service.js';

/**
 * Creates a template card element
 * @param {Object} template - Template data
 * @returns {HTMLElement}
 */
function createTemplateCard(template) {
  const card = document.createElement('a');
  card.className = 'template-grading-card';
  card.href = template.redirectionUrl;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';

  const colors = getComplexityColor(template.complexity);
  
  const ratio = template.width && template.height 
    ? (template.height / template.width) * 100 
    : 125;

  card.innerHTML = `
    <div class="template-grading-thumb" style="padding-top: ${ratio}%;">
      <img
        src="${template.thumbnail}"
        loading="lazy"
        decoding="async"
        alt="Template thumbnail"
      />
      <div class="template-grading-complexity" style="background: ${colors.bg}; color: ${colors.text}">
        ${template.complexity}
      </div>
    </div>
    <div class="template-grading-meta"></div>
    <div class="template-grading-cta-scrim" aria-hidden="true"></div>
    <div class="template-grading-cta-wrap">
      <button class="template-grading-cta-button" aria-label="Edit with AI Assistant">
        Edit with AI Assistant
      </button>
    </div>
  `;

  // Handle CTA button click
  const ctaButton = card.querySelector('.template-grading-cta-button');
  ctaButton.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(template.redirectionUrl, '_blank', 'noopener,noreferrer');
  });

  return card;
}

/**
 * Creates the template grid container
 * @returns {HTMLElement}
 */
function createTemplateGrid() {
  const grid = document.createElement('div');
  grid.className = 'template-grading-grid';
  return grid;
}

/**
 * Creates loading spinner
 * @returns {HTMLElement}
 */
function createLoadingSpinner() {
  const container = document.createElement('div');
  container.className = 'template-grading-loading';
  container.innerHTML = `
    <div class="template-grading-spinner"></div>
    <div class="template-grading-loading-text">Searching templates...</div>
  `;
  return container;
}

/**
 * Renders templates in the grid
 * @param {HTMLElement} grid - Grid container
 * @param {Array} templates - Array of template data
 */
function renderTemplates(grid, templates) {
  grid.innerHTML = '';
  
  if (templates.length === 0) {
    grid.innerHTML = '<div class="template-grading-empty">No templates found</div>';
    return;
  }

  templates.forEach((template) => {
    const item = document.createElement('div');
    item.className = 'template-grading-item';
    const card = createTemplateCard(template);
    item.appendChild(card);
    grid.appendChild(item);
  });
}

/**
 * Main decoration function
 * @param {HTMLElement} block - The block element to decorate
 */
export default async function decorate(block) {
  // Get query from block content or use default "invitation"
  const queryElement = block.querySelector('div');
  const query = queryElement?.textContent.trim() || 'invitation';
  
  // Clear the block
  block.innerHTML = '';
  
  // Create container
  const container = document.createElement('div');
  container.className = 'template-grading-container';
  
  // Add heading
  const heading = document.createElement('h2');
  heading.className = 'template-grading-heading';
  heading.textContent = `${query.charAt(0).toUpperCase() + query.slice(1)} Templates`;
  container.appendChild(heading);
  
  // Create and add grid
  const grid = createTemplateGrid();
  container.appendChild(grid);
  
  block.appendChild(container);
  
  // Show loading state
  const loading = createLoadingSpinner();
  grid.appendChild(loading);
  
  try {
    // Fetch templates
    const templates = await searchTemplates(query);
    
    // Remove loading spinner
    loading.remove();
    
    // Render templates
    renderTemplates(grid, templates);
  } catch (error) {
    console.error('Error loading templates:', error);
    grid.innerHTML = '<div class="template-grading-empty">Failed to load templates</div>';
  }
}

