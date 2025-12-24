const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const controller = require('../controllers/billing.controller');

router.use(authenticate);

router.post('/buy', controller.buyTokens);

module.exports = router;
