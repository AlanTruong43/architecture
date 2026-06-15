require('dotenv').config();
const mongoose = require('mongoose');
const https = require('https');
const xml2js = require('xml2js');

const News = require('../models/News');

const RSS_FEEDS = [
  'https://genk.vn/rss/home.rss',
  'https://genk.vn/rss/tin-moi-nhat.rss',
];

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.8',
  'Referer': 'https://genk.vn/',
};

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: HEADERS }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function extractImage(html) {
  const match = html.match(/src="([^"]+\.(jpg|jpeg|png|webp)[^"]*)"/i);
  return match ? match[1] : 'https://via.placeholder.com/800x400';
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

function guessCategory(title = '', desc = '') {
  const text = (title + ' ' + desc).toLowerCase();
  if (/samsung|iphone|xiaomi|oppo|vivo|realme|pixel|điện thoại|smartphone|màn hình gập/.test(text)) return 'Mobile';
  if (/laptop|macbook|cpu|gpu|intel|amd|nvidia|ram|ssd|pc|gaming/.test(text)) return 'Hardware';
  if (/ai|trí tuệ nhân tạo|chatgpt|gemini|llm|openai|deepmind/.test(text)) return 'AI & Machine Learning';
  if (/hack|bảo mật|virus|malware|ransomware|lỗ hổng|tấn công mạng/.test(text)) return 'Cybersecurity';
  if (/app|ứng dụng|android|ios|google play|app store/.test(text)) return 'Software';
  if (/internet|mạng|5g|wifi|băng thông|đường truyền/.test(text)) return 'Cloud Computing';
  if (/startup|khởi nghiệp|đầu tư|quỹ|tỷ đô/.test(text)) return 'Startups';
  return 'Technology';
}

function estimateReadTime(text) {
  const words = text.split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min`;
}

function toSlug(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

async function fetchFeed(url) {
  console.log(`Fetching: ${url}`);
  const xml = await fetchURL(url);
  const result = await xml2js.parseStringPromise(xml, { explicitArray: false, trim: true });
  const items = result?.rss?.channel?.item || [];
  return Array.isArray(items) ? items : [items];
}

async function main() {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cryptonews';
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');

  const allItems = [];
  const seenLinks = new Set();

  for (const feed of RSS_FEEDS) {
    try {
      const items = await fetchFeed(feed);
      for (const item of items) {
        const link = item.link || '';
        if (!seenLinks.has(link)) {
          seenLinks.add(link);
          allItems.push(item);
        }
      }
    } catch (e) {
      console.error(`Failed to fetch ${feed}:`, e.message);
    }
    if (allItems.length >= 50) break;
  }

  const items = allItems.slice(0, 50);
  console.log(`Processing ${items.length} articles...`);

  let inserted = 0;
  let skipped = 0;

  for (const item of items) {
    const title = item.title?._?.trim() || item.title?.trim() || '';
    if (!title) { skipped++; continue; }

    const descRaw = item.description?._?.trim() || item.description?.trim() || '';
    const image = extractImage(descRaw);
    const excerpt = stripHtml(descRaw).slice(0, 300);
    const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();
    const category = guessCategory(title, excerpt);
    const slug = toSlug(title) + '-' + Date.now() + Math.floor(Math.random() * 1000);

    const doc = {
      title,
      slug,
      excerpt,
      content: descRaw || excerpt,
      image,
      author: 'GenK',
      category,
      tags: [],
      isTrending: false,
      views: 0,
      readTime: estimateReadTime(excerpt),
      status: 'published',
      publishedAt: pubDate,
    };

    try {
      await News.create(doc);
      inserted++;
      console.log(`[${inserted}] ${title.slice(0, 60)}`);
    } catch (e) {
      if (e.code === 11000) {
        skipped++;
      } else {
        console.error(`Error inserting "${title.slice(0, 40)}":`, e.message);
        skipped++;
      }
    }
  }

  console.log(`\nDone. Inserted: ${inserted}, Skipped: ${skipped}`);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
