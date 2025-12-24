const router = require('express').Router();
const {g_authenticate } = require('../middleware/g_middleware');

const controller = require('../controllers/billing.controller');

router.use(g_authenticate);

router.post('/buy', controller.buyTokens);

module.exports = router;
