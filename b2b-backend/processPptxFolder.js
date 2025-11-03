// processPptxFolder.js
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { promisify } = require('util');
const AdmZip = require('adm-zip');
const { RawInputData } = require('./models');
const { processRawInput } = require('./services/processingService');
const { initGeminiApi } = require('./services/llmService');
require('dotenv').config();

// Monkey-patch the geminiApi.mjs module before it's loaded
// This will inject the API key directly when the module is loaded
const originalImport = global.require;
global.require = function(modulePath) {
  const result = originalImport(modulePath);
  
  // Check if we're loading the GoogleGenAI constructor
  if (modulePath === '@google/genai' && result.GoogleGenAI) {
    const originalGoogleGenAI = result.GoogleGenAI;
    
    // Replace the GoogleGenAI constructor with one that uses our API key
    result.GoogleGenAI = function(apiKey) {
      console.log('🔑 Intercepted GoogleGenAI initialization');
      // Use the API key from env vars instead of relying on Google credentials
      return new originalGoogleGenAI(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY);
    };
  }
  
  return result;
};

// Config
const FOLDER_PATH = process.env.PPTX_FOLDER_PATH || './pptx-files';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/astrology_db';
const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || '5'); // Number of slides to process in parallel
const WAIT_TIME_BETWEEN_BATCHES = parseInt(process.env.WAIT_TIME_BETWEEN_BATCHES || '5000'); // 5 seconds between batches to avoid API rate limits

// Promisify fs.readdir
const readdir = promisify(fs.readdir);

/**
 * Extracts text content from a PowerPoint file
 * @param {string} filePath - Path to the PPT/PPTX file
 * @returns {Promise<Array<string>>} - Array of text content from each slide
 */
async function extractPptxContent(filePath) {
  try {
    console.log(`Extracting content from: ${filePath}`);
    
    // PPTX files are just ZIP archives with XML content
    if (filePath.toLowerCase().endsWith('.pptx')) {
      return await extractFromPptx(filePath);
    } 
    // For older PPT files
    else if (filePath.toLowerCase().endsWith('.ppt')) {
      console.log('Warning: PPT format detected. This format has limited support.');
      return await extractFromPpt(filePath);
    }
    
    return [];
  } catch (error) {
    console.error(`Error extracting PowerPoint content: ${error.message}`);
    return [];
  }
}

/**
 * Extract text from PPTX file using AdmZip
 * @param {string} filePath - Path to the PPTX file
 * @returns {Promise<Array<string>>} - Array of text content from each slide
 */
async function extractFromPptx(filePath) {
  try {
    const zip = new AdmZip(filePath);
    const slideEntries = zip.getEntries().filter(entry => 
      entry.entryName.startsWith('ppt/slides/slide') && entry.entryName.endsWith('.xml')
    );
    
    // Sort slides by number
    slideEntries.sort((a, b) => {
      const numA = parseInt(a.entryName.match(/slide(\d+)\.xml/)[1]);
      const numB = parseInt(b.entryName.match(/slide(\d+)\.xml/)[1]);
      return numA - numB;
    });
    
    const slideContents = [];
    
    for (const entry of slideEntries) {
      const xmlContent = entry.getData().toString('utf8');
      
      // Extract text using regex (a simple approach)
      const textContent = xmlContent
        .replace(/<[^>]*>/g, ' ') // Remove XML tags
        .replace(/\s+/g, ' ')     // Normalize whitespace
        .trim();
      
      slideContents.push(textContent);
    }
    
    return slideContents;
  } catch (error) {
    console.error(`Error extracting from PPTX: ${error.message}`);
    return [];
  }
}

/**
 * Extract text from PPT file (more limited)
 * @param {string} filePath - Path to the PPT file
 * @returns {Promise<Array<string>>} - Array with a single entry containing file info
 */
async function extractFromPpt(filePath) {
  // PPT binary format is complex to parse directly
  // For this implementation, we'll just return a message about the limitation
  return [`This is a PPT file (${path.basename(filePath)}). The older PPT format has limited text extraction capabilities. Consider converting to PPTX format for better results.`];
}

/**
 * Process a single slide and save it to the database
 * @param {string} slideContent - Text content from the slide
 * @param {string} fileInfo - Information about the source file and slide
 * @returns {Promise<string>} - ID of the created RawInputData
 */
// Add these variables at the top after the config section:
let totalSlides = 0;
let processedSlides = 0;
let progressCallback = null;

// Modify the processSlide function to return results:
async function processSlide(slideContent, fileInfo) {
  try {
    if (!slideContent || slideContent.trim() === '') {
      console.log(`Skipping empty slide: ${fileInfo}`);
      processedSlides++;
      if (progressCallback) {
        progressCallback({
          processed: processedSlides,
          total: totalSlides,
          percentage: Math.round((processedSlides / totalSlides) * 100),
          currentSlide: fileInfo,
          status: 'skipped'
        });
      }
      return null;
    }
    
    console.log(`Processing slide: ${fileInfo}`);
    
    const contentWithMetadata = `
Source: ${fileInfo}

${slideContent}
    `.trim();
    
    const rawInput = new RawInputData({
      content: contentWithMetadata,
      processedStatus: 'pending',
      createdAt: new Date()
    });
    
    await rawInput.save();
    
    // Process the raw input immediately and get results
    const result = await processRawInput(rawInput._id);
    
    processedSlides++;
    if (progressCallback) {
      progressCallback({
        processed: processedSlides,
        total: totalSlides,
        percentage: Math.round((processedSlides / totalSlides) * 100),
        currentSlide: fileInfo,
        status: 'completed',
        result: result,
        rawContent: slideContent
      });
    }
    
    return { id: rawInput._id, result, rawContent: slideContent };
  } catch (error) {
    console.error(`Error processing slide: ${error.message}`);
    processedSlides++;
    if (progressCallback) {
      progressCallback({
        processed: processedSlides,
        total: totalSlides,
        percentage: Math.round((processedSlides / totalSlides) * 100),
        currentSlide: fileInfo,
        status: 'error',
        error: error.message
      });
    }
    return null;
  }
}


/**
 * Process a batch of raw inputs
 * @param {Array<string>} rawInputIds - Array of raw input IDs to process
 * @returns {Promise<void>}
 */
async function processRawInputBatch(rawInputIds) {
  const validIds = rawInputIds.filter(id => id !== null);
  
  if (validIds.length === 0) {
    return;
  }
  
  console.log(`Processing batch of ${validIds.length} inputs...`);
  
  // Process each raw input in parallel
  const results = await Promise.allSettled(
    validIds.map(id => processRawInput(id))
  );
  
  // Log results
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      console.log(`Successfully processed ${validIds[index]}: ${JSON.stringify(result.value)}`);
    } else {
      console.error(`Failed to process ${validIds[index]}: ${result.reason}`);
    }
  });
}

/**
 * Verify that GOOGLE_API_KEY or GEMINI_API_KEY is set in the environment
 * @returns {boolean} - Whether the API key is set
 */
function verifyApiKey() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('❌ ERROR: Neither GOOGLE_API_KEY nor GEMINI_API_KEY environment variable is set.');
    console.error('   Please set one of these API keys in your .env file.');
    return false;
  }
  
  console.log('✅ API Key found in environment variables');
  return true;
}

/**
 * Main function to process all PowerPoint files in a folder
 */
async function processPptxFolder(onProgress = null) {
 try {
   progressCallback = onProgress;
   
   if (!verifyApiKey()) {
     return;
   }
   
   // Connect to MongoDB
   console.log(`🔗 Connecting to MongoDB at ${MONGODB_URI}`);
   await mongoose.connect(MONGODB_URI);
   console.log('✅ Connected to MongoDB');
   
   // Initialize Gemini API with direct API key
   console.log('🤖 Initializing Gemini API...');
   if (process.env.GOOGLE_API_KEY) {
     process.env.GEMINI_API_KEY = process.env.GOOGLE_API_KEY;
   }
   await initGeminiApi();
   console.log('✅ Gemini API initialized');
   
   // Get all files in the folder
   console.log(`📁 Scanning folder: ${FOLDER_PATH}`);
   const files = await readdir(FOLDER_PATH);
   const pptFiles = files.filter(file => 
     file.toLowerCase().endsWith('.pptx') || file.toLowerCase().endsWith('.ppt')
   );
   
   console.log(`📊 Found ${pptFiles.length} PowerPoint files in ${FOLDER_PATH}`);
   
   if (pptFiles.length === 0) {
     console.log('⚠️ No PowerPoint files found. Exiting.');
     await mongoose.disconnect();
     return [];
   }
   
   // Calculate total slides first for progress tracking
   console.log('🔢 Calculating total slides...');
   totalSlides = 0;
   for (const file of pptFiles) {
     const filePath = path.join(FOLDER_PATH, file);
     const slideContents = await extractPptxContent(filePath);
     totalSlides += slideContents.length;
     console.log(`📄 ${file}: ${slideContents.length} slides`);
   }
   
   console.log(`🎯 Total slides to process: ${totalSlides}`);
   
   processedSlides = 0;
   const allResults = [];
   
   // Process each file and slide individually
   for (const file of pptFiles) {
     const filePath = path.join(FOLDER_PATH, file);
     console.log(`\n📖 Processing file: ${file}`);
     
     // Extract content from slides
     const slideContents = await extractPptxContent(filePath);
     console.log(`✂️ Extracted ${slideContents.length} slides from ${file}`);
     
     // Process slides one by one with progress tracking
     for (let i = 0; i < slideContents.length; i++) {
       const content = slideContents[i];
       const fileInfo = `${file} (Slide ${i + 1})`;
       
       console.log(`\n🔄 Processing: ${fileInfo}`);
       console.log(`📈 Progress: ${processedSlides + 1}/${totalSlides} (${Math.round(((processedSlides + 1) / totalSlides) * 100)}%)`);
       
       const result = await processSlide(content, fileInfo);
       if (result) {
         allResults.push({
           file,
           slide: i + 1,
           slideInfo: fileInfo,
           ...result
         });
         console.log(`✅ Successfully processed: ${fileInfo}`);
         console.log(`📝 Rules extracted: ${result.result?.rules?.length || 0}`);
         console.log(`🏗️ Frameworks extracted: ${result.result?.frameworks?.length || 0}`);
       } else {
         console.log(`⏭️ Skipped: ${fileInfo} (empty or error)`);
       }
       
       // Wait between slides to avoid API rate limits
       if (i < slideContents.length - 1 || file !== pptFiles[pptFiles.length - 1]) {
         console.log(`⏳ Waiting 2 seconds before next slide...`);
         await new Promise(resolve => setTimeout(resolve, 2000));
       }
     }
     
     console.log(`✅ Completed processing file: ${file}`);
   }
   
   console.log(`\n🎉 All PowerPoint files processed successfully!`);
   console.log(`📊 Total results: ${allResults.length}`);
   console.log(`📈 Success rate: ${Math.round((allResults.length / totalSlides) * 100)}%`);
   
   // Disconnect from MongoDB
   await mongoose.disconnect();
   console.log('🔌 Disconnected from MongoDB');
   
   return allResults;
   
 } catch (error) {
   console.error(`❌ Error in processPptxFolder: ${error.message}`);
   console.error('📍 Stack trace:', error.stack);
   
   // Send error progress update
   if (progressCallback) {
     progressCallback({
       processed: processedSlides,
       total: totalSlides,
       percentage: totalSlides > 0 ? Math.round((processedSlides / totalSlides) * 100) : 0,
       currentSlide: 'Error occurred',
       status: 'error',
       error: error.message
     });
   }
   
   // Ensure MongoDB connection is closed
   try {
     await mongoose.disconnect();
     console.log('🔌 Disconnected from MongoDB');
   } catch (disconnectError) {
     console.error(`❌ Error disconnecting from MongoDB: ${disconnectError.message}`);
   }
   
   throw error; // Re-throw instead of process.exit for better error handling in routes
 }
}

// Run the main function if this script is executed directly
if (require.main === module) {
  processPptxFolder()
    .then(() => {
      console.log('Script completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error(`Script failed: ${error.message}`);
      process.exit(1);
    });
} else {
  // Export for use as a module
  module.exports = {
    processPptxFolder,
    extractPptxContent
  };
}