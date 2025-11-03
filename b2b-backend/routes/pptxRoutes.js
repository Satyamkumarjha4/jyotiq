const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { processPptxFolder, extractPptxContent } = require('../processPptxFolder');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.PPTX_FOLDER_PATH || './pptx-files';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pptx' || ext === '.ppt') {
      cb(null, true);
    } else {
      cb(new Error('Only PowerPoint files are allowed'));
    }
  }
});

// Route to upload and process PowerPoint files
router.post('/upload', upload.array('files'), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    // Process the folder after upload
    await processPptxFolder();
    
    res.json({ 
      message: 'Files uploaded and processing started',
      files: req.files.map(f => f.filename)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Route to get processing status
router.get('/status', async (req, res) => {
  try {
    const uploadPath = process.env.PPTX_FOLDER_PATH || './pptx-files';
    const files = await fs.readdir(uploadPath);
    const pptFiles = files.filter(file => 
      file.toLowerCase().endsWith('.pptx') || file.toLowerCase().endsWith('.ppt')
    );
    
    res.json({
      totalFiles: pptFiles.length,
      files: pptFiles
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;