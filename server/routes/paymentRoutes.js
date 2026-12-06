const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/my', verifyToken, verifyRole(['tenant']), paymentController.getTenantPayments);
router.post('/upload', verifyToken, verifyRole(['tenant']), paymentController.uploadProof);
router.get('/', verifyToken, verifyRole(['admin']), paymentController.getAllPayments);
router.put('/:id/verify', verifyToken, verifyRole(['admin']), paymentController.verifyPayment);
router.post('/', verifyToken, verifyRole(['admin']), paymentController.createPayment);

module.exports = router;