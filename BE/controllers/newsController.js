const newsService = require('../services/newsService');

exports.getNews = async (req, res) => {
  try {
    const result = await newsService.getAllNews(req.query);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.getNewsById = async (req, res) => {
  try {
    const result = await newsService.getNewsById(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'News not found' });

    if (result.slug && req.params.id !== result.slug) {
      return res.status(200).json({ success: true, redirect: true, slug: result.slug, data: result });
    }

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.createNews = async (req, res) => {
  try {
    const news = await newsService.createNews(req.body);
    res.status(201).json({ success: true, data: news });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: messages });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.updateNews = async (req, res) => {
  try {
    const news = await newsService.updateNews(req.params.id, req.body);
    if (!news) return res.status(404).json({ success: false, message: 'News not found' });
    res.status(200).json({ success: true, data: news });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    const deleted = await newsService.deleteNews(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'News not found' });
    res.status(200).json({ success: true, message: 'News deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

exports.getTopTags = async (req, res) => {
  try {
    const tags = await newsService.getTopTags();
    res.status(200).json({ success: true, data: tags });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
