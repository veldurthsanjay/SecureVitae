import fs from 'fs';
import path from 'path';

// Define the variables to generate programmatic pages
const ROLES = [
  'react-developer',
  'python-developer',
  'full-stack-engineer',
  'frontend-developer',
  'backend-engineer',
  'data-scientist',
  'devops-engineer',
  'product-manager',
  'ui-ux-designer',
  'hr-manager'
];

const LOCATIONS = [
  'bangalore',
  'mumbai',
  'hyderabad',
  'pune',
  'delhi-ncr',
  'chennai',
  'remote-india'
];

const BASE_URL = 'https://securevitae.in';

console.log('Generating Sitemap for Programmatic SEO...');

let sitemapContent = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

// Add core pages
const corePages = [
  '/',
  '/login',
  '/signup',
  '/privacy',
  '/terms',
  '/contact'
];

corePages.forEach(page => {
  sitemapContent += `
  <url>
    <loc>${BASE_URL}${page}</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`;
});

// Generate SEO combinations
let seoPageCount = 0;
ROLES.forEach(role => {
  LOCATIONS.forEach(location => {
    sitemapContent += `
  <url>
    <loc>${BASE_URL}/jobs/${role}/${location}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
    seoPageCount++;
  });
});

sitemapContent += `\n</urlset>`;

// Write to public directory so it's accessible at securevitae.in/sitemap.xml
const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir);
}

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapContent);

console.log(`✅ Successfully generated sitemap.xml with ${corePages.length} core pages and ${seoPageCount} programmatic SEO pages.`);
