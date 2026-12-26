// Compara as páginas da wiki com a leitura usada no guia. O cache da Vercel segura a resposta por 1 dia.
const BASE = {katarina:["17ttmi399l","h7aptf8em"],lulu:["rnajjb92z","emsuvy8bc"],locke:["1mymfcdaep","18b39c7818"],ahri:["1reufgf9j1","15z45fs8pr"],sion:["xrumas94n","1x4bpo28uy"],lux:["1mfjh2f8vi","czn3m08u9"],twitch:["2r7ay39ta","1sqf92f9tt"],yone:["14psm8d95f","1uiwobj7ux"],yasuo:["s9gdpl8ri","1vachvq92w"],irelia:["5k3egt8s2","vsh5hh8g9"],ezreal:["1ha257d8v7","shputl8kq"],"aurelion-sol":["po2vzh9at","1gaf8q58xw"],darius:["1ikd8c38g4","17wb7718ll"],galio:["s4tdid9b5","rtsy3s94d"],braum:["cuwluf8he","1ba45bl955"],draven:["xmp2409dn","1h1oqbf8ks"],singed:["1hg5yw78ft","10igfme8fd"],zeri:["1kzeool9sr","w8zwic9by"],garen:["10i7moo8gx","1k0u778hb"]};
const marca = h => {
  const a = h.indexOf('<main'), b = h.lastIndexOf('</main>');
  let t = (a >= 0 ? h.slice(a, b > a ? b : undefined) : h)
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')
    .replace(/&[#\w]+;/g, '').replace(/[^\p{L}\p{N}%]/gu, '');
  t = t.split('WikidoLegendsIdleNavega')[0];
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
