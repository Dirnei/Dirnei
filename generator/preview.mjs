// Writes preview.html next to the README: the pictures on a GitHub-like dark page, switching to the phone layout below 600px.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const picture = (name) => `<picture><source media="(max-width: 600px)" srcset="assets/${name}-phone.svg"><img src="assets/${name}.svg" alt=""></picture>`;
writeFileSync(join(root, 'preview.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Profile preview</title>
<style>
  body { margin: 0; background: #0d1117; color: #e6edf3; font: 16px/1.5 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
  main { max-width: 846px; margin: 0 auto; padding: 32px 24px 48px; }
  img { display: block; width: 100%; height: auto; margin-bottom: 16px; }
</style>
</head>
<body><main>${picture('scene')}${picture('events')}</main></body>
</html>
`);
console.log('wrote preview.html');
