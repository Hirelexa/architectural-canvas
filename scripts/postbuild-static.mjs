// After `vite build --mode static`: turn TanStack's SPA shell into index.html and add
// an Apache/Plesk .htaccess so deep links (e.g. /trips) fall back to it.
import { copyFileSync, writeFileSync, existsSync } from "node:fs";

const dir = "dist/client";
if (!existsSync(`${dir}/_shell.html`)) {
  console.error(`${dir}/_shell.html not found — did the static build run?`);
  process.exit(1);
}
copyFileSync(`${dir}/_shell.html`, `${dir}/index.html`);
writeFileSync(
  `${dir}/.htaccess`,
  `<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
</IfModule>
`,
);
console.log(`Static build ready in ${dir} — zip its CONTENTS and upload to the web root.`);
