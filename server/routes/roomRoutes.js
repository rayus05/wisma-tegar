const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/', verifyToken, roomController.getAllRooms);
router.post('/', verifyToken, verifyRole(['admin']), roomController.createRoom);
router.put('/:id', verifyToken, verifyRole(['admin']), roomController.updateRoom);
router.delete('/:id', verifyToken, verifyRole(['admin']), roomController.deleteRoom);

module.exports = router;