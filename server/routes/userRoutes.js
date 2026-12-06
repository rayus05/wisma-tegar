const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, verifyRole } = require('../middleware/auth');

router.get('/tenants', verifyToken, verifyRole(['admin']), userController.getTenants);
router.post('/tenants', verifyToken, verifyRole(['admin']), userController.createTenant);
router.put('/tenants/:id', verifyToken, verifyRole(['admin']), userController.updateTenant);
router.delete('/tenants/:id', verifyToken, verifyRole(['admin']), userController.deleteTenant);

module.exports = router;