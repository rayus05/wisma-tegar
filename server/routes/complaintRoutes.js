const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.post('/', verifyToken, verifyRole(['tenant']), complaintController.createComplaint);
router.get('/my', verifyToken, verifyRole(['tenant']), complaintController.getTenantComplaints);
router.get('/', verifyToken, verifyRole(['admin']), complaintController.getAllComplaints);
router.put('/:id/status', verifyToken, verifyRole(['admin']), complaintController.updateStatus);

module.exports = router;