// Compara as telas do seu app com o protótipo, pixel a pixel. Não usa rede nem pacote extra, só o Electron.
//   npx electron apollo-ux/conferir/conferir.cjs                 -> gera as imagens de referência neste computador
//   npx electron apollo-ux/conferir/conferir.cjs PASTA           -> compara com as imagens do app (mesmos nomes) em PASTA
// Resultado em apollo-ux/conferir/saida: referencia/, diferenca/ (em vermelho, o que não bate) e resultado.json
const { app, BrowserWindow, nativeImage } = require('electron'), fs = require('fs'), path = require('path');
app.commandLine.appendSwitch('force-device-scale-factor', '1');
const L = 1440, A = 940, LIMITE = 0.5, TOLERANCIA = 24; // % de pixels diferentes aceita; diferença de cor ignorada por canal
const telas = JSON.parse(fs.readFileSync(path.join(__dirname, 'telas.json'), 'utf8'));
const pasta = process.argv.slice(2).filter((a) => !a.startsWith('-') && !a.endsWith('conferir.cjs'))[0];
const saida = path.join(__dirname, 'saida'), ref = path.join(saida, 'referencia'), dif = path.join(saida, 'diferenca');
const PARAR = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none}';
app.whenReady().then(async () => {
  fs.mkdirSync(ref, { recursive: true }); fs.mkdirSync(dif, { recursive: true });
  const j = new BrowserWindow({ width: L, height: A, useContentSize: true, frame: false, show: false, enableLargerThanScreen: true, webPreferences: { offscreen: true } });
  j.setContentSize(L, A); // sem isto, a janela fica limitada ao tamanho do monitor
  const linhas = []; let ruins = 0;
  for (const { tela, inicio } of telas) {
    await j.loadFile(path.join(__dirname, '..', 'prototipo.html'), { query: { inicio } });
    await j.webContents.insertCSS(PARAR);
    await j.webContents.executeJavaScript('document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 250)))');
    const a = await j.webContents.capturePage(); if (a.getSize().width !== L || a.getSize().height !== A) throw new Error('Captura saiu em ' + JSON.stringify(a.getSize()) + ', esperado ' + L + 'x' + A); fs.writeFileSync(path.join(ref, tela + '.png'), a.toPNG());
    if (!pasta) { console.log('referência', tela, a.getSize()); continue; }
    const f = path.join(pasta, tela + '.png');
    if (!fs.existsSync(f)) { ruins++; linhas.push({ tela, situacao: 'FALTA A IMAGEM' }); continue; }
    const b = nativeImage.createFromPath(f), s = a.getSize(), t = b.getSize();
    if (s.width !== t.width || s.height !== t.height) { ruins++; linhas.push({ tela, situacao: `TAMANHO ${t.width}x${t.height}, esperado ${s.width}x${s.height}` }); continue; }
    const x = a.toBitmap(), y = b.toBitmap(), d = Buffer.alloc(x.length, 255); let n = 0;
    for (let i = 0; i < x.length; i += 4) {
      const fora = Math.abs(x[i] - y[i]) > TOLERANCIA || Math.abs(x[i + 1] - y[i + 1]) > TOLERANCIA || Math.abs(x[i + 2] - y[i + 2]) > TOLERANCIA;
      if (fora) { n++; d[i] = 0; d[i + 1] = 0; d[i + 2] = 255; } else for (let c = 0; c < 3; c++) d[i + c] = 200 + (x[i + c] >> 3);
    }
    const pct = +(100 * n / (x.length / 4)).toFixed(2), ok = pct <= LIMITE; if (!ok) ruins++;
    fs.writeFileSync(path.join(dif, tela + '.png'), nativeImage.createFromBitmap(d, s).toPNG());
    linhas.push({ tela, diferentes: pct + '%', situacao: ok ? 'OK' : 'REVISAR' });
  }
  if (pasta) { console.table(linhas); fs.writeFileSync(path.join(saida, 'resultado.json'), JSON.stringify(linhas, null, 1)); console.log(ruins ? `${ruins} tela(s) para revisar` : 'Todas as telas batem com o protótipo'); }
  app.exit(ruins ? 1 : 0);
}).catch((e) => { console.error(e); app.exit(2); });
