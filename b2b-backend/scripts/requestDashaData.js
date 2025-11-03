const axios = require('axios');
const readline = require('readline');

// Replace with desired coordinates
const latitude = 28.6139;    // Example: New Delhi
const longitude = 77.2090;

// Setup CLI to accept API token
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter your AstroRaag API token: ', async (apiToken) => {
  const url = 'https://app.astroraag.com/api/dasha-data';

  try {
    const response = await axios.post(url, {
      id: 53,
      latitude,
      longitude,
      language: 'english'
    }, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('API Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error calling the API:', error.response?.data || error.message, error.response.status);
  } finally {
    rl.close();
  }
});
