// Writes sw.js into the build, with the names of the built files and a version made from their contents.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';

export const serviceWorker = (): Plugin => {
  let out = '';
  return {
    name: 'zil-service-worker',
    apply: 'build',
    configResolved: (config) => {
      out = resolve(config.root, config.build.outDir);
    },
    writeBundle: {
      order: 'post',
      handler: () => {
        const files = readdirSync(out, { recursive: true, withFileTypes: true })
          .filter((f) => f.isFile() && f.name !== 'sw.js')
          .map((f) => join(f.parentPath, f.name).slice(out.length + 1).replaceAll('\\', '/'))
          .sort();
        const source = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
        const hash = createHash('sha256').update(source);
        for (const file of files) hash.update(file).update(readFileSync(join(out, file)));
        const later = (file: string) => /^assets\/(\d+-|fun-)/.test(file);
        writeFileSync(
          join(out, 'sw.js'),
          source
            .replace('__CORE__', JSON.stringify(files.filter((f) => !later(f))))
            .replace('__QUESTIONS__', JSON.stringify(files.filter(later)))
            .replace('__VERSION__', hash.digest('hex').slice(0, 12)),
        );
      },
    },
  };
};
