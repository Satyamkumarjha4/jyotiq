const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const controller = require('../controllers/token.controller');

router.use(authenticate);

router.get('/balance', controller.getBalance);
router.post('/use', controller.useTokens);

module.exports = router;
