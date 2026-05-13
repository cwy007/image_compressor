#!/usr/bin/env node

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const inputFile = process.argv[2];

if (!inputFile) {
  console.error('Usage: node compress-gif.js <input.gif> [output.gif]');
  process.exit(1);
}

if (!fs.existsSync(inputFile)) {
  console.error(`Error: File "${inputFile}" not found.`);
  process.exit(1);
}

const outputFile = process.argv[3] || path.join(
  path.dirname(inputFile),
  `${path.basename(inputFile, path.extname(inputFile))}-compressed.gif`
);

console.log(`Compressing ${inputFile}...`);

// Read input with `animated: true` so all frames are preserved
sharp(inputFile, {
    animated: true,
    limitInputPixels: false // Bypass pixel limit for large animated GIFs
  })
  .gif({
    effort: 1 // Effort for GIF compression, between 1 (fastest) and 10 (slowest). Set to 1 for speed.
  })
  .toFile(outputFile)
  .then(info => {
    const originalSize = fs.statSync(inputFile).size;
    console.log('Compression successful!');
    console.log(`Output: ${outputFile}`);
    console.log(`Original size: ${(originalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Compressed size: ${(info.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`Reduction: ${((1 - info.size / originalSize) * 100).toFixed(2)}%`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Error during compression:', err.message);
    process.exit(1);
  });