const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, userController.updateProfile);
router.get('/', protect, admin, userController.getUsers);
router.delete('/:id', protect, admin, userController.deleteUser);

module.exports = router;
