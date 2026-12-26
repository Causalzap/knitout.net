import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { writeFileSync, readFileSync } from 'node:fs';

// 🔴 必须引入这两个 Node.js 内置模块来处理路径
import path from 'path';
import { fileURLToPath } from 'url';

// 🔴 在 ES Module (.mjs) 环境下，手动构造 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  site: 'https://www.knitout.net',

  output: 'static',

  trailingSlash: 'never',

  // 强制生成文件而不是文件夹
  build: {
    format: 'file'
  },

  // ✅ 此时配置 Vite 别名，path 和 __dirname 就能完美生效了
  vite: {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  },

  integrations: [sitemap(), {
    name: 'legacy-links',
    hooks: {
      'astro:build:done': ({ dir }) => {
        // Pages matches paths case-sensitively. Preserve the old lowercase comparison.
        const variants = (text) => [...text].reduce((paths, c) => paths.flatMap(p =>
          /[a-z]/.test(c) ? [p + c, p + c.toUpperCase()] : [p + c]), ['']);
        const routes = { version: 1, include: variants('/level-').map(p => p + '*'), exclude: [] };
        writeFileSync(new URL('_routes.json', dir), JSON.stringify(routes, null, 2));
        // All 1,024 spellings of the old sitemap fit within Pages' static redirect limit.
        const redirects = variants('/sitemap.xml').map(p => p + ' /sitemap-index.xml 301');
        const target = new URL('_redirects', dir);
        writeFileSync(target, redirects.join('\n') + '\n' + readFileSync(target, 'utf8'));
      },
    },
  }],
});
