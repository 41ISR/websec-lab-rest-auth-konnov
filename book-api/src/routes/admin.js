const express = require('express');
const { getAllUsers, deleteUser } = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

const router = express.Router();

// Все маршруты админа требуют аутентификации и роли admin
router.use(authenticate);
router.use(checkRole('admin'));

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);

module.exports = router;