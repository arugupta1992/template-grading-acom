/* global _satellite */
/* eslint-disable no-underscore-dangle */
import { getLibs } from './utils.js';
import BlockMediator from './block-mediator.min.js';
import { memoize } from './utils/hofs.js';

let getConfig;

// supported by content api
const supportedLanguages = [
  'ar-SA',
  'cs-CZ',
  'da-DK',
  'de-DE',
  'es-ES',
  'el-GR',
  'en-US',
  'fi-FI',
  'fil-PH',
  'fr-FR',
  'hi-IN',
  'id-ID',
  'it-IT',
  'i-DEFAULT',
  'ja-JP',
  'ko-KR',
  'MS-MY',
  'nb-NO',
  'nl-NL',
  'pl-PL',
  'pt-BR',
  'ro-RO',
  'ru-RU',
  'sv-SE',
  'th-TH',
  'tr-TR',
  'uk-UA',
  'vi-VN',
  'zh-Hant-TW',
  'zh-Hans-CN',
];

function extractFilterTerms(input) {
  if (!input || typeof input !== 'string') {
    return [];
  }
  return input
    .split('AND')
    .map((t) => t
      .trim()
      .toLowerCase());
}

function extractLangs(locales) {
  return locales.toLowerCase().split(' or ').map((l) => l.trim());
}

function extractRegions(locales) {
  return extractLangs(locales).map((l) => (l === 'en' ? 'ZZ' : l.toUpperCase()));
}

function formatFilterString(filters) {
  const {
    animated,
    locales,
    behaviors,
    premium,
    tasks,
    topics,
  } = filters;
  let str = '';
  if (premium && premium !== 'all') {
    // Complexity level filtering: simple, standard, moderate, advance
    const complexityLevels = ['simple', 'standard', 'moderate', 'advance'];
    const premiumLower = premium.toLowerCase();
    if (complexityLevels.includes(premiumLower)) {
      str += `&filters=complexityLevel==${premiumLower}`;
    } else {
      // Backward compatibility with old premium/free logic
      str += `&filters=licensingCategory==${premiumLower === 'false' ? 'free' : 'premium'}`;
    }
  }
  if (animated && animated !== 'all' && !behaviors) {
    str += `&filters=behaviors==${animated.toLowerCase() === 'false' ? 'still' : 'animated'}`;
  }
  if (behaviors) {
    extractFilterTerms(behaviors).forEach((behavior) => {
      str += `&filters=behaviors==${behavior.split(',').map((b) => b.trim()).join(',')}`;
    });
  }
  extractFilterTerms(tasks).forEach((task) => {
    str += `&filters=pages.task.name==${task.split(',').map((t) => t.trim()).join(',')}`;
  });
  extractFilterTerms(topics).forEach((topic) => {
    str += `&filters=topics==${topic.split(',').map((t) => t.trim()).join(',')}`;
  });
  // locale needs backward compatibility with old api
  const confLocales = getConfig().locales;
  if (locales) {
    const langFilter = extractLangs(locales)
      .map((l) => confLocales[l === 'en' ? '' : l]?.ietf)
      .filter((l) => supportedLanguages.includes(l))
      .join(',');
    if (langFilter) str += `&filters=language==${langFilter}`;

    // No Region Filter as template region tagging is still inconsistent.
    // We still have Region Boosting via x-express-pref-region-code header
    // const regionFilter = extractRegions(locales).join(',');
    // if (regionFilter) str += `&filters=applicableRegions==${regionFilter}`;
  }

  return str;
}

export function generateSearchId() {
  // todo: follow up with Linh on ID generation rules. Also refer to wiki: https://wiki.corp.adobe.com/pages/viewpage.action?pageId=2833614476
  return Math.floor(100000 + Math.random() * 900000);
}

export function gatherPageImpression(searchProps) {
  const { filters } = searchProps;
  const usp = new URLSearchParams(window.location.search);

  let statusFilter = 'all';
  if (filters.premium && filters.premium !== 'all') {
    const complexityLevels = ['simple', 'standard', 'moderate', 'advance'];
    const premiumLower = filters.premium.toLowerCase();
    if (complexityLevels.includes(premiumLower)) {
      statusFilter = premiumLower;
    } else {
      // Backward compatibility with old premium/free logic
      statusFilter = premiumLower === 'false' ? 'free' : 'premium';
    }
  }

  let typeFilter = 'all';
  if (filters.animated && filters.animated !== 'all') {
    typeFilter = filters.animated.toLowerCase() === 'false' ? 'still' : 'animted';
  }

  const impressionEventPayload = {
    category: 'templates',
    custom_ui_location: 'seo',
    collection: usp.get('tasksx') || filters.tasks || 'all-templates',
    collection_path: window.location.pathname,
    type_filter: typeFilter,
    status_filter: statusFilter,
  };

  return impressionEventPayload;
}

export function updateImpressionCache(newVals) {
  BlockMediator.set('templateSearchSpecs', {
    ...BlockMediator.get('templateSearchSpecs'),
    ...newVals,
  });
}

function cleanPayload(impression, eventType) {
  if (eventType === 'search-inspire') {
    delete impression.content_id;
    delete impression.keyword_rank;
    delete impression.prefix_query;
    delete impression.result_count;

    if (impression.search_type === 'adjust-filter') {
      delete impression.suggestion_list_shown;
    }
  }

  if (eventType === 'view-search-result') {
    delete impression.content_id;
    delete impression.keyword_rank;
    delete impression.prefix_query;
    delete impression.suggestion_list_shown;
  }

  if (eventType === 'select-template') {
    delete impression.keyword_rank;
    delete impression.prefix_query;
    delete impression.suggestion_list_shown;
  }
  return impression;
}

function safelyFireAnalyticsEvent(event) {
  // eslint-disable-next-line no-underscore-dangle
  if (window._satellite?.track) {
    event();
  } else {
    window.addEventListener('alloy_sendEvent', () => {
      event();
    }, { once: true });
  }
}

// trackSearch action logs a new search ID each time if an existing one isn't provided.
export function trackSearch(eventName, searchID = generateSearchId()) {
  updateImpressionCache({
    event_name: eventName,
    search_id: searchID,
  });

  // eslint-disable-next-line no-undef
  const impression = cleanPayload(structuredClone(BlockMediator.get('templateSearchSpecs')), eventName);
  if (!impression.custom_ui_location) impression.custom_ui_location = 'seo';
  function fireEvent() {
    _satellite.track('event', {
      xdm: {},
      data: {
        eventType: 'web.webinteraction.linkClicks',
        web: {
          webInteraction: {
            name: eventName,
            linkClicks: { value: 1 },
            type: 'other',
          },
        },
        _adobe_corpnew: { digitalData: { page: { pageInfo: impression } } },
      },
    });
  }
  safelyFireAnalyticsEvent(fireEvent);
  // todo: also send the search ID to a separate event. Ask Linh Nguyen.
}

const memoizedFetch = memoize((url, headers) => fetch(url, headers)
  .then((r) => (r.ok ? r.json() : null)), { ttl: 30 * 1000 });

async function fetchSearchUrl({
  limit,
  start,
  filters,
  sort,
  q,
  collectionId,
}) {
  const base = 'https://www.adobe.com/express-search-api-v3';
  const collectionIdParam = `collectionId=${collectionId}`;
  const queryType = 'search';
  const queryParam = `&queryType=${queryType}`;
  const filterStr = formatFilterString(filters);
  const limitParam = limit || limit === 0 ? `&limit=${limit}` : '';
  const startParam = start ? `&start=${start}` : '';
  const sortParam = {
    'Most Relevant': '',
    'Most Viewed': '&orderBy=-remixCount',
    'Rare & Original': '&orderBy=remixCount',
    'Newest to Oldest': '&orderBy=-createDate',
    'Oldest to Newest': '&orderBy=createDate',
  }[sort] || sort || '';
  const qParam = q && q !== '{{q}}' ? `&q=${q}` : '';
  // workaround to prevent akamai prod cache pollution causing cors issues in aem envs
  const envParam = new URL(base).host === window.location.host ? '' : '&ax-env=stage';
  const url = encodeURI(
    `${base}?${collectionIdParam}${queryParam}${qParam}${limitParam}${startParam}${sortParam}${filterStr}${envParam}`,
  );

  const langs = extractLangs(filters.locales);
  if (langs.length === 0) {
    return memoizedFetch(url);
  }

  const headers = {};
  const prefLang = getConfig().locales?.[langs[0] === 'en' ? '' : langs[0]]?.ietf;
  const [prefRegion] = extractRegions(filters.locales);
  headers['x-express-pref-region-code'] = prefRegion; // Region Boosting
  if (prefLang && supportedLanguages.includes(prefLang)) {
    headers['x-express-pref-lang'] = prefLang; // Language Boosting
  }

  const res = await memoizedFetch(url, { headers });
  if (!res) return res;
  if (langs.length > 1 && supportedLanguages.includes(prefLang)) {
    // a template can have many regions but only 1 language, so we group by language
    res.items = [
      ...res.items.filter(({ language }) => language === prefLang),
      ...res.items.filter(({ language }) => language !== prefLang)];
  }
  return res;
}

async function getFallbackMsg(tasks = '') {
  const { replaceKey } = await import(`${getLibs()}/features/placeholders.js`);
  const fallbackTextTemplate = tasks && tasks !== "''" ? await replaceKey('templates-fallback-with-tasks', getConfig()) : await replaceKey('templates-fallback-without-tasks', getConfig());

  if (fallbackTextTemplate) {
    return tasks ? fallbackTextTemplate.replaceAll('{{tasks}}', tasks.toString()) : fallbackTextTemplate;
  }

  return `Sorry we couldn't find any results for what you searched for, try some of these popular ${
    tasks ? ` ${tasks.toString()} ` : ''}templates instead.`;
}

async function fetchTemplatesNoToolbar(props) {
  const { filters, limit } = props;
  const langs = extractLangs(filters.locales);
  if (langs.length <= 1) {
    return { response: await fetchSearchUrl(props) };
  }
  const [prefLangPromise, backupLangPromise] = [
    fetchSearchUrl({
      ...props,
      filters: {
        ...filters,
        locales: langs[0],
      },
    }),
    fetchSearchUrl({
      ...props,
      filters: {
        ...filters,
        locales: langs.slice(1).join(' or '),
      },
    })];
  const prefLangRes = await prefLangPromise;
  if (!prefLangRes) return { response: prefLangRes };
  if (prefLangRes.items?.length >= limit) return { response: prefLangRes };

  const backupLangRes = await backupLangPromise;
  const dedup = (items) => {
    const [set, arr] = [new Set(), []];
    items.forEach((item) => {
      if (!set.has(item.id)) {
        set.add(item.id);
        arr.push(item);
      }
    });
    return arr;
  };
  const mergedItems = dedup([...prefLangRes.items, ...backupLangRes.items])
    .slice(0, limit);
  return {
    response: {
      metadata: {
        totalHits: mergedItems.length,
        start: '0',
        limit,
      },
      items: mergedItems,
    },
  };
}

async function fetchTemplatesWithToolbar(props) {
  let response = await fetchSearchUrl(props);

  if (response?.metadata?.totalHits > 0) {
    return { response };
  }
  const { filters: { tasks, locales } } = props;
  if (tasks) {
    response = await fetchSearchUrl({ ...props, filters: { tasks, locales, premium: 'false' }, q: '' });
    if (response?.metadata?.totalHits > 0) {
      return { response, fallbackMsg: await getFallbackMsg(tasks) };
    }
  }
  response = await fetchSearchUrl({ ...props, filters: { locales, premium: 'false' }, q: '' });
  if (response?.metadata?.totalHits > 0) {
    return { response, fallbackMsg: await getFallbackMsg() };
  }
  // ultimate fallback in case no fallback locale is authored
  response = await fetchSearchUrl({ ...props, filters: {}, q: '' });
  return { response, fallbackMsg: await getFallbackMsg() };
}

function isValidBehaviors(behaviors) {
  const collectivelyExhausiveBehaviors = ['animated', 'video', 'still'];
  return behaviors.some((b) => collectivelyExhausiveBehaviors.includes(b))
        && (!behaviors.includes('still') || !(behaviors.includes('video') || behaviors.includes('animated')));
}

export function isValidTemplate(template) {
  return !!(template.status === 'approved'
      && template.customLinks?.branchUrl
      && (template.assetType === 'Webpage_Template' || template.pages?.[0]?.rendition?.image?.thumbnail?.componentId)
      && template._links?.['http://ns.adobe.com/adobecloud/rel/rendition']?.href?.replace
      && template._links?.['http://ns.adobe.com/adobecloud/rel/component']?.href?.replace
      && isValidBehaviors(template.behaviors));
}

export async function fetchTemplatesCategoryCount(props, tasks) {
  const res = await fetchSearchUrl({
    ...props,
    limit: 0,
    filters: {
      ...props.filters,
      tasks,
    },
  });
  return res?.metadata?.totalHits || 0;
}

export async function fetchTemplates(props) {
  ({ getConfig } = await import(`${getLibs()}/utils/utils.js`));
  
  // Check for ?dev=true parameter to use template-grading API
  const urlParams = new URLSearchParams(window.location.search);
  const useDev = urlParams.get('dev') === 'true';
  
  if (useDev) {
    console.log('🎨 Using Template Grading API with dev=true');
    // Use template-grading API
    const { searchTemplates } = await import('./template-grading-service.js');
    
    // Get query from props or use default "invitation"
    const query = props.filters?.tasks?.replace(/[()]/g, '') || 'invitation';
    console.log('📝 Query extracted:', query);
    
    // Initialize global complexity map for dev mode
    if (!window.templateComplexityMap) {
      window.templateComplexityMap = new Map();
    }
    
    try {
      console.log('🔄 Fetching templates from template-grading API...');
      const templates = await searchTemplates(query);
      console.log('✅ Received templates:', templates.length);
      
      if (!templates || templates.length === 0) {
        console.warn('⚠️ No templates returned from API');
        return { response: null, fallbackMsg: 'No templates found' };
      }
      
      // Convert template-grading format to expected format with ALL required properties
      const convertedItems = templates.map((template, index) => {
        // Store complexity in global map for later badge injection
        if (window.templateComplexityMap) {
          window.templateComplexityMap.set(template.id, template.complexity);
        }
        
        return {
          id: template.id,
          title: `${query} Template ${index + 1}`,
          status: 'approved', // Required by isValidTemplate
          branchURL: template.redirectionUrl,
          customLinks: {
            branchUrl: template.redirectionUrl, // Required by isValidTemplate
          },
          assetType: 'Webpage_Template', // Required by isValidTemplate
          behaviors: ['still'], // Required by isValidTemplate - static templates
          _links: {
            // Required by isValidTemplate
            'http://ns.adobe.com/adobecloud/rel/rendition': {
              href: template.thumbnail,
              replace: () => template.thumbnail, // Add replace method
            },
            'http://ns.adobe.com/adobecloud/rel/component': {
              href: template.thumbnail,
              replace: () => template.thumbnail, // Add replace method
            },
          },
          pages: [{
            rendition: {
              image: {
                thumbnail: {
                  componentId: template.id,
                  href: template.thumbnail,
                },
              },
            },
          }],
          rendition: {
            href: template.thumbnail,
          },
          licensingCategory: 'free', // Always free in dev mode - no premium icons
          metadata: {
            complexity: template.complexity,
          },
          // Add dimensions for proper rendering
          width: template.width || 800,
          height: template.height || 1000,
        };
      });
      
      console.log('✅ Converted items:', convertedItems.length);
      console.log('📋 First converted item sample:', {
        id: convertedItems[0]?.id,
        status: convertedItems[0]?.status,
        hasCustomLinks: !!convertedItems[0]?.customLinks?.branchUrl,
        hasLinks: !!convertedItems[0]?._links,
        assetType: convertedItems[0]?.assetType,
        behaviors: convertedItems[0]?.behaviors,
      });
      
      // Ensure props has placeholderFormat for template-x rendering
      if (!props.placeholderFormat || !Array.isArray(props.placeholderFormat)) {
        console.log('⚙️ Setting default placeholderFormat: [800, 1000]');
        props.placeholderFormat = [800, 1000]; // Default portrait format
      }
      
      return {
        response: {
          metadata: {
            totalHits: convertedItems.length,
          },
          items: convertedItems,
        },
        fallbackMsg: null,
      };
    } catch (error) {
      console.error('❌ Failed to fetch from template-grading API:', error);
      console.error('Error details:', error.message, error.stack);
      return { response: null, fallbackMsg: 'Failed to load templates' };
    }
  }
  
  // Default behavior
  // api rejects 10000+
  const start = parseInt(props.start, 10);
  if (Number.isInteger(start) && start > 9999) {
    return { response: null, fallbackMsg: await getFallbackMsg() };
  }
  // different strategies w/o toolBar
  if (props.toolBar) return fetchTemplatesWithToolbar(props);
  return fetchTemplatesNoToolbar(props);
}
