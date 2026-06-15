const News = require('../models/News');
const { generateUniqueSlug } = require('../utils/generateSlug');

exports.getAllNews = async (queryParams) => {
  const { category, isTrending, limit, search, page: pageQuery, sort, timeRange, tag, include_hidden } = queryParams;
  let query = {};

  if (tag) query.tags = tag;
  if (category) query.category = category;
  if (isTrending) query.isTrending = isTrending === 'true';

  if (timeRange) {
    const now = new Date();
    let startDate;
    if (timeRange === 'today') startDate = new Date(now.setHours(0, 0, 0, 0));
    else if (timeRange === 'week') startDate = new Date(now.setDate(now.getDate() - 7));
    else if (timeRange === 'month') startDate = new Date(now.setMonth(now.getMonth() - 1));
    if (startDate) query.createdAt = { $gte: startDate };
  }

  let searchConditions = null;
  if (search) {
    if (search.trim().startsWith('#')) {
      const tagQuery = search.trim().substring(1);
      if (tagQuery) searchConditions = [{ tags: { $regex: tagQuery, $options: 'i' } }];
    } else {
      searchConditions = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
  }

  const visibilityConditions = include_hidden !== 'true' ? [
    { status: 'published' },
    { status: 'scheduled', publishedAt: { $lte: new Date() } }
  ] : null;

  if (searchConditions && visibilityConditions) {
    query.$and = [{ $or: searchConditions }, { $or: visibilityConditions }];
  } else if (searchConditions) {
    query.$or = searchConditions;
  } else if (visibilityConditions) {
    query.$or = visibilityConditions;
  }

  let newsQuery = News.find(query);
  if (queryParams.include_content !== 'true') newsQuery = newsQuery.select('-content');

  if (sort === 'popular') newsQuery = newsQuery.sort({ views: -1 });
  else if (sort === 'oldest') newsQuery = newsQuery.sort({ createdAt: 1 });
  else newsQuery = newsQuery.sort({ createdAt: -1 });

  const page = parseInt(pageQuery, 10) || 1;
  const pageSize = parseInt(limit, 10) || 12;
  const skip = (page - 1) * pageSize;
  newsQuery = newsQuery.skip(skip).limit(pageSize);

  const results = await newsQuery;
  const total = await News.countDocuments(query);

  const data = results.map(item => ({
    ...item.toObject(),
    date: new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }));

  return { count: data.length, total, page, pages: Math.ceil(total / pageSize), data };
};

exports.getNewsById = async (idOrSlug) => {
  let news = null;
  if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) news = await News.findById(idOrSlug);
  if (!news) news = await News.findOne({ slug: idOrSlug });
  if (!news) return null;

  news.views += 1;
  await news.save();

  return { ...news.toObject(), date: new Date(news.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) };
};

exports.createNews = async (newsData) => {
  const slug = await generateUniqueSlug(News, newsData.title);
  return await News.create({ ...newsData, slug });
};

exports.updateNews = async (id, updateData) => {
  const news = await News.findById(id);
  if (!news) return null;
  if (updateData.title && updateData.title !== news.title) {
    updateData.slug = await generateUniqueSlug(News, updateData.title, news._id);
  }
  return await News.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
};

exports.deleteNews = async (id) => {
  const news = await News.findById(id);
  if (!news) return false;
  await news.deleteOne();
  return true;
};

exports.getTopTags = async () => {
  const tags = await News.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { _id: 0, tag: '$_id' } }
  ]);
  return tags.map(t => t.tag);
};
