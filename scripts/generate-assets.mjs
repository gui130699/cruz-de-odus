import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('public/icons', { recursive: true });
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="0" fill="#232946"/><circle cx="256" cy="256" r="175" fill="none" stroke="#766749" stroke-width="2"/><path d="M256 140V372M140 256H372" stroke="#c6a46a" stroke-width="9"/><g fill="#f0dfb2" stroke="#c6a46a" stroke-width="6"><circle cx="256" cy="140" r="30"/><circle cx="256" cy="372" r="30"/><circle cx="140" cy="256" r="30"/><circle cx="372" cy="256" r="30"/><circle cx="256" cy="256" r="51"/></g><path d="M269 224A35 35 0 10269 288A32 32 0 01269 224Z" fill="#232946"/></svg>';
for (const [name, size] of [['icon-192',192],['icon-512',512],['maskable-512',512],['apple-touch-icon',180],['favicon',32]]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile('public/icons/' + name + '.png');
}
await writeFile('public/icons/source.svg', svg);
console.log('Ícones PNG gerados: 32, 180, 192 e 512 px.');
