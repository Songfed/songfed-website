// Prepares an app screenshot for the website: npm run screenshot -- path/to/screenshot.png
import sharp from "sharp";
const info = await sharp(process.argv[2])
  .resize({ width: 2560, withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile("src/lib/app.webp");
console.log(`${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
