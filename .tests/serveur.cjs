// Petit serveur statique avec compression gzip (comme GitHub Pages) : node serveur.cjs <dossier> <port>
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.resolve(process.argv[2]),PORT=+process.argv[3];
const T={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm','.xml':'application/xml','.txt':'text/plain','.webmanifest':'application/manifest+json','.ico':'image/x-icon'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,u);if(!f.startsWith(ROOT)){r.writeHead(403);return r.end();}
 try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');}catch(e){}
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('404');}const ext=path.extname(f);const ty=T[ext]||'application/octet-stream';
  const gz=/text|javascript|json|svg|xml|manifest/.test(ty)&&/gzip/.test(q.headers['accept-encoding']||'');
  r.writeHead(200,{'Content-Type':ty,'Cache-Control':'max-age=600',...(gz?{'Content-Encoding':'gzip'}:{})});r.end(gz?zlib.gzipSync(d):d);});
}).listen(PORT,'127.0.0.1');
