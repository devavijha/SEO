// content.ts
export interface SEOData {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: string;
  h1Count: number;
  headings: { level: string; text: string }[];
  nodeCount: number;
  largeImages: number;
}

chrome.runtime.onMessage.addListener((request: any, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
  if (request.action === 'GET_SEO_DATA') {
    const data = extractSEOData();
    sendResponse(data);
  }
  return true; // Keep message channel open for async if needed
});

function extractSEOData(): SEOData {
  const title = document.title || '';
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
  
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
  const ogDescription = document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
  const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
  const twitterCard = document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') || '';

  const headingsNodes = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const headings = headingsNodes.map(h => ({
    level: h.tagName,
    text: h.textContent?.trim() || ''
  }));
  const h1Count = headings.filter(h => h.level === 'H1').length;

  const nodeCount = document.querySelectorAll('*').length;
  
  const images = Array.from(document.querySelectorAll('img'));
  const largeImages = images.filter(img => {
    // Basic heuristic: if it doesn't have dimensions explicitly set, or is visibly huge
    const width = img.getAttribute('width');
    const height = img.getAttribute('height');
    if (!width && !height) return true;
    if (parseInt(width || '0', 10) > 800 || parseInt(height || '0', 10) > 800) return true;
    return false;
  }).length;

  return {
    title,
    description,
    canonical,
    ogTitle,
    ogDescription,
    ogImage,
    twitterCard,
    h1Count,
    headings,
    nodeCount,
    largeImages
  };
}
