// Copy story panel images from brain artifact folder into public/assets/images folder
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_DIR = 'C:/Users/hp/.gemini/antigravity-ide/brain/723d9efd-4237-4d54-8a12-cdedb595a195';
const TARGET_DIR = path.join(__dirname, '../public/assets/images');

if (!fs.existsSync(TARGET_DIR)) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
}

// Clean old story images in target dir
const oldFiles = fs.readdirSync(TARGET_DIR);
oldFiles.forEach(file => {
  if (file.startsWith('story_panel_')) {
    fs.unlinkSync(path.join(TARGET_DIR, file));
    console.log(`Removed old image: ${file}`);
  }
});

const files = fs.readdirSync(SOURCE_DIR);
const storyImages = files
  .filter(f => f.startsWith('story_panel_') && f.endsWith('.png'))
  .sort();

console.log(`Found ${storyImages.length} story panel images.`);

storyImages.forEach((file, index) => {
  const src = path.join(SOURCE_DIR, file);
  const dest = path.join(TARGET_DIR, `story_panel_${index}.png`);
  fs.copyFileSync(src, dest);
  console.log(`Copied ${file} -> public/assets/images/story_panel_${index}.png`);
});

console.log('✅ All Rectangle story images successfully copied to public/assets/images!');
