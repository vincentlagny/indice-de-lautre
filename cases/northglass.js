/* Moteur dossier 002. Local, sans réseau obligatoire. */
(function(){
"use strict";
const D=window.NORTHGLASS_DATA;
if(!D||!Array.isArray(D.chapters)||D.chapters.length!==5)return;
const PREFIX="indice-de-lautre:002:v1:",ACTIVE="indice-de-lautre:active-case:v1";
const V=window.NGVisual;
const CASE_TITLE="Les empreintes du papier";
const names={A:"Thomas Bennett",B:"Emily Carter"};
const portrait={A:"bennett",B:"carter"};
const escapeHTML=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=x=>String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
function hash(x){let h=2166136261;for(const c of norm(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function accepts(q,x){return q.hashes.includes(hash(x))}
function fresh(){return {version:1,chapters:D.chapters.map(()=>({brief:false,seen:[],own:false,received:false,common:[false,false],hints:[],hintLevels:{}})),notes:"",current:0,tab:"brief",closed:false}}
function complete(x){return x.brief&&x.own&&x.received&&x.common.every(Boolean)}
function unlocked(s,i){return Number.isInteger(i)&&i>=0&&i<D.chapters.length&&(i===0||s.chapters.slice(0,i).every(complete))}
function valid(s){
if(!s||s.version!==1||!Array.isArray(s.chapters)||s.chapters.length!==D.chapters.length||typeof s.notes!=="string"||s.notes.length>60000||!Number.isInteger(s.current)||typeof s.closed!=="boolean"||!["brief","evidence","exchange","report","map","notes","save","summary"].includes(s.tab))return false;
for(let i=0;i<s.chapters.length;i++){const c=s.chapters[i];if(!c||!["brief","own","received"].every(k=>typeof c[k]==="boolean")||!Array.isArray(c.seen)||c.seen.some(n=>!Number.isInteger(n)||n<0||n>3)||!Array.isArray(c.common)||c.common.length!==2||c.common.some(x=>typeof x!=="boolean")||!Array.isArray(c.hints)||c.hints.some(x=>!["own","c0","c1"].includes(x)))return false;if(c.hintLevels!==undefined&&(!c.hintLevels||typeof c.hintLevels!=="object"||Array.isArray(c.hintLevels)||Object.entries(c.hintLevels).some(([k,v])=>!["own","c0","c1"].includes(k)||!Number.isInteger(v)||v<1||v>3)))return false;if((c.own&&!c.brief)||(c.received&&!c.own)||(c.common.some(Boolean)&&!c.received)||(c.common[1]&&!c.common[0]))return false;if(i>0&&(c.brief||c.own||c.received||c.common.some(Boolean)||c.seen.length)&&!unlocked(s,i))return false}
return unlocked(s,s.current)&&(!s.closed||s.chapters.every(complete));
}
function suggested(x){return !x.brief?"brief":!x.own?"evidence":!x.received?"exchange":"report"}
function stateFor(s,i){return complete(s.chapters[i])?"done":unlocked(s,i)?"active":"locked"}
function read(r){try{const x=JSON.parse(localStorage.getItem(PREFIX+r));return valid(x)?x:null}catch(e){return null}}
function active(r){try{return localStorage.getItem(ACTIVE)==="002:"+r&&!!read(r)}catch(e){return false}}
function exists(r){return !!read(r)}
function clearActive(){try{localStorage.removeItem(ACTIVE)}catch(e){}}
function mount(opts){
 const r=opts.role;if(!["A","B"].includes(r))return;
 const app=opts.app, status=opts.status, icon=opts.icon, service=opts.service;
 let s=read(r)||fresh(),storageOK=true;
 function save(){try{localStorage.setItem(PREFIX+r,JSON.stringify(s));localStorage.setItem(ACTIVE,"002:"+r);status.textContent="Sauvegarde locale active"}catch(e){storageOK=false;status.textContent="Sauvegarde indisponible";if(opts.warn)opts.warn()}}
 function el(id){return document.getElementById(id)}
 function bind(id,fn){const n=el(id);if(n)n.onclick=fn}
 function go(tab){s.tab=tab;save();render();app.scrollIntoView({block:"start"})}
 function feedback(id,msg,ok=false){const n=el(id);if(n){n.textContent=msg;n.className=ok?"ok":"error"}}
 function author(label){return '<div class="brief-author"><img class="portrait" src="assets/morgan.jpg" alt="" width="54" height="54"><div><div class="eyebrow">'+escapeHTML(label)+'</div><strong>Capitaine Jack Morgan</strong></div></div>'}
 function navButton(k,label,st){const locked=st==="locked";return '<button type="button" data-ctab="'+k+'" '+(locked?'disabled ':'')+'aria-current="'+(s.tab===k)+'" '+(st?'data-step="'+st+'" aria-label="'+label+' : '+({done:"Terminée",active:"En cours",locked:"Verrouillée"}[st])+'"':'')+'>'+(st?icon(st):service({map:"carte",notes:"notes",save:"sauvegarde"}[k]))+label+'</button>'}
 function docBody(body){let out="",rows=[];function flush(){if(!rows.length)return;const max=Math.max(...rows.map(x=>x.length));out+='<div class="er-table-wrap"><table class="er-table"><tbody>'+rows.map((row,i)=>'<tr>'+Array.from({length:max},(_,j)=>'<'+(i===0?'th':'td')+'>'+escapeHTML(row[j]||"")+'</'+(i===0?'th':'td')+'>').join("")+'</tr>').join("")+'</tbody></table></div>';rows=[]}for(const line of body.split("\n")){if(line.includes(" | "))rows.push(line.split(" | "));else{flush();if(line.trim())out+="<p>"+escapeHTML(line)+"</p>"}}flush();return out}
 function qform(q,id,done){return '<form id="'+id+'"><label for="'+id+'Input">'+escapeHTML(q.prompt)+'</label>'+(done?'<p class="ok">✓ Constat validé.</p>':'<input id="'+id+'Input" autocomplete="off" required maxlength="120"><button>Valider</button><output id="'+id+'Msg" aria-live="polite"></output>')+'</form>'}
 function hintLevel(x,k){return x.hintLevels?.[k]||(x.hints.includes(k)?1:0)}
 function hintTexts(q){return Array.isArray(q.hints)&&q.hints.length?q.hints:[q.hint]}
 function hintButton(key,q,x){const hs=hintTexts(q),lv=Math.min(hintLevel(x,key),hs.length);return '<button type="button" class="secondary er-hint" data-hint="'+key+'" '+(lv>=hs.length?'disabled':'')+'>'+(lv>=hs.length?'Tous les indices consultés':lv?'Indice suivant ('+(lv+1)+'/'+hs.length+')':'Demander un indice à Jack')+'</button><div class="muted" id="hint-'+key+'" aria-live="polite">'+hs.slice(0,lv).map((t,i)=>'<p><strong>Indice '+(i+1)+'/'+hs.length+' :</strong> '+escapeHTML(t)+'</p>').join("")+'</div>'}
 function bindHints(x,c,side){app.querySelectorAll("[data-hint]").forEach(b=>b.onclick=()=>{const k=b.dataset.hint,q=k==="own"?side.own:c.common[Number(k.slice(1))],hs=hintTexts(q),lv=Math.min(hintLevel(x,k)+1,hs.length);if(!x.hints.includes(k))x.hints.push(k);if(!x.hintLevels)x.hintLevels={};x.hintLevels[k]=lv;save();const n=el("hint-"+k);n.innerHTML=hs.slice(0,lv).map((t,i)=>'<p><strong>Indice '+(i+1)+'/'+hs.length+' :</strong> '+escapeHTML(t)+'</p>').join("");b.disabled=lv>=hs.length;b.textContent=b.disabled?"Tous les indices consultés":"Indice suivant ("+(lv+1)+"/"+hs.length+")"})}
 function render(){
  document.title=CASE_TITLE+" | L’Indice de l’autre";
  const i=s.current,c=D.chapters[i],x=s.chapters[i],side=c[r],partner=names[r==="A"?"B":"A"];
  const steps={brief:x.brief?"done":"active",evidence:x.own?"done":x.brief?"active":"locked",exchange:x.received?"done":x.own?"active":"locked",report:complete(x)?"done":x.received?"active":"locked"};
  if(steps[s.tab]==="locked")s.tab=suggested(x);
  if(s.tab==="summary"&&!s.chapters.every(complete))s.tab=suggested(x);
  const completed=s.chapters.filter(complete).length;
  const n=s.chapters.reduce((a,b)=>a+Number(b.brief)+Number(b.own)+Number(b.received)+b.common.filter(Boolean).length,0);
  app.innerHTML='<div class="terminal-id"><img class="portrait" src="assets/'+portrait[r]+'.jpg" alt="" width="64" height="64"><div><div class="eyebrow">Terminal personnel · Dossier 002</div><h2 style="margin:5px 0">'+names[r]+'</h2></div></div><div class="er-case-title"><div class="eyebrow">AFFAIRE 002 · MANHATTAN</div><h1>'+escapeHTML(CASE_TITLE)+'</h1><p class="muted">'+completed+' / 5 chapitres terminés</p><div class="progress" aria-label="Progression '+n+' sur 25"><span style="width:'+n/25*100+'%"></span></div></div>'+
  '<details class="er-chapter-list" '+(s.tab==="summary"?'open':'')+'><summary>Chapitre '+(i+1)+' / 5 · '+escapeHTML(c.title)+'</summary><div class="er-chapter-grid">'+D.chapters.map((ch,j)=>'<button type="button" class="secondary" data-chapter="'+j+'" '+(unlocked(s,j)?'':'disabled')+' aria-current="'+(j===i)+'">'+icon(stateFor(s,j))+' '+(j+1)+'. '+(unlocked(s,j)?escapeHTML(ch.title):"Chapitre verrouillé")+'</button>').join("")+'</div></details>'+
  '<nav aria-label="Services du dossier">'+navButton("brief","Briefing",steps.brief)+navButton("evidence","Pièces à conviction",steps.evidence)+navButton("exchange","Transmission",steps.exchange)+navButton("report","Rapport commun",steps.report)+navButton("map","Carte",null)+navButton("notes","Carnet",null)+navButton("save","Sauvegarde",null)+'</nav><div class="step-legend"><span>'+icon("done")+' Terminée</span><span>'+icon("active")+' En cours</span><span>'+icon("locked")+' Verrouillée</span></div><section id="erView"></section>';
  app.querySelectorAll("[data-chapter]").forEach(b=>b.onclick=()=>{const j=Number(b.dataset.chapter);if(!unlocked(s,j))return;s.current=j;s.tab=suggested(s.chapters[j]);save();render()});
  app.querySelectorAll("[data-ctab]").forEach(b=>b.onclick=()=>{if(!b.disabled)go(b.dataset.ctab)});
  const v=el("erView");
  if(s.tab==="brief"){
   v.innerHTML='<section class="panel">'+author("Chapitre "+(i+1)+" · Briefing")+'<h2>'+escapeHTML(c.title)+'</h2>'+(V?V.figure(c.scene):'')+(i>0?'<details class="mission-guide"><summary>Précédemment</summary><p>'+escapeHTML(D.chapters[i-1].next)+'</p></details>':'')+'<p>'+escapeHTML(c.brief)+'</p><div class="mission-guide"><h3>Ta mission personnelle</h3><p>'+escapeHTML(side.mission)+'</p><ol><li>Lis les quatre pièces de ton dossier, puis valide ton constat.</li><li>Échange ton code avec '+partner+'. Le code ne remplace pas vos indices.</li><li>Lis le briefing de coopération. Comparez vos dossiers et répondez aux deux questions communes.</li></ol></div><button id="erBegin">'+(x.brief?"Consulter mes pièces":"Prendre connaissance de la mission")+'</button></section>';
   bind("erBegin",()=>{x.brief=true;go("evidence")});
  }
  if(s.tab==="evidence"){
   v.innerHTML='<section class="panel"><div class="eyebrow">Dossier '+r+' · Chapitre '+(i+1)+'</div><h2>Pièces à conviction</h2><p>'+escapeHTML(side.mission)+'</p><div class="mission-guide"><p>Les pièces appartiennent à ton parcours. Lis-les toutes ; certaines servent à ta validation et d’autres seront indispensables à ton partenaire.</p>'+(x.own?'<button id="erToExchange" type="button">Reprendre la coopération</button>':'')+'</div>'+side.docs.map((d,j)=>'<article class="doc er-doc" id="erDoc'+j+'" tabindex="-1"><div class="eyebrow">PIÈCE '+r+(i+1)+'-'+(j+1)+' · '+escapeHTML(d.kind)+'</div><h3>'+escapeHTML(d.title)+'</h3>'+((V&&d.visual)?V.figure(d.visual):'')+docBody(d.body)+'<label class="er-seen"><input type="checkbox" data-seen="'+j+'" '+(x.seen.includes(j)?'checked':'')+'> Pièce consultée</label></article>').join("")+
   (c.external&&c.external.role===r?'<aside class="mission-guide"><h3>Exploration géographique</h3><a class="action secondary" href="'+escapeHTML(c.external.url)+'" target="_blank" rel="noopener noreferrer">'+escapeHTML(c.external.label)+' ↗</a>'+(c.external.mapsUrl?'<a class="action secondary" href="'+escapeHTML(c.external.mapsUrl)+'" target="_blank" rel="noopener noreferrer">Google Maps / Street View ↗</a>':'')+'<p>'+escapeHTML(c.external.fallback)+'</p><details><summary>Ouvrir le plan de secours hors ligne</summary>'+(V?V.figure(c.fallbackVisual):'')+'</details></aside>':'')+
   '<h3>Constat individuel</h3><p>Cette validation ouvre la transmission ; elle ne résout pas le chapitre.</p>'+qform(side.own,"erOwn",x.own)+(x.own?'<button id="erToExchange2">Poursuivre la coopération</button>':hintButton("own",side.own,x))+'</section>';
   app.querySelectorAll("[data-seen]").forEach(b=>b.onchange=()=>{const j=Number(b.dataset.seen);x.seen=b.checked?[...new Set([...x.seen,j])]:x.seen.filter(n=>n!==j);save()});
   if(!x.own)el("erOwn").onsubmit=e=>{e.preventDefault();if(accepts(side.own,el("erOwnInput").value)){x.own=true;go("exchange")}else feedback("erOwnMsg","Constat non validé. Relis tes pièces ou demande un indice.")};
   bind("erToExchange",()=>go(x.received?"report":"exchange"));bind("erToExchange2",()=>go(x.received?"report":"exchange"));bindHints(x,c,side);
  }
  if(s.tab==="exchange"){
   v.innerHTML='<section class="panel">'+author("Transmission · "+(i+1))+'<h2>Échange des codes</h2><p>Tu as validé ton constat individuel. Demande à '+partner+' de faire de même. Les codes confirment uniquement la progression de chacun.</p><div class="case-task"><p class="eyebrow">Ton code à transmettre</p><p class="code">'+escapeHTML(side.code)+'</p><button id="erCopy" class="secondary" type="button">Copier mon code</button><output id="copyMsg" aria-live="polite"></output></div><div class="case-task"><h3>Code reçu de '+partner+'</h3>'+(x.received?'<p class="ok">✓ Code validé. Le rapport commun est ouvert.</p><button id="erToReport">Lire les consignes de coopération</button>':'<form id="erReceive"><label for="erPartner">Code de ton partenaire</label><input id="erPartner" required autocomplete="off" maxlength="24"><button>Valider le code</button><output id="erReceiveMsg" aria-live="polite"></output></form>')+'</div></section>';
   bind("erCopy",async()=>{try{await navigator.clipboard.writeText(side.code);feedback("copyMsg","Code copié.",true)}catch(e){feedback("copyMsg","Copie manuelle : sélectionne le code.")}});
   if(!x.received)el("erReceive").onsubmit=e=>{e.preventDefault();if(hash(el("erPartner").value)===side.partnerHash){x.received=true;go("report")}else feedback("erReceiveMsg","Code non reconnu pour ce chapitre et ce personnage.")};
   bind("erToReport",()=>go("report"));
  }
  if(s.tab==="report"){
   const done=complete(x);
   v.innerHTML='<section class="panel">'+author("Nouveau briefing · Coopération")+'<h2>Rapport commun</h2><div class="mission-guide"><h3>Ce que vous devez partager</h3><p>'+escapeHTML(r==="A"?c.shareA:c.shareB)+'</p><p>Comparez les deux dossiers ensemble. Chacun doit saisir les mêmes conclusions sur son propre terminal. Vous pouvez revenir à vos pièces sans perdre votre progression.</p><button type="button" id="erReview" class="secondary">Relire mes pièces</button></div>'+
   c.common.map((q,j)=>'<div class="case-task"><div class="eyebrow">Déduction commune '+(j+1)+' / 2</div>'+(j===1&&!x.common[0]?'<p class="muted">'+icon("locked")+' Validez d’abord la première déduction.</p>':qform(q,"erCommon"+j,x.common[j])+(!x.common[j]&&(j===0||x.common[0])?hintButton("c"+j,q,x):""))+'</div>').join("")+
   (done?'<div class="mission-guide"><h3 class="ok">'+icon("done")+' Chapitre terminé</h3><div class="eyebrow">'+(i===4?'Épilogue':'Suite des événements')+'</div><p>'+escapeHTML(c.next)+'</p><button id="erNext">'+(i===D.chapters.length-1?"Lire le bilan de l’affaire":"Ouvrir le chapitre suivant")+'</button></div>':'')+'</section>';
   bind("erReview",()=>go("evidence"));
   c.common.forEach((q,j)=>{const f=el("erCommon"+j);if(f&&!x.common[j])f.onsubmit=e=>{e.preventDefault();if(accepts(q,el("erCommon"+j+"Input").value)){x.common[j]=true;save();render();const next=el(j===0?"erCommon1Input":"erNext");if(next)next.scrollIntoView({block:"center"})}else feedback("erCommon"+j+"Msg","Conclusion non validée. Recoupez les éléments indiqués par Jack.")}});
   bind("erNext",()=>{if(!done)return;if(i<D.chapters.length-1){s.current=i+1;go(suggested(s.chapters[i+1]))}else{s.closed=true;go("summary")}});
   bindHints(x,c,side);
  }
  if(s.tab==="map"){
   v.innerHTML='<section class="panel"><h2>'+service("carte")+' Carte du secteur</h2>'+(V?V.figure('avenue'):'')+'<p>Explore les repères publics de Manhattan. Les plans utiles apparaissent dans les dossiers au moment de la mission. Les recherches sont possibles hors connexion grâce aux plans intégrés.</p><div class="toolbar"><a class="action secondary" target="_blank" rel="noopener noreferrer" href="https://earth.google.com/web/">Google Earth ↗</a></div></section>';
  }
  if(s.tab==="notes"){
   v.innerHTML='<section class="panel"><h2>'+service("notes")+' Carnet personnel</h2><p>Note tes hypothèses, les éléments confiés par ton partenaire et les contradictions à vérifier. Ce carnet reste accessible dans tous les chapitres du dossier 002.</p><label for="erNotes">Mes notes</label><textarea id="erNotes" maxlength="60000" rows="12"></textarea><p class="muted">Enregistrement automatique sur cet appareil.</p></section>';
   const n=el("erNotes");n.value=s.notes;n.oninput=()=>{s.notes=n.value;save()};
  }
  if(s.tab==="save"){
   v.innerHTML='<section class="panel"><h2>'+service("sauvegarde")+' Sauvegarde du dossier 002</h2><p>La progression de cette affaire est enregistrée séparément des affaires précédentes. Exporte régulièrement une copie pour conserver tes indices et tes notes.</p><div class="next-action"><button id="erExport">Exporter ma sauvegarde</button><button id="erBack" class="secondary">Retour au commissariat</button></div><label for="erImport">Importer une sauvegarde du dossier 002</label><input id="erImport" type="file" accept=".json,application/json"><output id="erImportMsg" aria-live="polite"></output><p class="muted">Un fichier de l’autre personnage ne peut pas remplacer ta sauvegarde.</p></section>';
   bind("erExport",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({caseId:"002",role:r,state:s},null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="indice-002-"+r+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
   bind("erBack",()=>{clearActive();opts.back()});
   el("erImport").onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>300000)throw Error();const v=JSON.parse(await f.text());if(v.caseId!=="002"||v.role!==r||!valid(v.state))throw Error();if(confirm("Remplacer la progression du dossier 002 par cette sauvegarde ?")){s=v.state;save();render()}}catch(e){feedback("erImportMsg","Sauvegarde incompatible ou illisible.")}};
  }
  if(s.tab==="summary"){
   v.innerHTML='<section class="panel">'+author("Rapport de clôture · Dossier 002")+'<h2 class="ok">'+icon("done")+' Affaire résolue</h2><p>'+escapeHTML(D.ending)+'</p><div class="mission-guide"><h3>Votre bilan</h3><p>5 chapitres terminés, 20 pièces dans ton dossier, 10 déductions communes validées. Merci d’avoir travaillé ensemble.</p><p>Tu peux consulter les chapitres terminés, exporter ton dossier ou revenir au commissariat.</p><div class="next-action"><button id="erSummarySave">Sauvegarder le dossier</button><button id="erSummaryBack" class="secondary">Retour au commissariat</button></div></div></section>';
   bind("erSummarySave",()=>go("save"));bind("erSummaryBack",()=>{clearActive();opts.back()});
  }
  if(V)V.bind(v);
  if(s.closed&&s.tab!=="summary"){const b=document.createElement("button");b.className="secondary";b.textContent="Consulter le bilan final";b.onclick=()=>go("summary");v.appendChild(b)}
  if(!storageOK){const p=document.createElement("p");p.className="error";p.textContent="Stockage local indisponible : exporte ta sauvegarde avant de quitter.";v.appendChild(p)}
 }
 save();render();
}
window.Northglass={title:CASE_TITLE,mount,active,exists,clearActive,logic:{fresh,valid,unlocked,complete,accepts,hash,suggested}};
})();
