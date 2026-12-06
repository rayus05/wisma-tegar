const express = require('express');
const router = express.Router();
const leaseController = require('../controllers/leaseController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.post('/', verifyToken, verifyRole(['admin']), leaseController.createLease);
router.put('/:id/end', verifyToken, verifyRole(['admin']), leaseController.endLease);
router.get('/', verifyToken, verifyRole(['admin']), leaseController.getAllLeases);
router.get('/my', verifyToken, verifyRole(['tenant']), leaseController.getMyLease);

module.exports = router;