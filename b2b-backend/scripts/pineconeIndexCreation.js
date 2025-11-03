const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function createIndex() {
  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  try {
    await pinecone.createIndex({
      name: process.env.PINECONE_INDEX_NAME,
      dimension: 1024, // llama-text-embed-v2-index dimension
      metric: 'cosine',
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1', // Choose your region
        },
      },
    });
    console.log('Index created successfully');
  } catch (error) {
    console.error('Error creating index:', error);
  }
}

createIndex();
// NOTE: This  script is used to create a Pinecone index for storing embeddings. It is a one time setup script.
// Make sure to run this script only once to avoid duplicate index creation.