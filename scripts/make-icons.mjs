// Builds the favicon set from the kit's profile mark. Run: npm run icons
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const round = 'src/assets/logos/rosiehosts-profile.png';
const square = 'src/assets/logos/rosiehosts-profile-square.png';
const out = 'public';

const png = (src, size) => sharp(src).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

await writeFile(`${out}/favicon-192.png`, await png(round, 192));
await writeFile(`${out}/favicon-512.png`, await png(round, 512));
await writeFile(`${out}/apple-touch-icon.png`, await png(square, 180));

// favicon.ico: a single 32px PNG wrapped in an ICO container.
const p32 = await png(round, 32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
header.writeUInt32LE(p32.length, 14); header.writeUInt32LE(22, 18);
await writeFile(`${out}/favicon.ico`, Buffer.concat([header, p32]));
console.log('icons written to public/');
