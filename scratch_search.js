const fs = require('fs');
const file = 'src/components/app-view.js';
const lines = fs.readFileSync(file, 'utf8').split('\n');

const patterns = ['startTraffic', 'TrafficParticle', 'renderStartLoop', '_onCardPlaced', 'income-tick'];

patterns.forEach(pat => {
  console.log(`=== Matches for "${pat}" ===`);
  lines.forEach((line, idx) => {
    if (line.includes(pat)) {
      console.log(`${idx + 1}: ${line.trim()}`);
    }
  });
});
