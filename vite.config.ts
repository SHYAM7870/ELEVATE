import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const BUILD_VERSION = `2.0.${Math.floor(Date.now() / 1000)}`;

function emitVersionJson(): Plugin {
  return {
    name: 'emit-version-json',
    closeBundle() {
      const outFile = path.resolve(__dirname, 'dist', 'version.json');
      fs.writeFileSync(
        outFile,
        JSON.stringify(
          {
            version: BUILD_VERSION,
            builtAt: new Date().toISOString(),
          },
          null,
          2
        )
      );
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(BUILD_VERSION),
  },
  plugins: [react(), emitVersionJson()],
  server: {
    port: 5173,
    host: true,
  },
});
