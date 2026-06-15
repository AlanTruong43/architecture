const slugify = require('./slugify');

// Simple slug generator - makes slug unique by appending counter
const generateUniqueSlug = async (Model, title, excludeId = null) => {
  const base = slugify(title);
  let slug = base;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Model.findOne(query);
    if (!existing) break;
    slug = `${base}-${counter++}`;
  }

  return slug;
};

module.exports = { generateUniqueSlug };
