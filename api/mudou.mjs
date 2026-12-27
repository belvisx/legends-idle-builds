// Compara as páginas da wiki com a leitura usada no guia. O cache da Vercel segura a resposta por 1 dia.
// Leitura de 27/12/2026: [página do campeão, página da árvore]. Para refazer: node api/mudou.mjs --base
const BASE = {"ahri":["wf6cuu9i5","xv5xtq8ow"],"aurelion-sol":["1wqcokj99w","5hy1f08x6"],"braum":["1ty5vu68gi","9hrjkw949"],"darius":["141sale8f8","182vwck8kp"],"draven":["1se63g59cr","1dlca0a8jw"],"ezreal":["y4w25k8ub","98snvc8ju"],"galio":["5t5mvw9a9","151rea593h"],"garen":["3sw8vx8g1","1squdh98gg"],"irelia":["1k8dzpw8r6","292a7w8fd"],"katarina":["1p95b2y98p","1v4mkpk8dr"],"locke":["ue70ckadt","1dzu5y180e"],"lulu":["rg1ym6923","1pl2ayb8ag"],"lux":["upk4se8um","1uk80j18td"],"singed":["1rhnta68ex","1qdrhe38eh"],"sion":["x60iq993r","7rmi708u4"],"twitch":["1ek6b8a9se","186y5ry9sx"],"yasuo":["1feyvg88qm","186xmij920"],"yone":["1cbp89w94j","1m8l0s67u1"],"zeri":["vkiyro9rr","3tsvlt9b2"]};
const marca = h => {
  const a = h.indexOf('<main'), b = h.lastIndexOf('</main>');
  let t = (a >= 0 ? h.slice(a, b > a ? b : undefined) : h)
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')
    .replace(/&[#\w]+;/g, '').replace(/[^\p{L}\p{N}%]/gu, '');
  // a data do rodapé muda a cada publicação do jogo, mesmo quando o texto fica igual
  t = t.split('WikidoLegendsIdleNavega')[0].replace(/Publicadajuntocomojogoem\d{8}$/, '');
  let x = 2166136261;
  for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
  return x.toString(36) + t.length.toString(36);
};
export default async function handler(req, res) {
  const mudou = [], falhou = [];
  const fila = Object.keys(BASE).flatMap(c => [['campeoes', c, 0], ['arvores', c, 1]]);
  const um = async () => {
    for (let p; (p = fila.shift());) {
      const [pasta, c, i] = p;
      try {
        const r = await fetch(`https://wiki.legendsidle.lol/${pasta}/${c}`, { headers: { 'user-agent': 'legends-idle-builds (site de fãs; 1 leitura por dia)' }, signal: AbortSignal.timeout(8000) });
        const h = await r.text();
        if (!r.ok || !h.includes('<main')) falhou.push(c);
        else if (marca(h) !== BASE[c][i] && !mudou.includes(c)) mudou.push(c);
      } catch (e) { falhou.push(c); }
    }
  };
  await Promise.all([um(), um(), um(), um()]);
  const ok = falhou.length === 0;
  res.setHeader('Cache-Control', ok ? 'public, s-maxage=86400, stale-while-revalidate=3600' : 'public, s-maxage=3600');
  res.status(200).json({ ok, mudou, quando: new Date().toISOString() });
}

if (typeof process !== 'undefined' && process.argv[2] === '--base') {
  const B = {};
  for (const c of process.argv[3] ? process.argv[3].split(',') : Object.keys(BASE)) {
    B[c] = [];
    for (const p of ['campeoes', 'arvores']) B[c].push(marca(await (await fetch(`https://wiki.legendsidle.lol/${p}/${c}`)).text()));
  }
  console.log('const BASE = ' + JSON.stringify(B) + ';');
}
