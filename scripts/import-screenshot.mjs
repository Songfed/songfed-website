// Prepares an app screenshot for the website: npm run screenshot -- path/to/screenshot.png feed
// The second word is the picture's name in src/lib/shots. Without it: track, the large one.
import sharp from "sharp";

const [file, name = "track"] = process.argv.slice(2);
const info = await sharp(file)
  .resize({ width: 2560, withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(`src/lib/shots/${name}.webp`);

console.log(`${name}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
