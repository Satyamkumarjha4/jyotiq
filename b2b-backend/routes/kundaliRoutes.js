const express = require('express');
const router = express.Router();
const kundaliService = require('../services/kundaliService');
const { authenticate } = require('../middleware/auth');

router.post('/generate', authenticate, async (req, res) => {
  try {
    const { dateOfBirth, timeOfBirth, placeOfBirth } = req.body;
    
    if (!dateOfBirth || !timeOfBirth || !placeOfBirth) {
      return res.status(400).json({ error: 'Missing required birth details' });
    }
    
    const kundali = await kundaliService.generateKundali(req.user.id, {
      dateOfBirth,
      timeOfBirth,
      placeOfBirth
    });
    
    res.json(kundali);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/user', authenticate, async (req, res) => {
  try {
    const kundali = await Kundali.findOne({ userId: req.user.id });
    if (!kundali) {
      return res.status(404).json({ error: 'Kundali not found' });
    }
    res.json(kundali);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;