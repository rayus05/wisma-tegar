const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/', verifyToken, announcementController.getAllAnnouncements);
router.post('/', verifyToken, verifyRole(['admin']), announcementController.createAnnouncement);
router.delete('/:id', verifyToken, verifyRole(['admin']), announcementController.deleteAnnouncement);

module.exports = router;