const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { protect, admin, requirePermission } = require('../middleware/authMiddleware');

router.route('/')
  .get(newsController.getNews)
  .post(protect, admin, requirePermission('news'), newsController.createNews);

router.get('/tags', newsController.getTopTags);

router.route('/:id')
  .get(newsController.getNewsById)
  .put(protect, admin, requirePermission('news'), newsController.updateNews)
  .delete(protect, admin, requirePermission('news'), newsController.deleteNews);

module.exports = router;
