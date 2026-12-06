const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/', verifyToken, verifyRole(['admin']), statsController.getDashboardStats);

module.exports = router;