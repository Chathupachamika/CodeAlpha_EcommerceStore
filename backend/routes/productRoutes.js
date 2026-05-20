const router = require('express').Router();
const { getAll, getFeatured, getOne, getRelated, create, update, remove } = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/featured', getFeatured);
router.get('/', getAll);
router.get('/:id', getOne);
router.get('/:id/related', getRelated);
router.post('/', protect, adminOnly, create);
router.put('/:id', protect, adminOnly, update);
router.delete('/:id', protect, adminOnly, remove);

module.exports = router;
