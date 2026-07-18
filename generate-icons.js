const sharp = require('sharp');

async function generateAllAssets() {
  // Master SVG design
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#6366f1"/>
          <stop offset="100%" stop-color="#4f46e5"/>
        </linearGradient>
        <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#059669"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="110" fill="url(#bg)"/>
      <circle cx="400" cy="112" r="50" fill="url(#accent)" opacity="0.35"/>
      <circle cx="112" cy="400" r="60" fill="url(#accent)" opacity="0.25"/>
      <text x="256" y="330" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="250" font-weight="900" fill="white" letter-spacing="-6">S</text>
      <circle cx="415" cy="395" r="55" fill="#10b981"/>
      <path d="M390 395 L440 395 M415 370 L415 420" stroke="white" stroke-width="9" stroke-linecap="round"/>
    </svg>
  `;
  const svgBuffer = Buffer.from(svg);

  // 1. icon-192.png
  await sharp(svgBuffer)
    .resize(192, 192)
    .png({ quality: 100 })
    .toFile('./public/icon-192.png');
  console.log('✅ icon-192.png');

  // 2. icon-512.png
  await sharp(svgBuffer)
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile('./public/icon-512.png');
  console.log('✅ icon-512.png');

  // 3. apple-touch-icon.png (180x180, no transparency)
  await sharp(svgBuffer)
    .resize(180, 180)
    .flatten({ background: { r: 79, g: 70, b: 229 } })
    .png({ quality: 100 })
    .toFile('./public/apple-touch-icon.png');
  console.log('✅ apple-touch-icon.png');

  // 4. maskable-icon.png (with safe zone padding for maskable)
  await sharp(svgBuffer)
    .resize(512, 512)
    .extend({
      top: 40, bottom: 40, left: 40, right: 40,
      background: { r: 79, g: 70, b: 229 }
    })
    .png({ quality: 100 })
    .toFile('./public/maskable-icon.png');
  console.log('✅ maskable-icon.png');

  // 5. favicon.svg
  const faviconSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#6366f1"/>
          <stop offset="1" stop-color="#4f46e5"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#g)"/>
      <circle cx="50" cy="14" r="6" fill="#10b981" opacity="0.5"/>
      <text x="32" y="44" text-anchor="middle" font-family="Arial" font-size="32" font-weight="900" fill="white">S</text>
      <circle cx="52" cy="48" r="7" fill="#10b981"/>
      <path d="M48 48 L56 48 M52 44 L52 52" stroke="white" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
  require('fs').writeFileSync('./public/favicon.svg', faviconSvg.trim());
  console.log('✅ favicon.svg');

  // 6. favicon.ico (from PNG resized to 32x32, then 16x16, converted to ico)
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile('./public/favicon-32.png');
  
  await sharp(svgBuffer)
    .resize(16, 16)
    .png()
    .toFile('./public/favicon-16.png');

  // Create a simple ICO file (PNG-based ICO)
  const png16 = require('fs').readFileSync('./public/favicon-16.png');
  const png32 = require('fs').readFileSync('./public/favicon-32.png');
  
  // ICO file structure: header (6 bytes) + entries (16 bytes each) + data
  const buffer = Buffer.alloc(6 + 16 * 2 + png16.length + png32.length);
  
  // ICO Header
  buffer.writeUInt16LE(0, 0);   // Reserved
  buffer.writeUInt16LE(1, 2);   // Type: ICO
  buffer.writeUInt16LE(2, 4);   // Count: 2 images
  
  // Entry 1 (16x16)
  buffer.writeUInt8(16, 6);     // Width
  buffer.writeUInt8(16, 7);     // Height
  buffer.writeUInt8(0, 8);      // Color palette
  buffer.writeUInt8(0, 9);      // Reserved
  buffer.writeUInt16LE(1, 10);  // Color planes
  buffer.writeUInt16LE(32, 12); // Bits per pixel
  buffer.writeUInt32LE(png16.length, 14);  // Size
  buffer.writeUInt32LE(6 + 16 * 2, 18);    // Offset
  
  // Entry 2 (32x32)
  buffer.writeUInt8(32, 22);
  buffer.writeUInt8(32, 23);
  buffer.writeUInt8(0, 24);
  buffer.writeUInt8(0, 25);
  buffer.writeUInt16LE(1, 26);
  buffer.writeUInt16LE(32, 28);
  buffer.writeUInt32LE(png32.length, 30);
  buffer.writeUInt32LE(6 + 16 * 2 + png16.length, 34);
  
  png16.copy(buffer, 6 + 16 * 2);
  png32.copy(buffer, 6 + 16 * 2 + png16.length);
  
  require('fs').writeFileSync('./public/favicon.ico', buffer);
  console.log('✅ favicon.ico');

  console.log('\n🎉 All PWA assets generated successfully!');
}

generateAllAssets().catch(e => { console.error('Error:', e); process.exit(1); });
