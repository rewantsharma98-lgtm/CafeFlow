const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

router.get('/', blogController.getBlogList);
router.get('/:slug', blogController.getBlogPost);

module.exports = router;
