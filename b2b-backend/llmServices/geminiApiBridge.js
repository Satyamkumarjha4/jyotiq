const { spawn } = require('child_process');
const path = require('path');

function callGeminiApi(prompt) {
  return new Promise((resolve, reject) => {
    const child = spawn('node', [path.join(__dirname, 'geminiApi.mjs'), prompt]);

    let output = '';
    child.stdout.on('data', (data) => (output += data.toString()));
    child.stderr.on('data', (err) => console.error('[Gemini Error]', err.toString()));
    child.on('close', () => resolve(output.trim()));
  });
}

module.exports = { callGeminiApi };