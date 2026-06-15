/**
 * Migrate 50 news articles from Atlas (cipher43) → local technews
 * Usage: ATLAS_URI="mongodb+srv://..." node scripts/migrate-from-atlas.js
 */

const mongoose = require('mongoose');

const ATLAS_URI = process.env.ATLAS_URI;
const LOCAL_URI = process.env.LOCAL_URI || 'mongodb://localhost:27017/cryptonews';

if (!ATLAS_URI) {
  console.error('Missing ATLAS_URI. Run with: ATLAS_URI="mongodb+srv://..." node scripts/migrate-from-atlas.js');
  process.exit(1);
}

// Candidate collection names to probe
const CANDIDATE_COLLECTIONS = ['posts', 'news', 'articles', 'blogs'];

async function findNewsCollection(db) {
  const collections = await db.listCollections().toArray();
  const names = collections.map(c => c.name);
  console.log('Collections found:', names);

  for (const candidate of CANDIDATE_COLLECTIONS) {
    if (names.includes(candidate)) return candidate;
  }
  // Fallback: pick the collection with most docs
  let best = { name: null, count: 0 };
  for (const name of names) {
    const count = await db.collection(name).countDocuments();
    if (count > best.count) best = { name, count };
  }
  return best.name;
}

function mapToLocalSchema(doc) {
  return {
    title: doc.title || doc.heading || 'Untitled',
    slug: doc.slug || undefined,
    excerpt: doc.excerpt || doc.summary || doc.description || '',
    content: doc.content || doc.body || doc.text || '',
    image: doc.image || doc.thumbnail || doc.coverImage || doc.featuredImage || 'https://via.placeholder.com/800x400',
    author: doc.author?.name || doc.author || doc.authorName || 'Admin',
    authorImage: doc.author?.image || doc.authorImage || '',
    category: doc.category?.name || doc.category || doc.categoryName || 'Market Analysis',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    isTrending: doc.isTrending || doc.trending || false,
    views: doc.views || doc.viewCount || 0,
    readTime: doc.readTime || doc.read_time || '5 min',
    status: doc.status === 'published' || doc.published ? 'published' : 'draft',
    publishedAt: doc.publishedAt || doc.createdAt || new Date(),
    createdAt: doc.createdAt || new Date(),
    updatedAt: doc.updatedAt || new Date(),
  };
}

async function migrate() {
  console.log('Connecting to Atlas...');
  const atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();

  console.log('Connecting to local MongoDB...');
  const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();

  try {
    const atlasDb = atlasConn.db;
    const collectionName = await findNewsCollection(atlasDb);

    if (!collectionName) {
      console.error('Could not find a news collection on Atlas.');
      return;
    }

    console.log(`Using collection: "${collectionName}"`);
    const sourceDocs = await atlasDb.collection(collectionName)
      .find({ status: 'published' })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    console.log(`Fetched ${sourceDocs.length} documents from Atlas.`);

    if (sourceDocs.length === 0) {
      // Try without status filter
      const all = await atlasDb.collection(collectionName)
        .find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();
      sourceDocs.push(...all);
      console.log(`Retried without filter: ${sourceDocs.length} documents.`);
    }

    const localCollection = localConn.db.collection('news');

    let inserted = 0;
    let skipped = 0;

    for (const doc of sourceDocs) {
      const mapped = mapToLocalSchema(doc);

      // Skip if slug already exists
      if (mapped.slug) {
        const exists = await localCollection.findOne({ slug: mapped.slug });
        if (exists) { skipped++; continue; }
      }

      // Generate unique slug if missing
      if (!mapped.slug) {
        const base = mapped.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .slice(0, 80);
        mapped.slug = `${base}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      }

      await localCollection.insertOne(mapped);
      inserted++;
      process.stdout.write(`\rInserted: ${inserted}/${sourceDocs.length}`);
    }

    console.log(`\nDone. Inserted: ${inserted}, Skipped (duplicate slug): ${skipped}`);
  } finally {
    await atlasConn.close();
    await localConn.close();
  }
}

migrate().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
