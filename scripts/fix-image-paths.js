
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const BASE = '/ieeesbrset/';

const imageExtensions =
  /\.(?:png|jpe?g|gif|svg|webp|avif|ico)$/i;

function processDirectory(directory) {
  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true,
  })) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      processDirectory(filePath);
      continue;
    }

    if (!/\.(?:js|css|html)$/i.test(entry.name)) {
      continue;
    }

    let content = fs.readFileSync(filePath, 'utf8');

    content = content.replace(
      /(["'`])\/([^"'`\s]+)\1/g,
      (match, quote, url) => {
        if (
          url.startsWith('ieeesbrset/') ||
          url.startsWith('assets/') ||
          url.startsWith('http') ||
          url.startsWith('data:') ||
          url.startsWith('#') ||
          !imageExtensions.test(url)
        ) {
          return match;
        }

        return `${quote}${BASE}${url}${quote}`;
      }
    );

    fs.writeFileSync(filePath, content);
  }
}

if (fs.existsSync(DIST)) {
  processDirectory(DIST);
  console.log('Image path check completed.');
} else {
  console.error('dist folder not found.');
  process.exit(1);
}
