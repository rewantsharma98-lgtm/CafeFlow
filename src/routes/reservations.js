const express = require('express');
const router = express.Router();
const rc = require('../controllers/reservationController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, rc.getMyReservations);
router.get('/book', isAuthenticated, rc.getBook);
router.post('/book', isAuthenticated, rc.postBook);
router.post('/cancel', isAuthenticated, rc.cancelReservation);

module.exports = router;
