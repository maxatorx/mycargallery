import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import viteCompression from 'vite-plugin-compression';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  base: '/mycargallery/',  // ← Avec 'l' ou '/mycargalery/' sans 'l'
  define: {
    "import.meta.env.LOCAL_PHOTOS": JSON.stringify(existsSync(resolve(__dirname, "photo-staging/selection.json")))
  },
  plugins: [
    {
      name: "private-photo-inbox",
      configureServer(server) {
        server.middlewares.use((req,res,next)=>{
          let path
          try {path=decodeURIComponent(req.url.split("?")[0])} catch {return next()}
          if (/\/(nouveau dossier\/|photo-staging\/(originaux\/|selection\.json|tri\.md))/i.test(path)){
            res.statusCode=404
            res.end()
          } else next()
        })
      },
      writeBundle({dir}){
        const privateFolder=resolve(__dirname, "public/assets/Nouveau dossier")
        cpSync(resolve(__dirname,"public"),dir,{recursive:true,filter:path=>path!==privateFolder})
      }
    },
    react(),
    {
      name: 'precache-gallery',
      apply: 'build',
      writeBundle({dir}, bundle) {
        const worker=resolve(dir,'sw.js');
        const files=Object.keys(bundle).filter(file=>file.endsWith('.js')||file.endsWith('.css'));
        const source=readFileSync(resolve(__dirname,'public/sw.js'),'utf8');
        writeFileSync(worker,source.replace('/* bundled files */',JSON.stringify(files).slice(1,-1)));
      }
    },
    viteCompression({
      algorithm: 'gzip',
      ext: '.gz',
      threshold: 10240,
      verbose: false,
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    copyPublicDir: false,
    outDir: 'dist',
    assetsDir: 'assets',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('fuse.js')) return 'fuse';
            if (id.includes('react')) return 'react';
            if (id.includes('framer-motion')) return 'framer';
            if (id.includes('lucide-react')) return 'icons';
          }

          if (id.includes('/src/data/cars.js') || id.includes('/src/data/ovhImages.generated.js')) {
            return 'catalog-data';
          }

          if (id.includes('/src/utils/seo.js')) {
            return 'seo';
          }
          
          if (id.includes('/assets/cars/')) {
            if (id.includes('ferrari')) return 'images-ferrari';
            if (id.includes('bmw')) return 'images-bmw';
            if (id.includes('audi')) return 'images-audi';
            if (id.includes('mercedes')) return 'images-mercedes';
          }
        },
      },
    },
  },
});
