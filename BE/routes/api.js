const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

router.use('/auth', require('./auth'));
router.use('/news', require('./news'));
router.use('/categories', require('./categories'));
router.use('/users', require('./users'));
router.use('/upload', require('./upload'));

module.exports = router;
