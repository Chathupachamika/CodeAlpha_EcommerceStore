const router = require('express').Router();
const { create, getMine, getAll, updateStatus } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, create);
router.get('/mine', protect, getMine);
router.get('/', protect, adminOnly, getAll);
router.put('/:id/status', protect, adminOnly, updateStatus);

module.exports = router;
