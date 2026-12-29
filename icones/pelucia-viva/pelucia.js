// Apollo de pelúcia com pelo que se mexe. Sem dependências e sem rede. Precisa de WebGL2.
// const r = criarPelucia(canvas, { tamanho: 240, natal: false });
// r === null quando não há WebGL2: use as imagens liso-*.png no lugar.
// r.estado('normal' | 'feliz' | 'falando' | 'dormindo'), r.natal(true | false), r.nivel(0 a 1, volume da fala),
// r.tamanho(px), r.carinho(), r.destruir()
function criarPelucia(canvas, op = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;

  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const VERMELHO = [352, 76, 41], GORRO = [357, 82, 49], BRANCO = [30, 28, 91], PONTA = [356, 88, 57];
  let tam = op.tamanho || canvas.clientWidth || 240, natal = !!op.natal, estado = 'normal', nivel = 0;
  let detalhe = 1, lento = 0, medidos = -15, cy, grupos = [], quadro = 0, antes = 0, vivo = true;

  // ---------- programas ----------
  const MUNDO = `uniform vec4 corpo; uniform float base; // corpo: inclinação, esticar, pulo, x
    vec4 mundo(vec2 p){ vec2 q=p-vec2(120.,base); q*=vec2(2.-corpo.y,corpo.y); float c=cos(corpo.x),s=sin(corpo.x);
      q=mat2(c,s,-s,c)*q+vec2(120.+corpo.w,base-corpo.z); return vec4(q.x/120.-1.,1.-q.y/120.,0.,1.); }`;
  const FIO_V = `#version 300 es
    precision highp float; in vec4 a; in vec4 b; uniform sampler2D campo; uniform vec2 vento; uniform vec3 giro; out vec4 cor; ${MUNDO}
    void main(){
      float c=cos(giro.z),s=sin(giro.z); vec2 p=mat2(c,s,-s,c)*(a.xy-giro.xy)+giro.xy; float ang=a.z+giro.z, L=a.w;
      vec2 f=(texture(campo,p/240.).xy-.50196)*3.+vento;
      vec2 e0=vec2(cos(ang),sin(ang)), e1=vec2(cos(ang+.4),sin(ang+.4));
      vec2 meio=normalize(e0+f*.8+1e-4)*L*.6, fim=normalize(e1+f*2.4+1e-4)*L*(1.+min(length(f),1.)*.25);
      float t=float(gl_VertexID/2)*.5, lado=gl_VertexID%2==0?-1.:1.;
      vec2 q=2.*(1.-t)*t*meio+t*t*fim, d=normalize(mix(meio,fim-meio,t)+1e-4);
      q+=vec2(-d.y,d.x)*lado*b.w*.5*(1.-t*.8);
      cor=vec4(b.rgb*(1.+clamp(dot(f,vec2(-.45,-.8)),-.8,.9)*.62)*(.86+t*.2),L<2.7?1.:1.-t*t*.6);
      gl_Position=mundo(p+q); }`;
  const FIO_F = `#version 300 es
    precision mediump float; in vec4 cor; out vec4 o; void main(){ o=vec4(cor.rgb*cor.a,cor.a); }`;
  const IMG_V = `#version 300 es
    precision highp float; out vec2 uv; ${MUNDO}
    void main(){ uv=vec2(gl_VertexID%2,gl_VertexID/2); gl_Position=mundo(uv*240.); }`;
  const IMG_F = `#version 300 es
    precision mediump float; in vec2 uv; uniform sampler2D img; out vec4 o; void main(){ o=texture(img,uv); }`;
  function programa(v, f) {
    const p = gl.createProgram();
    for (const [tipo, txt] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Pelúcia: ' + gl.getProgramInfoLog(p));
    const u = {}; for (const n of ['campo', 'vento', 'giro', 'corpo', 'base', 'img']) u[n] = gl.getUniformLocation(p, n);
    return { p, u };
  }
  const fio = programa(FIO_V, FIO_F), img = programa(IMG_V, IMG_F), vazio = gl.createVertexArray();
  function textura() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  const tCampo = textura(), tSombra = textura(), tRosto = textura(), tLuzes = textura();
  const tela = document.createElement('canvas'), x = tela.getContext('2d');

  // ---------- pelo ----------
  let semente = 11; const r = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const caixa = (cx, cy, w, h, R) => (px, py) => { const a = Math.abs(px - cx) - w + R, b = Math.abs(py - cy) - h + R; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - R; };
  const oval = (cx, cy, w, h, g = 0) => (px, py) => { const X = px - cx, Y = py - cy, a = X * Math.cos(g) + Y * Math.sin(g), b = -X * Math.sin(g) + Y * Math.cos(g); return (Math.hypot(a / w, b / h) - 1) * Math.min(w, h); };
  function rgb(h, s, l) { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
  function pelo(d, [x0, y0, x1, y1], fundo, [h, sat, l], k, extra = {}) {
    // Em tamanho pequeno: menos fios e mais grossos, para ficar nítido e leve.
    const peq = detalhe * Math.min(1, Math.max(.35, tam * Math.min(2, devicePixelRatio || 1) / 420)), dados = [], area = (x1 - x0) * (y1 - y0), ps = []; k *= .55 + .45 * detalhe;
    for (let i = 0; i < area * 1.1; i++) { const px = x0 + r() * (x1 - x0), py = y0 + r() * (y1 - y0); if (d(px, py) < -2.2) dados.push(px, py, r() * 6.3, 2.6, ...rgb(h, sat, l * (l > 80 ? .86 : .74)), 3.6); }
    for (let i = 0; i < area * 5.2 * peq; i++) { const px = x0 + r() * (x1 - x0), py = y0 + r() * (y1 - y0), v = d(px, py); if (v < -.6) ps.push([px, py, v]); }
    ps.sort((a, b) => b[2] - a[2]);
    for (const [px, py, v] of ps) {
      const gx = d(px + .5, py) - d(px - .5, py), gy = d(px, py + .5) - d(px, py - .5), m = Math.hypot(gx, gy) || 1, t = Math.min(1, -v / fundo), q = Math.sqrt(1 - (1 - t) ** 2), nx = gx / m * (1 - t), ny = gy / m * (1 - t);
      const L = l * (.74 + (-nx * .45 - ny * .75 + q * .42) * .5) + (r() - .5) * l * .17, ang = Math.atan2(gy / m * (1 - t) + .55, gx / m * (1 - t) + .05) + (r() - .5) * .85;
      dados.push(px, py, ang, k * (.72 + r() * .45), ...rgb(h + (r() - .5) * 5 + 360, sat, Math.max(4, Math.min(98, L))), Math.max(.85 * 240 / (tam * Math.min(2, devicePixelRatio || 1)), (.3 + r() * .32) / Math.sqrt(peq)));
    }
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null);
    return { vao, buf, n: dados.length / 8, ...extra };
  }
  function montar() {
    for (const g of grupos) { gl.deleteVertexArray(g.vao); gl.deleteBuffer(g.buf); }
    semente = 11; cy = natal ? 146 : 126; grupos = [];
    const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.height = Math.round(tam * dpr); canvas.style.width = canvas.style.height = tam + 'px';
    tela.width = tela.height = Math.max(256, Math.min(1024, canvas.width));
    for (const k of [-1, 1]) { const ax = 120 + k * 74, ay = cy + 14; grupos.push(pelo(oval(ax, ay, 14, 20, k * -.3), [ax - 26, ay - 26, ax + 26, ay + 26], 13, VERMELHO, 5.4, { braco: k })); }
    if (!natal) { // antena única; em dezembro o gorro fica no lugar
      grupos.push(pelo(caixa(120, cy - 68, 3, 15, 3), [114, cy - 84, 126, cy - 52], 3, VERMELHO, 3.4, { antena: true }));
      grupos.push(pelo(oval(120, cy - 88, 9.5, 9.5), [108, cy - 100, 132, cy - 76], 9, PONTA, 4, { antena: true }));
    }
    grupos.push(pelo(caixa(120, cy, 60, 60, 42), [56, cy - 64, 184, cy + 64], 30, VERMELHO, 6.6));
    grupos.push({ rosto: true });
    if (natal) {
      const b = cy - 50, dom = oval(120, b, 56, 54);
      grupos.push(pelo((px, py) => Math.max(dom(px, py), py - b - 2), [60, b - 58, 180, b + 4], 26, GORRO, 5));
      grupos.push(pelo(caixa(120, b + 1, 63, 10.5, 10.5), [54, b - 12, 186, b + 13], 10, BRANCO, 5.8));
      grupos.push(pelo(oval(178, b + 14, 14, 14), [162, b - 2, 194, b + 30], 13, BRANCO, 5.6));
    }
    desenhar(tSombra, () => { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#4a101a66'); g.addColorStop(1, '#4a101a00'); x.translate(120, cy + 78); x.scale(50, 8); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); });
    if (natal) desenhar(tLuzes, () => {
      const b = cy - 50; x.strokeStyle = '#c9973f'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(60, b + 8); x.quadraticCurveTo(38, b + 18, 44, b + 46); x.stroke();
      for (const [px, py, q] of [[49, b + 15, '#ff5a5f'], [41.5, b + 30, '#ffc23d'], [44, b + 47, '#35b56a']]) { x.shadowColor = q; x.shadowBlur = tela.width / 50; x.fillStyle = q; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#ffffffaa'; x.beginPath(); x.arc(px - 1.2, py - 1.3, 1.2, 0, 7); x.fill(); }
    });
    rostoFeito = '';
  }
  function desenhar(t, f) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height); x.save(); x.scale(tela.width / 240, tela.width / 240); x.lineCap = x.lineJoin = 'round'; f(); x.restore();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tela); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  // ---------- rosto ----------
  let rostoFeito = '', piscar = 0; const olhar = { x: 0, y: 0, ax: 0, ay: 0 };
  function rosto() {
    const e = humor(), boca = e === 'falando' ? .25 + nivel * .75 : 0, chave = [e, olhar.x.toFixed(2), olhar.y.toFixed(2), piscar.toFixed(1), boca.toFixed(1), rubor.toFixed(1)].join();
    if (chave === rostoFeito) return; rostoFeito = chave;
    desenhar(tRosto, () => {
      const vx = 120 + olhar.x * 1.5, vy = cy - 8 + olhar.y, W = tela.width, rr = (cx, y, w, h, R) => { x.beginPath(); x.roundRect(cx - w, y - h, 2 * w, 2 * h, R); };
      x.save(); x.shadowColor = '#2a0009aa'; x.shadowBlur = W / 60; let g = x.createLinearGradient(0, vy - 34, 0, vy + 34); g.addColorStop(0, '#2b2429'); g.addColorStop(.5, '#120d10'); g.addColorStop(1, '#0a0709'); x.fillStyle = g; rr(vx, vy, 47, 33, 27); x.fill(); x.restore();
      x.strokeStyle = '#ffffff14'; x.lineWidth = 1.4; rr(vx, vy, 45.5, 31.5, 25.5); x.stroke();
      x.save(); rr(vx, vy, 47, 33, 27); x.clip(); g = x.createLinearGradient(80, vy - 33, 110, vy); g.addColorStop(0, '#ffffff2b'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.beginPath(); x.ellipse(vx - 22 - olhar.x * 3, vy - 27, 44, 17, -.12, 0, 7); x.fill();
      const fx = vx + olhar.x * 6, fy = vy + olhar.y * 4;
      x.globalAlpha = .75 + rubor * .25; x.fillStyle = '#ff7d8c'; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(fx + k * 34, fy + 11, 6.5 + rubor, 3.6 + rubor * .8, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.shadowColor = '#ffffff88'; x.shadowBlur = W / 90; x.fillStyle = x.strokeStyle = '#fffaf3'; x.lineWidth = 4;
      for (const k of [-1, 1]) {
        const ex = fx + k * 19, ey = fy - 6; x.beginPath();
        if (e === 'feliz') { x.arc(ex, ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
        else if (e === 'dormindo') { x.arc(ex, ey - 3, 8, Math.PI * .12, Math.PI * .88); x.stroke(); }
        else { x.ellipse(ex, ey, 8.6, Math.max(1.6, 11 * (1 - piscar)), 0, 0, 7); x.fill(); }
      }
      x.beginPath();
      if (e === 'falando') { x.ellipse(fx, fy + 15, 5 + boca * 2.4, 1.6 + boca * 6, 0, 0, 7); x.fill(); }
      else if (e === 'dormindo') { x.arc(fx, fy + 14, 3.2, 0, 7); x.fill(); }
      else { x.arc(fx, fy + 7, 9.5, Math.PI * .15, Math.PI * .85); x.stroke(); }
      x.shadowBlur = 0; if ((e === 'normal' || e === 'falando') && piscar < .4) { x.fillStyle = '#17101444'; for (const k of [-1, 1]) { x.beginPath(); x.arc(fx + k * 19 + 2.2 + olhar.x * 2, fy - 9 + olhar.y * 3, 3, 0, 7); x.fill(); } }
      x.restore();
      const b = cy + 41; x.shadowColor = '#2a000988'; x.shadowBlur = W / 120; x.shadowOffsetY = W / 200;
      g = x.createLinearGradient(0, b - 7, 0, b + 7); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e6dcd8'); x.fillStyle = g; rr(110, b, 6.6, 6.6, 3.4); x.fill();
      g = x.createRadialGradient(128, b - 3, 1, 130, b, 7); g.addColorStop(0, '#ff8a90'); g.addColorStop(1, '#e2293f'); x.fillStyle = g; x.beginPath(); x.arc(130, b, 6.8, 0, 7); x.fill();
    });
  }

  // ---------- campo que penteia o pelo ----------
  const G = 48, C = 240 / G, N = G * G, dx = new Float32Array(N), dy = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N), mx = new Float32Array(N), my = new Float32Array(N), bytes = new Uint8Array(N * 4);
  gl.bindTexture(gl.TEXTURE_2D, tCampo); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  function pincel(px, py, raio, f) {
    const i0 = Math.max(0, Math.floor((px - raio) / C)), i1 = Math.min(G - 1, Math.ceil((px + raio) / C)), j0 = Math.max(0, Math.floor((py - raio) / C)), j1 = Math.min(G - 1, Math.ceil((py + raio) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i + .5) * C - px, Y = (j + .5) * C - py, q = Math.hypot(X, Y); if (q < raio) f(j * G + i, (1 - (q / raio) ** 2) ** 2, X / (q || 1), Y / (q || 1)); }
  }
  function pentear(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay); if (d < .2) return; const n = Math.min(24, Math.ceil(d / 6)), X = (bx - ax) / d, Y = (by - ay) / d, p = Math.min(1, d / n / 5) * .95;
    for (let k = 1; k <= n; k++) pincel(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, 25, (i, w) => { mx[i] += (X * 1.4 - mx[i]) * w * p; my[i] += (Y * 1.4 - my[i]) * w * p; });
  }
  function campo(dt) {
    const some = Math.exp(-dt / 1.9); let e = 0;
    for (let i = 0; i < N; i++) { mx[i] *= some; my[i] *= some; }
    if (dentro) pincel(rato.x, rato.y, 20, (i, w, X, Y) => { ux[i] += X * w * dt * 60; uy[i] += Y * w * dt * 60; });
    for (let i = 0; i < N; i++) {
      ux[i] += ((mx[i] - dx[i]) * 190 - ux[i] * 13) * dt; uy[i] += ((my[i] - dy[i]) * 190 - uy[i] * 13) * dt; dx[i] += ux[i] * dt; dy[i] += uy[i] * dt;
      e = Math.max(e, Math.abs(dx[i]) + Math.abs(dy[i]) + Math.abs(ux[i]) * .05 + Math.abs(uy[i]) * .05);
      bytes[i * 4] = Math.max(0, Math.min(255, 128 + dx[i] * 85)); bytes[i * 4 + 1] = Math.max(0, Math.min(255, 128 + dy[i] * 85));
    }
    return e;
  }

  // ---------- reações ----------
  const mola = (v = 0) => ({ v, u: 0, a: v }), anda = (m, dt, k, c) => { m.u += ((m.a - m.v) * k - m.u * c) * dt; m.v += m.u * dt; return Math.abs(m.a - m.v) + Math.abs(m.u) * .05; };
  const inclina = mola(), estica = mola(1), pulo = mola(), braco = mola(), antena = mola(), rato = { x: 120, y: 120 };
  let dentro = false, felizAte = 0, afago = 0, rubor = 0, brisa = -9, relogio = 0, proxPisca = 2, proxBrisa = 4;
  const humor = () => relogio < felizAte ? 'feliz' : estado;
  function carinho(s = 2.4) { if (relogio >= felizAte && !calmo.matches) pulo.u = 95; felizAte = relogio + s; acordar(); }
  function mover(e) {
    const q = canvas.getBoundingClientRect(); if (!q.width) return; const X = (e.clientX - q.left) / q.width * 240, Y = (e.clientY - q.top) / q.height * 240, d = Math.hypot(X - 120, Y - cy), perto = d < 92 || Math.hypot(X - 120, Y - cy + (natal ? 60 : 88)) < (natal ? 66 : 24);
    if (dentro && perto) { const L = Math.hypot(X - rato.x, Y - rato.y); pentear(rato.x, rato.y, X, Y); afago = Math.min(420, afago + L); if (afago > 300) { afago = 120; carinho(); } inclina.u += (X - rato.x) * .012; if (Y < cy - 56) antena.u += (X - rato.x) * .28; }
    dentro = perto; rato.x = X; rato.y = Y; const D = Math.max(110, d); olhar.ax = (X - 120) / D; olhar.ay = (Y - cy) / D; acordar();
  }
  function sair() { dentro = false; olhar.ax = olhar.ay = 0; acordar(); }
  function apertar(e) { mover(e); if (!dentro) return; pincel(rato.x, rato.y, 62, (i, w, X, Y) => { ux[i] += X * w * 26; uy[i] += Y * w * 26; }); if (!calmo.matches) estica.u = -2.6; acordar(); }
  function soltar(e) { if (e.pointerType !== 'mouse') sair(); }

  // ---------- quadro a quadro. Parado, não gasta nada. ----------
  let espera = 0;
  function acordar() { if (!quadro && vivo) { antes = performance.now(); quadro = requestAnimationFrame(passo); } clearTimeout(espera); }
  function passo(agora) {
    quadro = 0; if (!vivo) return;
    // Computador lento: menos fios e mais curtos, para continuar aveludado. Os primeiros quadros não contam.
    if (agora > antes && agora - antes < 400) { if (++medidos > 0) lento += agora - antes; if (medidos === 40) { if (lento / 40 > 38 && detalhe > .4) { detalhe -= .3; montar(); } lento = 0; medidos = -10; } }
    const total = Math.max(.001, Math.min(.05, (agora - antes) / 1000)); antes = agora; relogio += total;
    const e = humor(), n = Math.max(1, Math.ceil(total / .017)), dt = total / n; let mexe = 0;
    inclina.a = olhar.x * .045; braco.a = e === 'feliz' ? 1 : e === 'dormindo' ? -.12 : 0;
    for (let i = 0; i < n; i++) { mexe = campo(dt); mexe += anda(inclina, dt, 120, 11) * 3 + anda(estica, dt, 260, 11) * 5 + anda(pulo, dt, 210, 12) * .1 + anda(braco, dt, 130, 11); antena.u -= inclina.u * dt * 34 + pulo.u * Math.sin(relogio * 9) * dt * .3; antena.v = Math.max(-.8, Math.min(.8, antena.v)); mexe += anda(antena, dt, 190, 5) * 2; }
    const suave = 1 - Math.exp(-total * 11); olhar.x += (olhar.ax - olhar.x) * suave; olhar.y += (olhar.ay - olhar.y) * suave; rubor += ((e === 'feliz' ? 1 : 0) - rubor) * suave * .6; afago = Math.max(0, afago - total * 90);
    mexe += Math.abs(olhar.ax - olhar.x) + Math.abs(olhar.ay - olhar.y) + Math.abs(rubor - (e === 'feliz' ? 1 : 0)) * .3;
    if (relogio > proxPisca + .18) proxPisca = relogio + 2.5 + Math.random() * 4; piscar = relogio > proxPisca ? Math.sin((relogio - proxPisca) / .18 * Math.PI) : 0;
    if (relogio > proxBrisa) { brisa = relogio; proxBrisa = relogio + 6 + Math.random() * 5; } const b = relogio - brisa, sopro = calmo.matches || b > 2.4 ? 0 : Math.sin(b / 2.4 * Math.PI) * Math.sin(b * 5) * .22;
    pintar(sopro, e);
    const seguir = mexe > .03 || dentro || piscar > 0 || sopro || e === 'feliz' || e === 'falando' || relogio < felizAte;
    if (seguir) quadro = requestAnimationFrame(passo);
    else { const falta = Math.max(.05, Math.min(proxPisca, proxBrisa) - relogio); clearTimeout(espera); espera = setTimeout(() => { relogio += falta; acordar(); }, falta * 1000); }
  }
  function pintar(sopro, e) {
    rosto(); gl.bindTexture(gl.TEXTURE_2D, tCampo); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, G, G, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const alto = Math.max(-3, pulo.v), corpo = [inclina.v, Math.max(.8, Math.min(1.15, estica.v)), alto, 0], base = cy + 62;
    const quad = (t, c) => { gl.useProgram(img.p); gl.bindVertexArray(vazio); gl.uniform4fv(img.u.corpo, c); gl.uniform1f(img.u.base, base); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    quad(tSombra, [0, 1, 0, 0]);
    for (const g of grupos) {
      if (g.rosto) { quad(tRosto, corpo); continue; }
      const aceno = g.braco && e === 'feliz' && !calmo.matches ? Math.sin(relogio * 13) * .16 * braco.v : 0;
      gl.useProgram(fio.p); gl.uniform4fv(fio.u.corpo, corpo); gl.uniform1f(fio.u.base, base); gl.uniform2f(fio.u.vento, sopro - inclina.u * .12, pulo.u * .004); gl.uniform3f(fio.u.giro, 120 + (g.braco || 0) * 62, g.antena ? cy - 56 : cy + 2, g.antena ? antena.v + sopro * .5 : g.braco ? -g.braco * (braco.v * 1.3 + aceno) : 0);
      gl.bindTexture(gl.TEXTURE_2D, tCampo); gl.bindVertexArray(g.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 6, g.n);
    }
    if (natal) quad(tLuzes, corpo);
  }

  const ouvir = [[window, 'pointermove', mover], [document.documentElement, 'pointerleave', sair], [window, 'blur', sair], [canvas, 'pointerdown', apertar], [window, 'pointerup', soltar], [window, 'pointercancel', sair]];
  for (const [alvo, n, f] of ouvir) alvo.addEventListener(n, f, { passive: true });
  const perdeu = () => { api.destruir(); op.aoFalhar && op.aoFalhar(); }; canvas.addEventListener('webglcontextlost', perdeu);
  const api = {
    estado(n) { estado = n; acordar(); }, natal(v) { if (natal !== !!v) { natal = !!v; montar(); acordar(); } }, nivel(v) { nivel = Math.max(0, Math.min(1, v)); }, tamanho(px) { tam = px; montar(); acordar(); }, carinho,
    get fios() { return grupos.reduce((s, g) => s + (g.n || 0), 0); }, get detalhe() { return detalhe; }, get parado() { return !quadro; },
    destruir() { if (!vivo) return; vivo = false; cancelAnimationFrame(quadro); clearTimeout(espera); canvas.removeEventListener('webglcontextlost', perdeu); for (const [alvo, n, f] of ouvir) alvo.removeEventListener(n, f); for (const g of grupos) if (g.vao) { gl.deleteVertexArray(g.vao); gl.deleteBuffer(g.buf); } },
  };
  montar(); acordar(); return api;
}
