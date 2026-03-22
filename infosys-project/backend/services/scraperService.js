const logger = require('../utils/logger');

let puppeteer;
try {
  puppeteer = require('puppeteer');
} catch (e) {
  logger.warn('Puppeteer not available, scraper will use fallback data');
}

const scrapeJobs = async (query, location = '') => {
  // Try Puppeteer scraping first
  if (puppeteer) {
    try {
      return await scrapeLinkedInJobs(query, location);
    } catch (error) {
      logger.error('Puppeteer scraping failed, using fallback:', error.message);
      return generateFallbackJobs(query, location);
    }
  }

  return generateFallbackJobs(query, location);
};

const scrapeLinkedInJobs = async (query, location) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  try {
    const page = await browser.newPage();

    await page.setUserAgent(
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    const searchQuery = encodeURIComponent(query);
    const searchLocation = encodeURIComponent(location || 'India');
    const url = `https://www.linkedin.com/jobs/search/?keywords=${searchQuery}&location=${searchLocation}&trk=public_jobs_jobs-search-bar_search-submit`;

    logger.info(`Scraping LinkedIn jobs: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait for job cards to load
    await page.waitForSelector('.jobs-search__results-list li', { timeout: 10000 }).catch(() => {
      logger.warn('Job cards selector not found, trying alternative');
    });

    // Extract job data
    const jobs = await page.evaluate(() => {
      const jobCards = document.querySelectorAll(
        '.jobs-search__results-list li, .job-search-card'
      );
      const results = [];

      jobCards.forEach((card, idx) => {
        if (idx >= 20) return; // Limit to 20 jobs

        const titleEl = card.querySelector(
          '.base-search-card__title, h3.base-search-card__title, .job-search-card__title'
        );
        const companyEl = card.querySelector(
          '.base-search-card__subtitle, h4.base-search-card__subtitle, .job-search-card__company-name'
        );
        const locationEl = card.querySelector(
          '.job-search-card__location, .base-search-card__metadata'
        );
        const linkEl = card.querySelector('a.base-card__full-link, a');

        if (titleEl) {
          results.push({
            title: titleEl.textContent.trim(),
            company: companyEl ? companyEl.textContent.trim() : 'Unknown Company',
            location: locationEl ? locationEl.textContent.trim() : 'Not specified',
            url: linkEl ? linkEl.href : '',
            source: 'linkedin',
          });
        }
      });

      return results;
    });

    logger.info(`Scraped ${jobs.length} jobs from LinkedIn`);
    return jobs;
  } finally {
    await browser.close();
  }
};

const generateFallbackJobs = (query, location) => {
  const lowerQuery = query.toLowerCase();
  const loc = location || 'Remote';

  const jobTemplates = [
    {
      title: `Senior ${query} Developer`,
      company: 'TechCorp Solutions',
      location: loc,
      description: `We are looking for an experienced ${query} developer to join our team. You will be responsible for designing, developing, and maintaining ${query}-based applications.`,
      url: `https://example.com/jobs/senior-${lowerQuery.replace(/\s+/g, '-')}-developer`,
      source: 'fallback',
      skills: [lowerQuery, 'problem-solving', 'communication', 'git'],
    },
    {
      title: `${query} Full Stack Engineer`,
      company: 'InnovateTech',
      location: loc,
      description: `Join our engineering team as a full stack developer with expertise in ${query}. Build scalable web applications and mentor junior developers.`,
      url: `https://example.com/jobs/${lowerQuery.replace(/\s+/g, '-')}-fullstack`,
      source: 'fallback',
      skills: [lowerQuery, 'full-stack', 'api', 'database'],
    },
    {
      title: `Junior ${query} Developer`,
      company: 'StartupHub Inc',
      location: loc,
      description: `Great opportunity for entry-level developers with ${query} skills. We provide mentorship and growth opportunities.`,
      url: `https://example.com/jobs/junior-${lowerQuery.replace(/\s+/g, '-')}`,
      source: 'fallback',
      skills: [lowerQuery, 'html', 'css', 'teamwork'],
    },
    {
      title: `${query} Team Lead`,
      company: 'Enterprise Systems Ltd',
      location: loc,
      description: `Lead a team of ${query} developers. Drive technical decisions and ensure code quality. 5+ years experience required.`,
      url: `https://example.com/jobs/${lowerQuery.replace(/\s+/g, '-')}-lead`,
      source: 'fallback',
      skills: [lowerQuery, 'leadership', 'architecture', 'agile'],
    },
    {
      title: `${query} / Cloud Engineer`,
      company: 'CloudFirst Technologies',
      location: loc,
      description: `Combine your ${query} skills with cloud technologies. AWS, Azure, or GCP experience is a plus.`,
      url: `https://example.com/jobs/${lowerQuery.replace(/\s+/g, '-')}-cloud`,
      source: 'fallback',
      skills: [lowerQuery, 'aws', 'docker', 'kubernetes'],
    },
    {
      title: `${query} Software Architect`,
      company: 'ArchDesign Corp',
      location: loc,
      description: `Design and architect large-scale ${query} systems. Work with stakeholders to translate business requirements into technical solutions.`,
      url: `https://example.com/jobs/${lowerQuery.replace(/\s+/g, '-')}-architect`,
      source: 'fallback',
      skills: [lowerQuery, 'architecture', 'system-design', 'microservices'],
    },
    {
      title: `${query} DevOps Engineer`,
      company: 'Rapid Deploy Inc',
      location: loc,
      description: `Bridge the gap between development and operations. Strong ${query} background with CI/CD experience required.`,
      url: `https://example.com/jobs/${lowerQuery.replace(/\s+/g, '-')}-devops`,
      source: 'fallback',
      skills: [lowerQuery, 'ci/cd', 'docker', 'linux'],
    },
    {
      title: `Remote ${query} Developer`,
      company: 'Global Remote Tech',
      location: 'Remote',
      description: `Fully remote position for ${query} developers. Flexible hours, competitive salary, and great benefits.`,
      url: `https://example.com/jobs/remote-${lowerQuery.replace(/\s+/g, '-')}`,
      source: 'fallback',
      skills: [lowerQuery, 'remote', 'communication', 'self-management'],
    },
  ];

  logger.info(`Generated ${jobTemplates.length} fallback jobs for query: ${query}`);
  return jobTemplates;
};

module.exports = { scrapeJobs };
