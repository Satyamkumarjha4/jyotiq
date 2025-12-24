const router = require('express').Router();
const {g_authenticate } = require('../middleware/g_middleware');
const controller = require('../controllers/token.controller');

router.use(g_authenticate);

router.get('/balance', controller.getBalance);
router.post('/use', controller.useTokens);

module.exports = router;
 
