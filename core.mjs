// Pure, browser-local study utilities. No model, API or remote note processing.
export const LIMITS = { bytes: 10 * 1024 * 1024, pages: 100, chars: 250000, notes: 20 };
const stop = new Set('a an the is are was were be been being of to in on at for and or by with as it this that these those i me my your you can could would should please explain tell what why how when where do does did from about notes note question answer simple words define definition difference between'.split(' '));
const synonyms = { admissions:'admission', apply:'admission', application:'admission', fees:'fee', charges:'fee', cost:'fee', deadline:'dates', deadlines:'dates', buses:'transport', bus:'transport', scholarships:'scholarship', dorm:'hostel', dorms:'hostel', degree:'degree', spaces:'space', vectors:'vector', polynomials:'polynomial', matrices:'matrix', testing:'test', tests:'test', regression:'regression', library:'library' };
export function tokens(text) {
  return [...new Set((String(text).toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []).filter(x => !stop.has(x) && x.length > 1).map(x => synonyms[x] || x))];
}
export function search(query, entries, limit = 3) {
  const words = tokens(query);
  if (!words.length) return [];
  const raw = String(query).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
  const rawWords = raw.split(' ').filter(w=>!stop.has(w) && w.length>1);
  const scored = entries.map(entry => {
    const title = tokens(entry.topic + ' ' + (entry.keywords || '')), body = tokens(entry.content);
    const hits = words.filter(w => title.includes(w) || body.includes(w));
    const rawTitle=String(entry.topic).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
    const literalBoost=rawWords.reduce((n,w)=>n+(rawTitle.split(' ').includes(w)?2:0),0);
    const score = (rawTitle===raw?80:0) + literalBoost + words.reduce((n, w) => n + (title.includes(w) ? 5 : body.includes(w) ? 1 : 0), 0) / Math.sqrt(Math.max(1, words.length));
    return { ...entry, score, coverage: hits.length / words.length };
  }).filter(e => e.score > 0 && e.coverage >= (words.length > 2 ? .34 : .5));
  return scored.sort((a,b) => b.score-a.score).slice(0,limit);
}
export function cleanText(text) {
  return String(text).replace(/\r\n?/g,'\n').replace(/\u0000/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
}
export function splitText(text, source, page = null) {
  const clean = cleanText(text);
  if (!clean) return [];
  // Sentence/paragraph windows preserve source wording rather than inventing summaries.
  const parts = clean.match(/[^.!?\n]+(?:[.!?]+(?=\s|$)|\n|$)/g) || [clean];
  const chunks = []; let current = '';
  for (const part of parts) {
    const line = part.trim(); if (!line) continue;
    if (current && current.length + line.length > 650) { chunks.push(current); current = ''; }
    if (line.length > 1000) {
      if (current) { chunks.push(current); current = ''; }
      for (let i=0; i<line.length; i+=750) chunks.push(line.slice(i,i+750));
    } else current += (current ? ' ' : '') + line;
  }
  if (current) chunks.push(current);
  return chunks.map((content,i) => ({
    id: `p${page || 0}-${i}`, topic: content.split(/\s+/).slice(0,9).join(' ') + (content.split(/\s+/).length>9?'…':''),
    content, source: source + (page ? ` · PDF page ${page}` : ` · passage ${i+1}`), page,
  }));
}
export function validStoredNote(note) {
  return note && typeof note.id === 'string' && typeof note.name === 'string' &&
    Array.isArray(note.entries) && note.entries.length <= 5000 &&
    (note.entries.length > 0 || isLocalScan(note.original)) &&
    note.entries.every(e => typeof e.content === 'string' && typeof e.topic === 'string' && typeof e.source === 'string') &&
    note.entries.reduce((n,e)=>n+e.content.length,0)<=LIMITS.chars;
}
export function isLocalScan(blob) {
  return blob instanceof Blob && blob.size > 0 && blob.size <= LIMITS.bytes &&
    ['application/pdf','image/jpeg','image/png','image/webp'].includes(blob.type);
}
export function excerptQuestions(entries, count = 6) {
  const sentences = entries.flatMap(e => {
    const lines = e.content.match(/[^.!?\n]+[.!?]?(?=\s|$)/g) || [e.content];
    return lines.map(s => ({ text:s.trim(), source:e.source }));
  }).filter(s => s.text.length>=45 && s.text.length<=360);
  const seen = new Set(), result=[];
  for (const s of sentences) {
    if (seen.has(s.text.toLowerCase())) continue;
    seen.add(s.text.toLowerCase());
    const choices = (s.text.match(/\b[A-Za-z][A-Za-z-]{4,}\b/g)||[]).filter(w=> !stop.has(w.toLowerCase()));
    const key = choices.sort((a,b)=>b.length-a.length)[0];
    if (!key) continue;
    const start = s.text.indexOf(key);
    result.push({ id:`cloze-${result.length}`, kind:'cloze', question:s.text.slice(0,start)+'________'+s.text.slice(start+key.length), answer:key, explanation:s.text, source:s.source });
    if (result.length>=count) break;
  }
  return result;
}
export function grade(question, answer) {
  const normalize = s => String(s).toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  return normalize(answer) === normalize(question.answer);
}
export function shuffle(items) {
  const out=[...items]; for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];} return out;
}
