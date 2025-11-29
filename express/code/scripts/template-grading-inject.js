let stylesInjected = false;

export function injectTemplateGradingStyles() {
  if (stylesInjected) return;
  
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (!useDev) return;
  
  console.log('🎨 Injecting Template Grading styles...');
  
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/express/code/blocks/template-grading/template-grading.css';
  document.head.appendChild(link);
  
  const style = document.createElement('style');
  style.textContent = `
    .template-x.dev-mode .icon-premium,
    .template-x.dev-mode .free-tag {
      display: none !important;
    }
    
    .template-x.dev-mode .complexity-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border-radius: 10px;
      font-size: 10px;
      font-weight: 800;
      padding: 5px 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      letter-spacing: 0.04em;
      z-index: 0 !important;
      text-transform: uppercase;
    }
    
    .template-x.dev-mode .complexity-badge.simple {
      background: #388E3C;
      color: #FFFFFF;
    }
    
    .template-x.dev-mode .complexity-badge.standard {
      background: #303F9F;
      color: #FFFFFF;
    }
    
    .template-x.dev-mode .complexity-badge.moderate {
      background: #F57C00;
      color: #FFFFFF;
    }
    
    .template-x.dev-mode .complexity-badge.advance {
      background: #212121;
      color: #FAFAFA;
    }
    
    .template-x,
    .template-x.dev-mode {
      z-index: auto !important;
    }
    
    .template-x-toolbar {
      position: sticky !important;
      top: 0 !important;
      z-index: 99999 !important;
      background: white;
    }
    
    .wrapper-functions {
      position: relative !important;
      z-index: 99999 !important;
    }
    
    .function-wrapper {
      position: relative !important;
      z-index: 99999 !important;
    }
    
    .function-wrapper.active {
      z-index: 999999 !important;
    }
    
    .function-wrapper .options-wrapper,
    .function-wrapper.active .options-wrapper {
      position: absolute !important;
      z-index: 9999999 !important;
      background: white !important;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15) !important;
    }
    
    .template-x-inner-wrapper {
      z-index: 1 !important;
    }
    
    .template-x.dev-mode .template-x-inner-wrapper {
      z-index: 1 !important;
    }
    
    .template-x .template,
    .template-x.dev-mode .template {
      z-index: auto !important;
    }
    
    .template-x .still-wrapper,
    .template-x.dev-mode .still-wrapper {
      z-index: auto !important;
    }
    
    .complexity-badge {
      z-index: 0 !important;
    }
    
    .template-x.dev-mode .complexity-badge {
      z-index: 0 !important;
    }
    
    body:has(.function-wrapper.active) .complexity-badge {
      opacity: 0 !important;
      transition: opacity 0.2s ease;
    }
    
    .template.hidden-by-complexity-filter {
      display: none !important;
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
    
    .template-x.dev-mode .template-x-inner-wrapper {
      /* column-width: 200px; */
      /* column-gap: 18px; */
      padding: 16px 24px;
    }
    
    .template-x.dev-mode .template-x-inner-wrapper > .template {
      break-inside: avoid;
      margin: 0 0 18px 0;
      display: inline-block;
      width: 100%;
      position: relative;
      border-radius: 16px;
      overflow: hidden;
      background: #fff;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
      transition: transform 0.4s ease, box-shadow 0.4s ease;
    }
    
    .template-x.dev-mode .template-x-inner-wrapper > .template:hover {
      transform: scale(1.09);
      z-index: 10;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.12);
    }
    
    .template-x.dev-mode .template img {
      width: 100%;
      height: auto;
      display: block;
    }
    
    .template-x.dev-mode .template .button-container {
      position: absolute;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%) translateY(6px);
      opacity: 0;
      transition: opacity 0.18s ease, transform 0.18s ease;
      z-index: 2;
    }
    
    .template-x.dev-mode .template:hover .button-container {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    
    .template-x.dev-mode .template .button {
      opacity: 0.90;
      padding: 10px 14px;
      border-radius: 100px;
      font-weight: 400;
      font-size: 12px;
      letter-spacing: 0.02em;
      color: #fff;
      background: linear-gradient(180deg, #8e2de2, #4a00e0);
      box-shadow: 0 4px 14px rgba(142, 45, 226, 0.35);
      border: 1px solid rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
    }
    
    .template-x.dev-mode .template::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.35), rgba(0,0,0,0));
      border-radius: 16px;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.18s ease;
      pointer-events: none;
    }
    
    .template-x.dev-mode .template:hover::before {
      opacity: 1;
    }
    
    @media (max-width: 900px) {
      .template-x.dev-mode .template-x-inner-wrapper {
        column-width: 160px;
        column-gap: 12px;
      }
    }
    
    @media (max-width: 600px) {
      .template-x.dev-mode .template-x-inner-wrapper {
        column-width: 140px;
        column-gap: 10px;
      }
    }
  `;
  document.head.appendChild(style);
  
  stylesInjected = true;
  console.log('✅ Template Grading styles injected');
}

function addComplexityBadges() {
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (!useDev) return;
  if (!window.templateComplexityMap) return;
  
  const templates = document.querySelectorAll('.template-x.dev-mode .template');
  let badgesAdded = 0;
  
  templates.forEach((template) => {
    if (template.querySelector('.complexity-badge')) return;
    
    const imageWrapper = template.querySelector('.still-wrapper .image-wrapper');
    if (!imageWrapper) return;
    
    const templateLink = template.closest('a') || template.querySelector('a');
    if (!templateLink) return;
    
    const href = templateLink.href || templateLink.getAttribute('href');
    if (!href) return;
    
    let templateId = null;
    
    const urnMatch = href.match(/urn:aaid:sc:VA6C2:[a-f0-9-]+/);
    if (urnMatch) {
      templateId = urnMatch[0];
    }
    
    if (!templateId) {
      try {
        const url = new URL(href);
        templateId = url.searchParams.get('templateId') || url.searchParams.get('id');
      } catch (e) {
      }
    }
    
    if (!templateId) return;
    
    const complexity = window.templateComplexityMap.get(templateId);
    
    if (!complexity) {
      console.warn('No complexity found for template:', templateId);
      return;
    }
    
    const badge = document.createElement('div');
    badge.className = `complexity-badge ${complexity.toLowerCase()}`;
    badge.textContent = complexity;
    
    imageWrapper.appendChild(badge);
    badgesAdded++;
  });
  
  if (badgesAdded > 0) {
    console.log(`🏷️ Added ${badgesAdded} complexity badge(s)`);
  }
}

export function markTemplateBlocksAsDev() {
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (!useDev) return;
  
  const templateBlocks = document.querySelectorAll('.template-x');
  let markedCount = 0;
  templateBlocks.forEach((block) => {
    if (!block.classList.contains('dev-mode')) {
      block.classList.add('dev-mode');
      markedCount++;
    }
  });
  
  if (markedCount > 0) {
    console.log(`🎨 Marked ${markedCount} template-x block(s) as dev-mode`);
  }
  
  setTimeout(() => {
    addComplexityBadges();
  }, 500);
}

function hookExistingComplexityFilters() {
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (!useDev) {
    console.log('❌ Not in dev mode, skipping filter hook');
    return;
  }
  
  console.log('🔍 Looking for existing premium filter wrapper...');
  
  const premiumWrapper = document.querySelector('.function-wrapper.function-premium');
  if (!premiumWrapper) {
    console.warn('⚠️ Could not find existing premium filter wrapper');
    console.log('Available function wrappers:', document.querySelectorAll('.function-wrapper'));
    return;
  }
  
  console.log('✅ Found premium wrapper');
  
  if (premiumWrapper.hasAttribute('data-complexity-hooked')) {
    console.log('ℹ️ Already hooked, skipping');
    return;
  }
  premiumWrapper.setAttribute('data-complexity-hooked', 'true');
  
  const optionsWrapper = premiumWrapper.querySelector('.options-wrapper');
  if (!optionsWrapper) {
    console.warn('⚠️ No options wrapper found');
    return;
  }
  
  const existingAllOption = Array.from(optionsWrapper.querySelectorAll('.option-button'))
    .find(btn => btn.textContent.trim().toLowerCase() === 'all' || btn.dataset.value === 'all');
  
  if (!existingAllOption) {
    console.log('➕ Adding "All" option to filter');
    const allOption = document.createElement('div');
    allOption.className = 'option-button';
    allOption.dataset.value = 'all';
    allOption.textContent = 'All';
    optionsWrapper.insertBefore(allOption, optionsWrapper.firstChild);
  }
  
  const optionButtons = optionsWrapper.querySelectorAll('.option-button');
  
  if (optionButtons.length === 0) {
    console.warn('⚠️ No option buttons found in premium filter');
    return;
  }
  
  console.log(`✅ Found ${optionButtons.length} option buttons`);
  
  const complexityMap = {
    'all': 'All',
    'simple': 'Simple',
    'standard': 'Standard',
    'moderate': 'Moderate',
    'advance': 'Advance',
    'remove': 'All'
  };
  
  optionButtons.forEach((option, index) => {
    const optionValue = option.dataset.value;
    const optionText = option.textContent.trim();
    console.log(`Button ${index + 1}: value="${optionValue}", text="${optionText}"`);
    
    const complexity = complexityMap[optionValue];
    
    if (!complexity) {
      console.warn(`No complexity mapping for value: ${optionValue}`);
      return;
    }
    
    console.log(`🔗 Hooking "${optionText}" to filter by: ${complexity}`);
    
    option.addEventListener('click', (e) => {
      console.log(`🖱️🖱️🖱️ CLICKED: ${optionText} (${complexity}) 🖱️🖱️🖱️`);
      console.log(`🔍 Event target:`, e.target);
      console.log(`🔍 Option element:`, option);
      
      window.currentComplexityFilter = complexity;
      
      const currentOption = premiumWrapper.querySelector('.current-option');
      if (currentOption) {
        currentOption.textContent = optionText;
        console.log(`✅ Updated button text to: ${optionText}`);
      }
      
      const buttonWrapper = premiumWrapper.querySelector('.button-wrapper');
      if (buttonWrapper) {
        buttonWrapper.classList.remove('active');
        console.log('✅ Removed active class from button wrapper');
      }
      
      const optionsWrapperElement = premiumWrapper.querySelector('.options-wrapper');
      if (optionsWrapperElement) {
        optionsWrapperElement.style.display = 'none';
        console.log('✅ Hid options wrapper');
        
        setTimeout(() => {
          optionsWrapperElement.style.display = '';
        }, 300);
      }
      
      premiumWrapper.classList.remove('active');
      console.log('✅ Closed dropdown');
      
      console.log(`⚡⚡⚡ EXECUTING FILTER FOR: ${complexity} ⚡⚡⚡`);
      
      if (complexity === 'All') {
        showAllTemplates();
      } else {
        filterTemplatesByComplexity(complexity);
      }
      
      let enforceCount = 0;
      const enforceInterval = setInterval(() => {
        enforceCount++;
        console.log(`🔄 Re-enforcing filter (${enforceCount}/5)...`);
        if (complexity === 'All') {
          showAllTemplates();
        } else {
          filterTemplatesByComplexity(complexity);
        }
        
        if (enforceCount >= 5) {
          clearInterval(enforceInterval);
          console.log('✅ Stopped re-enforcing filter');
        }
      }, 500);
    }, true);
  });
  
  console.log('🎛️ Successfully hooked into existing filter options!');
  
  setTimeout(() => {
    console.log('🔄 Setting "All" as default filter...');
    
    const allOption = Array.from(optionButtons).find(btn => 
      btn.dataset.value === 'all' || btn.textContent.trim().toLowerCase() === 'all'
    );
    
    if (allOption) {
      const currentOption = premiumWrapper.querySelector('.current-option');
      if (currentOption) {
        currentOption.textContent = 'All';
        console.log('✅ Set button text to "All"');
      }
      
      showAllTemplates();
      
      window.currentComplexityFilter = 'All';
      
      console.log('✅ Default filter set to "All"');
    } else {
      console.warn('⚠️ Could not find "All" option to set as default');
    }
  }, 1000);
}

function filterTemplatesByComplexity(complexity) {
  console.log('');
  console.log('═══════════════════════════════════════════');
  console.log('🎯🎯🎯 FILTERING TEMPLATES TO:', complexity);
  console.log('═══════════════════════════════════════════');
  
  if (!window.templateComplexityMap) {
    console.error('❌ No templateComplexityMap found!');
    return;
  }
  
  console.log('📊 Total templates in map:', window.templateComplexityMap.size);
  console.log('📋 Map contents:', Array.from(window.templateComplexityMap.entries()).slice(0, 3));
  
  let templates = document.querySelectorAll('.template-x .template');
  
  console.log('📦 Found templates:', templates.length);
  
  if (templates.length === 0) {
    console.error('❌ No templates found on page!');
    return;
  }
  
  let hiddenCount = 0;
  let shownCount = 0;
  let noIdCount = 0;
  
  templates.forEach((template, index) => {
    let templateLink = template.closest('a.template-card');
    if (!templateLink) {
      templateLink = template.querySelector('a.template-card');
    }
    if (!templateLink) {
      templateLink = template.closest('a');
    }
    if (!templateLink) {
      templateLink = template.querySelector('a');
    }
    
    if (!templateLink) {
      console.warn(`Template ${index}: No link found`);
      noIdCount++;
      template.style.display = '';
      return;
    }
    
    const href = templateLink.href || templateLink.getAttribute('href') || '';
    
    if (!href) {
      console.warn(`Template ${index}: No href found`);
      noIdCount++;
      template.style.display = '';
      return;
    }
    
    const urnMatch = href.match(/urn:aaid:sc:VA6C2:[a-f0-9-]+/);
    if (!urnMatch) {
      console.warn(`Template ${index}: No URN in href:`, href.substring(0, 80));
      noIdCount++;
      template.style.display = '';
      return;
    }
    
    const templateId = urnMatch[0];
    const templateComplexity = window.templateComplexityMap.get(templateId);
    
    if (!templateComplexity) {
      console.warn(`Template ${index}: No complexity for ID:`, templateId.substring(0, 40));
      noIdCount++;
      template.style.display = '';
      return;
    }
    
    if (templateComplexity === complexity) {
      // template.style.display = 'block';
      template.style.opacity = '1';
      template.style.visibility = 'visible';
      template.classList.remove('hidden-by-complexity-filter');
      shownCount++;
      if (index < 3) {
        console.log(`✅ Showing template ${index}: ${templateId.substring(0, 30)} - ${templateComplexity}`);
      }
    } else {
      template.style.display = 'none';
      template.style.opacity = '0';
      template.style.visibility = 'hidden';
      template.classList.add('hidden-by-complexity-filter');
      hiddenCount++;
      if (index < 3) {
        console.log(`❌ Hiding template ${index}: ${templateId.substring(0, 30)} - ${templateComplexity}`);
      }
    }
  });
  
  console.log('');
  console.log('═══════════════════════════════════════════');
  console.log(`✅✅✅ FILTER COMPLETE: ${complexity}`);
  console.log(`📊 SHOWN: ${shownCount} | HIDDEN: ${hiddenCount} | NO MATCH: ${noIdCount}`);
  console.log('═══════════════════════════════════════════');
  console.log('');
  
  if (shownCount === 0 && hiddenCount === 0) {
    console.error('❌❌❌ NO TEMPLATES WERE FILTERED! Check if IDs match.');
    console.log('Debug: First template structure:', templates[0]?.outerHTML.substring(0, 200));
  }
  
  setTimeout(() => {
    const actuallyVisible = Array.from(templates).filter(t => {
      const style = window.getComputedStyle(t);
      return style.display !== 'none';
    }).length;
    console.log(`🔍 VERIFICATION: ${actuallyVisible} templates are actually visible in DOM`);
    if (actuallyVisible !== shownCount) {
      console.error(`⚠️⚠️⚠️ MISMATCH! Expected ${shownCount} but ${actuallyVisible} are visible!`);
      console.error('Something is overriding our display properties!');
    }
  }, 100);
}

function showAllTemplates() {
  let templates = document.querySelectorAll('.template-x .template');
  
  console.log('🔍 Showing all templates:', templates.length);
  
  if (templates.length === 0) {
    console.error('❌ No templates found to show!');
    return;
  }
  
  templates.forEach((template) => {
    // template.style.display = 'block';
    template.style.opacity = '1';
    template.style.visibility = 'visible';
    template.classList.remove('hidden-by-complexity-filter');
  });
  
  console.log('✅ All templates now visible');
  
  setTimeout(() => {
    const visibleCount = Array.from(templates).filter(t => {
      const computed = window.getComputedStyle(t);
      return computed.display !== 'none';
    }).length;
    console.log(`✅ Verified: ${visibleCount} templates are actually visible`);
  }, 100);
}

export function initTemplateGrading() {
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (!useDev) return;
  
  console.log('🚀 Initializing Template Grading Integration with dev=true');
  
  injectTemplateGradingStyles();
  
  setTimeout(() => {
    markTemplateBlocksAsDev();
  }, 100);
  
  setTimeout(() => {
    hookExistingComplexityFilters();
  }, 1500);
  
  let debounceTimer;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      markTemplateBlocksAsDev();
      addComplexityBadges();
      hookExistingComplexityFilters();
    }, 500);
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}
