import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');

// 1. Load the valid audio files from audioMap.js
const mapPath = path.join(ROOT, 'src', 'utils', 'audioMap.js');
if (!fs.existsSync(mapPath)) {
  console.error("❌ audioMap.js not found. Cannot clean.");
  process.exit(1);
}

const mapContent = fs.readFileSync(mapPath, 'utf8');
const validFiles = new Set();
const regex = /\/assets\/audio\/([^"']+)/g;
let match;

while ((match = regex.exec(mapContent)) !== null) {
  validFiles.add(match[1]); // match[1] is just the filename
}

console.log(`\n🔍 Found ${validFiles.size} valid audio files in audioMap.js`);

// 2. Read the directory and delete anything not in validFiles
if (!fs.existsSync(AUDIO_DIR)) {
  console.log("No audio directory to clean.");
  process.exit(0);
}

const files = fs.readdirSync(AUDIO_DIR);
let deletedCount = 0;
let keptCount = 0;

for (const file of files) {
  if (file.endsWith('.mp3')) {
    if (!validFiles.has(file)) {
      const filePath = path.join(AUDIO_DIR, file);
      try {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Deleted old file: ${file}`);
        deletedCount++;
      } catch (err) {
        console.error(`Failed to delete ${file}:`, err);
      }
    } else {
      keptCount++;
    }
  }
}

console.log(`\n✅ Cleanup complete!`);
console.log(`   Kept: ${keptCount} files`);
console.log(`   Deleted: ${deletedCount} unused files\n`);
