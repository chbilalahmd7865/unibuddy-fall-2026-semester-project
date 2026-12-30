import {LIMITS, search, cleanText, splitText, validStoredNote, isLocalScan, excerptQuestions, grade} from './core.mjs?v=2.1.0';
import {IMAGE_TYPES, readPdf, readImage} from './scan-notes.mjs?v=2.1.0';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const data = window.UNIBUDDY_DATA;
const state = { notes:[], db:null, view:'home', detail:null, quiz:null, busy:false };
const views={home:'Overview',chat:'Ask UniBuddy',library:'Study library',quiz:'Practice quiz',planner:'Study planner'};
let toastTimer;
function el(tag, cls, text) { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; }
function button(text,fn,cls='button button-ghost') {const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
function toast(text){$('#toast').textContent=text;$('#toast').classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.add('hidden'),4500);}
function safeLink(url){try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
function citation(entry){const n=el('div','source');const url=safeLink(entry.url || entry.source);if(url){const a=el('a','',entry.sourceTitle || entry.source || 'View source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';n.append(a);}else n.textContent=entry.source || 'Supplied notes';return n;}
function collection(id){return data.collections.find(x=>x.id===id)||state.notes.find(x=>x.id===id);}
function sources(){return [...data.collections,...state.notes];}
function entriesFor(id){if(id==='all')return sources().flatMap(x=>x.entries);return collection(id)?.entries||[];}
function selectedId(query,fallback='math'){
  const q=query.toLowerCase();if(/software|testing|design|regression/.test(q))return 'software';if(/campus|admission|library|transport|hostel|scholarship|fee|iub|bus|deadline/.test(q))return 'campus';if(/math|vector|polynomial|scalar|matri/.test(q))return 'math';return fallback;
}
function view(name,focus=false){
  if(!views[name])name='home';state.view=name;
  $$('.view').forEach(n=>n.classList.toggle('hidden',n.id!==`view-${name}`));
  $$('.nav-item').forEach(n=>{const on=n.dataset.view===name;n.classList.toggle('active',on);if(on)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
  $('#view-label').textContent=views[name];if(location.hash!==`#${name}`)history.replaceState(null,'',`#${name}`);
  if(name==='library')renderLibrary();if(name==='quiz')quizHint();
  window.scrollTo({top:0,behavior:'instant'});if(focus)$('#main').focus({preventScroll:true});
}
function updateSelects(){
  const readable=sources().filter(item=>item.entries.length);
  const study=readable.filter(item=>item.id!=='campus');
  for(const [selector,items,all] of [['#chat-source',readable,true],['#quiz-source',study,false],['#plan-source',study,false]]){
    const select=$(selector),old=select.value;select.replaceChildren();
    if(all){const o=el('option','','All available sources');o.value='all';select.append(o);}
    for(const item of items){const o=el('option','',item.name);o.value=item.id;select.append(o);}
    if([...select.options].some(o=>o.value===old))select.value=old;
  }
  $('#library-count').textContent=String(sources().length-1);quizHint();
}
function emptyChat(){
  $('#chat-log').replaceChildren();message('buddy','A little clarity starts with one question. Ask about vector spaces, software testing or IUB—or add your own notes and search them here. I show source passages so you can check every answer.');suggestions();
}
function suggestions(){
  const id=$('#chat-source').value;
  const list=id==='campus'?['How do I apply for admission?','Does IUB have transport?','Where is the library?']:id==='software'?['What is regression testing?','Explain architectural design','Software quiz']:id.startsWith('note-')?['Show my notes','Make practice questions','Study cards']:['What is a vector space?','Software quiz','How do I apply for admission?'];
  $('#chat-suggestions').replaceChildren(...list.map(q=>button(q,()=>ask(q),'chip')));
}
function message(role,text,results=[]){
  const box=el('article',`message ${role==='user'?'user':'buddy'}`);box.append(el('div','message-label',role==='user'?'YOU':'UNIBUDDY'));
  const body=el('div','message-body');if(text)body.append(el('p','',text));
  for(const result of results){const p=el('section','result-excerpt');p.append(el('h3','',result.topic),el('p','',result.content),citation(result));body.append(p);}
  box.append(body);$('#chat-log').append(box);$('#chat-log').scrollTop=$('#chat-log').scrollHeight;
}
function ask(query){
  query=String(query).trim().slice(0,500);if(!query)return;message('user',query);$('#chat-input').value='';
  const chosen=$('#chat-source').value;let id=chosen==='all'?selectedId(query,'all'):chosen;
  const custom=collection(id)?.custom;const lower=query.toLowerCase();
  if(/^(hi|hello|hey|salam|assalam|menu|help)[!.\s]*$/.test(lower)){message('buddy','Welcome to your study space. Ask a topic question, open Practice quiz, or choose Add your notes to study your own material. Uploaded notes support source search, review cards and fill-in-the-blank practice.');return;}
  if(/\bquiz\b|practice questions/.test(lower)){
    if(id==='all'||id==='campus')id='math';$('#quiz-source').value=id;view('quiz',true);quizHint();toast('Choose your round and press Start my quiz.');return;
  }
  if(/study cards|flashcards/.test(lower)&&id!=='all'){view('library');showDetail(id,'cards');return;}
  if(/show my notes|show notes/.test(lower)&&custom){view('library');showDetail(id);return;}
  if(/\bupload\b|add my notes/.test(lower)){openUpload();message('buddy','Choose your file or paste its text in Add your notes. After import, select it in the source menu to start studying.');return;}
  const result=search(query,entriesFor(id),3);
  if(!result.length){message('buddy',custom?'I couldn’t find a close text match in these notes. Try a key term used in the document, or open it in Study library to browse the passages. I cannot infer answers that are not in the text.':'I couldn’t find a close match in the supplied material. Try a more specific topic, choose a source, or add your own notes. Current campus information should be confirmed with IUB.');return;}
  let intro=custom?'Here are the closest passages from your notes. These are source excerpts, not a generated explanation.':'Here are the closest references I found. Check that they answer your question; I match source text rather than reason through new problems.';
  if(id==='campus')intro='From the saved IUB campus guide (checked 23 December 2026). Confirm current details using the official links below.';
  message('buddy',intro,result);
}
function renderLibrary(){
  const grid=$('#library-list');grid.replaceChildren();
  for(const item of sources().filter(x=>x.id!=='campus')){
    const card=el('article','library-card');card.append(el('span','card-kicker',item.custom?'YOUR PERSONAL NOTES':'COURSE COLLECTION'),el('h3','',item.name),el('p','',item.description||'Your uploaded text, ready for source search and revision.'));
    const n=excerptQuestions(item.entries).length;
    const passageLabel = item.entries.length ? `${item.entries.length} ${item.custom?'passages':'topics'} · ${item.custom?`${n} revision prompts`:`${item.quizBank.length} checked questions`}` : 'Original scan available';
    card.append(el('div','note-meta',passageLabel+(item.custom?item.saved?' · Saved in this browser':' · This session only':'')));
    const actions=el('div','card-actions');
    if (isLocalScan(item.original)) actions.append(originalLink(item.original));
    if(item.entries.length) {
      actions.append(button('Read notes →',()=>showDetail(item.id)),button('Study cards',()=>showDetail(item.id,'cards')));
      if(!item.custom || n) actions.append(button('Quiz',()=>{$('#quiz-source').value=item.id;view('quiz',true);quizHint();}));
    }
    if(item.custom)actions.append(button('Remove',()=>confirmRemove(item,card),'text-button remove-note'));card.append(actions);grid.append(card);
  }
  const add=el('div','library-card empty-card');add.append(el('span','feature-icon','＋'),el('h3','','Make room for your notes.'),el('p','','Import a file or paste text. Only you can see your personal library on this device.'),button('Add your notes',openUpload));grid.append(add);
}
function confirmRemove(item,card){
  const confirm=el('div','quiz-feedback');confirm.append(el('p','',`Remove “${item.name}” and its saved text from this browser?`),button('Remove notes',async()=>{
    try{if(state.db)await dbRequest('readwrite',s=>s.delete(item.id));}catch{toast('Could not remove saved notes. Please try again.');return;}
    releaseOriginal(item.original);
    state.notes=state.notes.filter(n=>n.id!==item.id);if(state.detail===item.id){$('#note-detail').classList.add('hidden');state.detail=null;}
    if(state.quiz?.source===item.id){state.quiz=null;quizEmpty();}updateSelects();renderLibrary();toast('Notes removed from this browser.');
  }),button('Keep notes',()=>confirm.remove()));card.append(confirm);
}
function showDetail(id,mode='read',page=0){
  const item=collection(id);if(!item?.entries.length)return;state.detail=id;const detail=$('#note-detail');detail.replaceChildren();detail.classList.remove('hidden');
  const head=el('div','detail-heading'),titles=el('div');titles.append(el('h2','',item.name),el('p','',mode==='cards'?'Read the topic, recall what you know, then reveal the source text.':item.original?'Text from your scan. Check equations against the original.':'Source passages'));head.append(titles,button(mode==='cards'?'Read passages':'Study cards',()=>showDetail(id,mode==='cards'?'read':'cards')));if(isLocalScan(item.original))head.append(originalLink(item.original));detail.append(head);
  if(mode==='cards'){
    let current=0;const body=el('div','panel flashcard'),controls=el('div','flash-controls');let revealed=false;
    function draw(){const e=item.entries[current];body.replaceChildren(el('span','eyebrow',`CARD ${current+1} / ${item.entries.length}`),el('h3','',e.topic));if(revealed)body.append(el('p','',e.content),citation(e));else body.append(el('p','muted','What can you recall about this topic?'));body.append(button(revealed?'Hide passage':'Reveal source text',()=>{revealed=!revealed;draw();}));controls.replaceChildren(button('← Previous',()=>{current=(current-1+item.entries.length)%item.entries.length;revealed=false;draw();}),el('span','micro',`${current+1} of ${item.entries.length}`),button('Next →',()=>{current=(current+1)%item.entries.length;revealed=false;draw();}));}draw();detail.append(body,controls);
  }else{
    const start=page*12;for(const e of item.entries.slice(start,start+12)){const p=el('article','passage');p.append(el('h3','',e.topic),el('p','',e.content),citation(e));detail.append(p);}
    if(item.entries.length>12){const controls=el('div','flash-controls');if(page>0)controls.append(button('← Previous',()=>showDetail(id,'read',page-1)));controls.append(el('span','micro',`Passages ${start+1}–${Math.min(start+12,item.entries.length)} of ${item.entries.length}`));if(start+12<item.entries.length)controls.append(button('Next →',()=>showDetail(id,'read',page+1)));detail.append(controls);}
  }
  detail.scrollIntoView({behavior:'instant',block:'start'});
}
function quizHint(){const item=collection($('#quiz-source').value);$('#quiz-kind').textContent=item?.custom?'Word-recall practice made from exact sentences in your text. Not verified exam questions.':'Checked multiple-choice bank with source references. Three or six questions per round.';}
function quizEmpty(){const area=$('#quiz-area');area.replaceChildren();const empty=el('div','quiz-empty');empty.append(el('span','big-symbol','◇'),el('span','eyebrow','YOUR NEXT SMALL WIN'),el('h2','','Ready when you are.'),el('p','','Choose a subject and start a round. Every answer is a chance to learn.'));area.append(empty);}
function startQuiz(){
  const item=collection($('#quiz-source').value);if(!item)return;
  const count=Number($('#quiz-count').value);const questions=item.custom?excerptQuestions(item.entries,count):item.quizBank.slice(0,count);
  if(!questions.length){toast('These notes are too short for word-recall questions. Add a few longer sentences and try again.');return;}
  state.quiz={source:item.id,name:item.name,questions,index:0,answers:[],graded:false};renderQuiz();
}
function renderQuiz(){
  const quiz=state.quiz;if(!quiz)return quizEmpty();const area=$('#quiz-area');area.replaceChildren();
  if(quiz.index>=quiz.questions.length)return quizResult();
  const q=quiz.questions[quiz.index],progress=el('div','quiz-progress');progress.append(el('span','',`QUESTION ${quiz.index+1} / ${quiz.questions.length}`),el('span','',`${quiz.answers.filter(x=>x.correct).length} CORRECT`));
  const track=el('div','progress-track'),fill=el('span');fill.style.width=`${quiz.index/quiz.questions.length*100}%`;track.append(fill);area.append(progress,track,el('span','eyebrow',quiz.name),el('h2','quiz-question',q.question));
  if(q.kind==='cloze'){
    area.append(el('p','micro','Fill the blank with the exact missing word from your notes. Case does not matter.'));
    const form=el('form','quiz-cloze-form'),input=el('input');input.id='cloze-answer';input.autocomplete='off';input.required=true;input.maxLength=100;input.placeholder='Your missing word';input.setAttribute('aria-label','Missing word');const submit=el('button','button','Check answer');form.append(input,submit);form.addEventListener('submit',e=>{e.preventDefault();markQuiz(input.value);});area.append(form,button('Reveal answer',()=>markQuiz(''),'text-button'));}
  else for(const [letter,text] of Object.entries(q.options)){const opt=button('',()=>markQuiz(letter),'option');opt.dataset.answer=letter;opt.append(el('span','',letter),document.createTextNode(text));area.append(opt);}
  area.append(el('p','quiz-reset-note','Starting a new round replaces the current round. Scores stay in this session only.'));
}
function markQuiz(answer){
  const quiz=state.quiz;if(!quiz||quiz.graded||quiz.index>=quiz.questions.length)return;quiz.graded=true;
  const q=quiz.questions[quiz.index],correct=grade(q,answer);quiz.answers.push({question:q,answer,correct});
  $$('#quiz-area button,#quiz-area input').forEach(n=>n.disabled=true);
  $$('#quiz-area .option').forEach(n=>{if(n.dataset.answer===q.answer)n.classList.add('correct');else if(n.dataset.answer===answer)n.classList.add('incorrect');});
  const feedback=el('div',`quiz-feedback ${correct?'':'wrong'}`);feedback.append(el('strong','',correct?'A little win. Correct!':answer?'Keep going. Here’s the answer.':'Answer revealed.'),el('p','',q.kind==='cloze'?`Missing word: ${q.answer}`:`Correct answer: ${q.answer} · ${q.options[q.answer]}`),el('p','',q.explanation),citation(q),button(quiz.index===quiz.questions.length-1?'See my results →':'Next question →',()=>{quiz.index++;quiz.graded=false;renderQuiz();},'button'));$('#quiz-area').append(feedback);
}
function quizResult(){
  const quiz=state.quiz,score=quiz.answers.filter(a=>a.correct).length,area=$('#quiz-area');area.replaceChildren();const box=el('div','quiz-empty');box.append(el('span','eyebrow','A LITTLE MORE CONFIDENT'),el('div','score-number',String(score)));box.lastChild.append(el('span','',` / ${quiz.questions.length}`));box.append(el('h2','',score===quiz.questions.length?'Beautiful progress.':score>=quiz.questions.length/2?'You’re getting there.':'Every try teaches you.'),el('p','',`${quiz.name} · ${quiz.questions[0].kind==='cloze'?'Word recall practice':'Practice quiz'} complete.`),button('Practise again',startQuiz,'button'));box.lastChild.style.marginTop='22px';
  const review=el('div','result-list');for(const [i,a] of quiz.answers.entries()){const row=el('details');row.append(el('summary','',`${a.correct?'✓':'○'} Question ${i+1} · ${a.correct?'Correct':'Review'}`),el('p','',a.question.question),el('p','',`Your answer: ${a.answer||'Revealed'} · Correct: ${a.question.answer}`),el('p','',a.question.explanation),citation(a.question));review.append(row);}box.append(review);area.append(box);
}
function planStudy(event){
  event.preventDefault();const item=collection($('#plan-source').value);if(!item)return;const days=Number($('#plan-days').value),minutes=Number($('#plan-minutes').value);if(days<1||days>14||minutes<15||minutes>180)return;
  const output=$('#plan-output');output.replaceChildren(el('p','plan-intro',`Your suggested ${days}-day plan · ${minutes} minutes a day · ${item.name}. This is a revision suggestion, not an official syllabus.`));
  for(let d=0;d<days;d++){
    const from=Math.floor(d*item.entries.length/days),to=Math.floor((d+1)*item.entries.length/days),slice=item.entries.slice(from,Math.max(from+1,to));
    const topics=slice.slice(0,3).map(e=>e.topic).join(' · ')+(slice.length>3?` · +${slice.length-3} more passages`:'');
    const rest=minutes>=30?5:0,read=Math.floor((minutes-rest)*.5),recall=Math.floor((minutes-rest)*.25),practice=minutes-rest-read-recall;
    const card=el('article','plan-day'),body=el('div');card.append(el('div','day-number',String(d+1).padStart(2,'0')));body.append(el('h3','',d===days-1?'Bring it together':'Build a little understanding'));
    const list=el('ul');list.append(el('li','',`${read} min · Read: ${topics}`),el('li','',`${recall} min · Close your notes and recall the key ideas.`),el('li','',`${practice} min · Answer practice questions or review your study cards.`));if(rest)list.append(el('li','',`${rest} min · Take a screen-free break.`));body.append(list,el('p','micro',`Focus: passages ${from+1}–${Math.max(from+1,to)}. Adjust the pace to suit you.`));card.append(body);output.append(card);
  }
}
async function openDB(){
  return new Promise((resolve,reject)=>{const r=indexedDB.open('unibuddy-local-library',1);r.onupgradeneeded=()=>r.result.createObjectStore('notes',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Database blocked'));});
}
function dbRequest(mode,action){return new Promise((resolve,reject)=>{const tx=state.db.transaction('notes',mode);const req=action(tx.objectStore('notes'));let result;req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
function openUpload(){if(!$('#upload-dialog').open)$('#upload-dialog').showModal();}
function uploadStatus(text,error=false){$('#upload-status').textContent=text;$('#upload-status').classList.toggle('error',error);}
const originalUrls = new WeakMap();
function originalLink(blob, page) {
  if (!originalUrls.has(blob)) originalUrls.set(blob, URL.createObjectURL(blob));
  const link = el('a', 'button button-ghost', 'Open original scan ↗');
  link.href = originalUrls.get(blob) + (page ? `#page=${page}` : '');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}
function releaseOriginal(blob) {
  const url = originalUrls.get(blob);
  if (url) URL.revokeObjectURL(url);
  originalUrls.delete(blob);
}
let currentImport;
let review;
function busy(value){
  state.busy=value;
  for(const selector of ['#paste-add','#note-file','#ocr-mode','#force-scan','#scan-save','#scan-discard']) $(selector).disabled=value;
  $('[data-close="upload-dialog"]').disabled=value;
  $('#cancel-import').classList.toggle('hidden',!value||!currentImport);
  $('#drop-zone').setAttribute('aria-busy',String(value&&Boolean(currentImport)));
}
function resetReview(keepOriginal=false) {
  if (review && !keepOriginal) releaseOriginal(review.original);
  review = null;
  $('#scan-review').classList.add('hidden');
  $('#upload-fields').classList.remove('hidden');
  $('#scan-original').replaceChildren();
  $('#scan-text').value = '';
  $('#note-file').value = '';
}
function updateReview() {
  const item = review.pages[review.index];
  $('#scan-review-title').textContent = review.name;
  $('#scan-page').textContent = item.page ? `PDF page ${item.page} of ${review.pages.length}` : 'Image transcript';
  $('#scan-text').value = item.text;
  $('#scan-original').replaceChildren(originalLink(review.original, item.page));
  $('#scan-prev').disabled = review.index === 0;
  $('#scan-next').disabled = review.index === review.pages.length - 1;
  updateReviewSaveLabel();
}
function updateReviewSaveLabel() {
  const length = review.pages.reduce((count, item) => count + item.text.trim().length, 0);
  $('#scan-save').textContent = length >= 30 ? 'Add reviewed notes →' : 'Keep original scan →';
}
function openReview(file, type, pages) {
  // Explicit image/PDF MIME types keep the local viewer in the appropriate renderer.
  review = { name:file.name, original:file.slice(0, file.size, type), pages, index:0 };
  $('#upload-fields').classList.add('hidden');
  $('#scan-review').classList.remove('hidden');
  uploadStatus('');
  updateReview();
  $('#scan-review-title').focus();
}
async function saveNote(name,entries,original){
  if(!original&&entries.reduce((n,e)=>n+e.content.length,0)<30)throw new Error('I couldn’t read enough text. Check the file or paste at least 30 characters of notes.');
  const chars=entries.reduce((n,e)=>n+e.content.length,0);if(chars>LIMITS.chars)throw new Error('These notes contain too much text. Split them into smaller chapters (up to 250,000 characters each).');
  if(state.notes.length>=LIMITS.notes)throw new Error('Your library has 20 uploads. Remove an old note before adding another.');
  const description = entries.length ? 'Your own notes · search passages, review study cards and practise missing words.' : 'Open the original to study the scan visually.';
  const note={id:`note-${crypto.randomUUID()}`,name:name.slice(0,90),entries,custom:true,created:Date.now(),saved:false,description};
  if (original) note.original = original;
  if($('#remember-notes').checked&&state.db){try{note.saved=true;await dbRequest('readwrite',s=>s.put(note));}catch{note.saved=false;}}
  state.notes.push(note);updateSelects();
  if (entries.length) { $('#chat-source').value=note.id;$('#quiz-source').value=note.id;$('#plan-source').value=note.id;suggestions(); }
  resetReview(Boolean(original));
  $('#upload-dialog').close();$('#paste-title').value='';$('#paste-text').value='';uploadStatus('');view('library',true);
  if (entries.length) showDetail(note.id);
  toast(note.saved?'Your notes are ready. Saved in this browser.':'Your notes are ready for this session.');
}
async function importFile(file){
  if(!file||state.busy)return;
  const controller = new AbortController();
  currentImport = controller;
  busy(true);uploadStatus('Reading your file on this device…');
  let reader;
  const handwriting = $('#ocr-mode').value === 'handwriting';
  const options = {
    forceScan: handwriting || $('#force-scan').checked,
    signal: controller.signal,
    status: uploadStatus,
    async getReader() {
      if (!reader) {
        uploadStatus('Loading the scan reader on this device…');
        if (handwriting) {
          const { createHandwritingReader } = await import('./paddle-reader.mjs?v=2.1.0');
          const engine = await createHandwritingReader({ signal: controller.signal });
          reader = { recognize: async canvas => (await engine.recognize(canvas)).text, close: () => engine.dispose() };
        } else {
          const { openScanReader } = await import('./ocr-reader.mjs?v=2.1.0');
          reader = await openScanReader(controller.signal);
        }
      }
      controller.signal.throwIfAborted();
      return reader;
    },
  };
  try{
    if(file.size>LIMITS.bytes)throw new Error('This file is larger than 10 MB. Please split it into smaller files.');
    const extension=file.name.split('.').pop().toLowerCase();let entries=[];
    if(['txt','md','markdown'].includes(extension)){entries=splitText(await file.text(),file.name);}
    else if(extension==='pdf'){
      const { pages, recognized } = await readPdf(file, options);
      controller.signal.throwIfAborted();
      if (recognized) { openReview(file, 'application/pdf', pages); return; }
      entries = pages.flatMap(item => splitText(item.text, file.name, item.page));
    } else if(extension==='docx'){
      uploadStatus('Reading Word document locally…');await loadWord();const result=await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});entries=splitText(result.value,file.name);
    } else if (Object.hasOwn(IMAGE_TYPES, extension)) {
      const pages = await readImage(file, options);
      openReview(file, IMAGE_TYPES[extension], pages);
      return;
    }else throw new Error('Choose a PDF, DOCX, TXT, Markdown, JPG, PNG or WebP file.');
    controller.signal.throwIfAborted();
    await saveNote(file.name,entries);
  }catch(error){
    if(controller.signal.aborted) uploadStatus('Reading stopped. You can choose another file.');
    else {
      console.warn('Note import failed:',error?.name||'Error');
      uploadStatus(error?.name==='PasswordException'?'This PDF is password protected. Use an unlocked copy or paste its text.':error?.message?.includes('fetch')||error?.message?.includes('import')?'The document reader could not load. Refresh the page and try again, or paste the text below.':error.message||'Could not read this file. Try pasting its text.',true);
    }
    $('#note-file').value='';
  } finally {
    try { await reader?.close(); } catch { /* Recognition is complete, even if worker cleanup failed. */ }
    currentImport = null;
    busy(false);
  }
}
let wordPromise;
function loadWord(){if(window.mammoth)return Promise.resolve();if(!wordPromise)wordPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('./mammoth.browser.min.js',import.meta.url).href;script.onload=resolve;script.onerror=()=>{script.remove();wordPromise=null;reject(new Error('Could not load the Word reader. Paste your notes instead.'));};document.head.append(script);});return wordPromise;}
// Event bindings.
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view,true)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.go,true)));
$('.brand').addEventListener('click',e=>{e.preventDefault();view('home');});
window.addEventListener('hashchange',()=>view(location.hash.slice(1)));
$$('.upload-open').forEach(b=>b.addEventListener('click',openUpload));
$$('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
$('#upload-dialog').addEventListener('cancel',e=>{if(state.busy)e.preventDefault();});
$('#upload-dialog').addEventListener('close',()=>{resetReview();uploadStatus('');});
$('#cancel-import').addEventListener('click',()=>{
  currentImport?.abort();
  uploadStatus('Stopping after the current step…');
});
$('#ocr-mode').addEventListener('change',()=>{
  $('.scan-help').textContent = $('#ocr-mode').value === 'handwriting'
    ? 'Handwriting mode reads every PDF page. The first use downloads the reader. Check equations and symbols against the original.'
    : 'PDF limit: 100 pages. Clear, upright scans work best. Handwriting and equations can need corrections.';
});
$('#scan-text').addEventListener('input',()=>{review.pages[review.index].text=$('#scan-text').value;updateReviewSaveLabel();});
$('#scan-prev').addEventListener('click',()=>{review.index--;updateReview();});
$('#scan-next').addEventListener('click',()=>{review.index++;updateReview();});
$('#scan-discard').addEventListener('click',()=>{resetReview();uploadStatus('');$('#note-file').focus();});
$('#scan-save').addEventListener('click',async()=>{
  if(!review||state.busy)return;
  busy(true);
  try {
    const entries = review.pages.flatMap(item=>splitText(item.text,review.name,item.page));
    const size = entries.reduce((count,item)=>count+item.content.length,0);
    await saveNote(review.name,size>=30?entries:[],review.original);
  } catch (error) { uploadStatus(error.message,true); }
  finally { busy(false); }
});
$('#about-open').addEventListener('click',()=>$('#about-dialog').showModal());
const mobileAbout=button('About & privacy',()=>$('#about-dialog').showModal(),'text-button');
$('.home-footer').append(mobileAbout);
$('#campus-card').addEventListener('click',()=>{$('#chat-source').value='campus';suggestions();view('chat',true);});
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();ask($('#chat-input').value);});
$('#chat-clear').addEventListener('click',emptyChat);$('#chat-source').addEventListener('change',suggestions);
$('#quiz-source').addEventListener('change',quizHint);$('#quiz-start').addEventListener('click',startQuiz);
$('#planner-form').addEventListener('submit',planStudy);
$('#note-file').addEventListener('change',()=>importFile($('#note-file').files[0]));
$('#paste-add').addEventListener('click',async()=>{if(state.busy)return;busy(true);try{const text=cleanText($('#paste-text').value);if(text.length<30)throw new Error('Paste at least 30 characters of notes to get started.');const title=$('#paste-title').value.trim()||'My pasted notes';await saveNote(title,splitText(text,title));}catch(e){uploadStatus(e.message,true);}finally{busy(false);}});
const drop=$('#drop-zone');for(const ev of ['dragenter','dragover'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('dragging');});for(const ev of ['dragleave','drop'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('dragging');});drop.addEventListener('drop',e=>{if(e.dataTransfer.files.length>1){uploadStatus('Add one file at a time so each subject gets its own collection.',true);return;}importFile(e.dataTransfer.files[0]);});
updateSelects();emptyChat();quizEmpty();view(location.hash.slice(1));
try{state.db=await openDB();const saved=await dbRequest('readonly',s=>s.getAll());state.notes=saved.filter(validStoredNote).slice(0,LIMITS.notes).map(n=>({...n,custom:true,saved:true}));updateSelects();if(state.view==='library')renderLibrary();}catch{state.db=null;$('#remember-notes').checked=false;$('#remember-notes').disabled=true;}
