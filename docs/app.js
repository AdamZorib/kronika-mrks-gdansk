'use strict';
const D = window.MRKS;
const local = window.LOCAL_MEDIA;
const open = new Set(window.PUBLIC_PRESS || []);
const shown = pic => local || open.has(pic);
const file = pic => (local ? 'zbiory/' : 'wycinki/') + pic;
const $ = s => document.querySelector(s);
const main = $('#tresc');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pad = n => String(n).padStart(2, '0');
const clean = s => s.replace(/\[[\d,]+\]/g,'');
const arrow = '<span class="arr" aria-hidden="true">→</span>';
const link = (url, label, cls='') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`;
const source = n => link(D.sources[n][1], D.sources[n][0]);
const cite = s => esc(s).replace(/(^|\s)([aiouwzAIOUWZ]) /g,'$1$2\u00a0').replace(/\[([\d,]+)\]/g, (_,refs) => '<sup>'+refs.split(',').map(n =>
  `<a href="#zrodla/${n}" title="${esc(D.sources[n][0])}" aria-label="Źródło ${n}">${n}</a>`).join(', ')+'</sup>');
const num = (collection, n) => collection[n-1];
const para = s => `<p>${cite(s)}</p>`;
const section = (small, big, intro='') => `<div class="pagehead"><span class="meta flag">${small}</span><h1>${esc(big)}</h1>${intro?para(intro):''}</div>`;
function pager(key,n,coll,label) {
  const title = i => num(coll,i).title || num(coll,i).head;
  return `<nav class="pager" aria-label="Przejdź do kolejnego tekstu">
  <a href="#${key}${n>1?'/'+(n-1):''}"><small>← ${n>1?'Wstecz':'Wszystkie'}</small>${n>1?esc(title(n-1)):label}</a>
  <a href="#${key}${n<coll.length?'/'+(n+1):''}"><small>${n<coll.length?'Dalej':'Wszystkie'} →</small>${n<coll.length?esc(title(n+1)):label}</a></nav>`;
}
const part = (key,n,count,name) => `<a class="back" href="#${key}">← ${name}</a><span class="meta">${pad(n)} / ${pad(count)}</span>`;
const eras = [
 ['1953','Koło na Ostrowiu',1],['1965','Motława',2],['1969','Powstaje MRKS',3],
 ['1984','Hala na Zaspie',5],['2001','Ekstraklasa',8],['2019','Puchar Polski',11],['2026','Derby MRKS',14]
];
const download = `<a class="dl" href="zbiory/Kronika.pdf" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Pobierz kronikę w PDF</a>`;
function home(){
 return `<section class="hero"><div class="heroInner">
   <div class="heroText">
    <div class="meta flag">Kronika sekcji <b>/</b> 1953–2026</div>
    <h1>Od Motławy<br><em>do MRKS</em></h1>
    <p>W sezonie 1965/66 juniorzy Motławy przegrali ze Startem Elbląg 1:5. W 2019 roku tenisistki MRKS zdobyły Puchar Polski. W kronice znajdziesz wyniki, nazwiska i źródła z lat 1953–2026.</p>
    <div class="cta"><a class="btn" href="#kronika/1">Czytaj kronikę ${arrow}</a>${local?download:'<a class="dl" href="#kronika">Spis rozdziałów</a>'}</div>
   </div>
   <img class="poster" src="assets/plakat.svg" alt="Rakietka nad stołem na tle żurawi gdańskiej stoczni" width="810" height="620" fetchpriority="high">
 </div></section>
 <nav class="timeline" aria-label="Oś czasu"><div class="wrap">
   ${eras.map(([y,t,i])=>`<a href="#kronika/${i}"><strong>${y}</strong><i></i><span>${t}</span></a>`).join('')}
 </div></nav>
 <section class="wrap picks"><div class="shelf"><h2>Z archiwum</h2><a href="#prasa">Wszystkie wycinki ${arrow}</a></div>
 <div class="cards">
  ${feature('poczatki','Początki sekcji','Co wiadomo o pierwszej drużynie Motławy?','1965/66','akwen.png','Wycinek z zapowiedzią walnego zebrania Victorii')}
  ${feature('ludzie/3','Ludzie sekcji','Natalia Partyka przy stole w Grudziądzu','1999','nat99.png',D.photos[2].alt)}
  ${feature('kronika/11','Finał Pucharu Polski','Przy stanie 3:3 do stołu podeszła Maja Miklaszewska','4:3','puch.jpg',D.photos[4].alt)}
 </div></section>
 <aside class="call"><div class="wrap"><div><div class="meta">Kwerenda prasowa &nbsp; / &nbsp; 1953–1965</div><h2>137 numerów gazet i biuletynów</h2></div><a class="btn" href="#roczniki">Zobacz wykaz numerów ${arrow}</a></div></aside>`;
}
function feature(path,cat,title,date,pic,alt){
 return `<a href="#${path}" class="feature">${tile(pic,alt,date)}<span class="meta">${cat}</span><h3>${title} ${arrow}</h3></a>`;
}
function tile(pic,alt,date){
 return shown(pic) ? `<div class="tile"><img loading="lazy" src="${esc(file(pic))}" alt="${esc(alt)}"></div>`:
  `<div class="tile print" aria-hidden="true"><span>${date}</span></div>`;
}
function chapters(){
 return `<section class="wrap content">${section('15 rozdziałów','Kronika',D.intro)}
 <div class="list">${D.chapters.map(({date,title},i)=>`<a href="#kronika/${i+1}"><b>${pad(i+1)}</b><span>${date}</span><h2>${esc(title)}</h2>${arrow}</a>`).join('')}</div>
 <div class="cta"><a class="btn" href="#poczatki">Kiedy powstała sekcja? ${arrow}</a>${local?download:''}</div></section>`;
}
function table(data,cap,refs){
 return `<div class="table" tabindex="0"><table><caption>${cite(cap+refs)}</caption><thead><tr>${data[0].map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${data.slice(1).map(row=>'<tr>'+row.map(t=>`<td>${esc(t)}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
function chapter(n){
 const c=num(D.chapters,n);
 const related=D.photos.map((ph,i)=>ph.chapter===n+2?`<a class="related" href="#ludzie/${i+1}"><span class="meta">Ludzie</span>${esc(ph.head)} ${arrow}</a>`:'').join('');
 const paths={1:['poczatki','Kiedy powstała sekcja?'],2:['prasa/5','Koszalin, potem Gdańsk'],3:['prasa/6','Weisbrodt w wynikach']};
 return `<article class="reader"><div class="crumb">${part('kronika',n,D.chapters.length,'Kronika')}</div>
 ${section(c.date,c.title)}
 <div class="prose initial">${c.body.map(para).join('')}</div>
 ${n===9?table(D.rank,'Młodzieżowa klasyfikacja klubów PZTS w Polsce','[22]'):''}
 ${n===11?scoreboard()+table(D.final,'Finał Pucharu Polski kobiet • maj 2019','[31]'):''}
 ${n===14?table(D.league,'MRKS Gdańsk • I liga kobiet, grupa północna','[29,40,41]'):''}
 ${paths[n]?`<a class="related" href="#${paths[n][0]}"><span class="meta">Archiwum</span>${paths[n][1]} ${arrow}</a>`:''}
 ${related}${pager('kronika',n,D.chapters,'Rozdziały')}</article>`;
}
function origins(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Początki • stan badań','Kiedy powstała sekcja?',D.originLead)}
 <div class="prose">${D.origins.map(([k,v])=>`<h2>${esc(k)}</h2>${para(v)}`).join('')}
 <h2>Czego szukamy w archiwum?</h2>${D.notes.map(para).join('')}</div>
 <a class="related" href="#prasa/1">Dwa koła o nazwie Kolejarz ${arrow}</a>
 <a class="related" href="#roczniki">Wykaz przejrzanych numerów ${arrow}</a></article>`;
}
function imageButton(pic,alt,credit){
 if(!shown(pic)) return '';
 return `<button class="plate" type="button" data-credit="${esc(credit)}" aria-label="Powiększ. ${esc(alt)}"><img src="${esc(file(pic))}" alt="${esc(alt)}" loading="lazy"><span aria-hidden="true">⤢</span></button>`;
}
const names=['Adam Giersz i Leszek Kucharski','Tadeusz Klimkowski','Natalia Partyka','Karol Skolimowski i Bronisław Zygmanowski','Zdobywczynie Pucharu Polski','Ryszard Weisbrodt'];
const initials=['AG / LK','TK','NP','KS / BZ','4:3','RW'];
function people(){
 return `<section class="wrap content">${section('Album • 06 opowieści','Ludzie sekcji','Adam Giersz z Klubowym Pucharem Europy, Natalia Partyka w Grudziądzu, drużyna MRKS po finale z 2019 roku. Do każdego z sześciu zdjęć podajemy opis i źródło.')}
 <div class="cards album">${D.photos.map((ph,i)=>feature('ludzie/'+(i+1),ph.stamp,names[i],initials[i],ph.pic,ph.alt)).join('')}</div>
 <a class="btn" href="#kronika/15">Od zawodnika do trenera ${arrow}</a></section>`;
}
function person(n){
 const p=num(D.photos,n);
 return `<article class="reader"><div class="crumb">${part('ludzie',n,D.photos.length,'Ludzie sekcji')}</div>
 ${section(p.stamp,names[n-1])}
 <figure class="photo">${imageButton(p.pic,p.alt,p.credit)}
 <figcaption>${local?'':'<div class="meta">Na fotografii</div>'}${esc(p.caption)} <span class="by">${esc(p.credit)}</span></figcaption></figure>
 <div class="prose">${para(p.story)}</div>
 <div class="refs"><span class="meta">Źródła fotografii</span>${p.refs.map(([l,u])=>link(u,l)).join('')}</div>
 <a class="related" href="#kronika/${p.chapter-2}"><span class="meta">Kronika</span>${D.chapters[p.chapter-3].title} ${arrow}</a>
 ${pager('ludzie',n,D.photos,'Portrety')}</article>`;
}
function press(){
 return `<section class="wrap content">${section('24 wycinki • 1955–1969','Wycinki prasowe','Który Kolejarz grał w klasie B? Gdzie Motława wygrała z Budowlanymi? Sprawdziliśmy to w terminarzach, tabelach i krótkich relacjach z meczów.')}
 <div class="list cutlist">${D.papers.map((x,i)=>`<a href="#prasa/${i+1}"><b>${pad(i+1)}</b><span>${esc(x.date)}</span><div><h2>${esc(x.title)}</h2><p>${esc(clean(x.lead))}</p></div>${arrow}</a>`).join('')}</div>
 <p class="note">${esc(D.pressNote)}</p><a class="btn" href="#roczniki">Wykaz 137 numerów ${arrow}</a></section>`;
}
function paper(n){
 const p=num(D.papers,n);
 return `<article class="reader"><div class="crumb">${part('prasa',n,D.papers.length,'Wycinki')}</div>${section(p.date,p.title,p.lead)}
 <div class="prose press">${p.parts.map(([title,text,images])=>`<h2>${esc(title)}</h2>${para(text)}${images.map(([pic,alt,i])=>`<figure>${imageButton(pic,alt,D.pressCap[i])}<figcaption>${esc(alt)}${link(D.sources[i][1],D.pressCap[i])}</figcaption></figure>`).join('')}`).join('')}
 ${p.foot?`<h2>${esc(p.foot[0])}</h2>${para(p.foot[1])}`:''}</div>
 <a class="related" href="#roczniki">Sprawdź roczniki 1953–1965 ${arrow}</a>${pager('prasa',n,D.papers,'Wycinki')}</article>`;
}
function sources(n){
 return `<section class="wrap content sources">${section('Bibliografia • 76 pozycji','Źródła','Artykuły, kroniki, protokoły i inwentarze archiwalne. Numeracja odpowiada przypisom w portalu. Linki do materiałów zewnętrznych otwierają się w nowej karcie.')}
 <a class="related" href="#roczniki">Prasa z lat 1953–1965 • wykaz 137 numerów ${arrow}</a>
 <div class="sourceList">${D.sources.slice(1).map(([label,url],i)=>`<div tabindex="-1" id="s${i+1}" class="${i+1===n?'selected':''}"><b>${pad(i+1)}</b><div>${link(url,label)}${i===38?link(D.extra39[1],D.extra39[0]):''}</div></div>`).join('')}</div></section>`;
}
function issues(){
 const sets=[['db','„Dziennik Bałtycki”',106],['wk','„Biuletyn Urzędowy” WKKF w Gdańsku',31]];
 return `<section class="wrap content sources"><a class="back" href="#zrodla">← Źródła</a>
 ${section('Kwerenda prasowa • 1953–1965','Sprawdzone numery','To wybór z roczników. Przeszukano tekst rozpoznany ze skanów, a kluczowe wzmianki sprawdzono na obrazie stron. Błędy odczytu mogły utrudnić znalezienie nazwisk. Każdy numer otwiera skan w bibliotece cyfrowej.')}
 ${sets.map(([id,title,count])=>{
 const files=D.issues.filter(row=>row[0]===id);
 return `<div class="issues"><h2>${title} <small>(${count})</small></h2>${[...new Set(files.map(r=>r[1]))].map(y=>
 `<div><b>${y}</b><div>${files.filter(r=>r[1]===y).map(([k,year,no,u])=>link(u,no+(u.includes('27475-')?'¹':u.includes('27481-')?'²':''))).join('')}</div></div>`).join('')}</div>`;
 }).join('')}
 <p class="note">¹ Skan nr 271 z 1965 roku zaczyna się stroną z nr 270. Od drugiej strony zawiera wydanie z 14–15 listopada.<br>² Na pierwszej stronie wydania z 21–22 listopada 1965 widnieje 272. Na s. 2 wydrukowano 277 (6652).</p></section>`;
}
const routes = {
 start:[home],kronika:[chapters,chapter,D.chapters.length],ludzie:[people,person,D.photos.length],
 prasa:[press,paper,D.papers.length],zrodla:[sources,sources,D.sources.length-1],
 roczniki:[issues],poczatki:[origins]
};
const menu=$('.menu'), nav=$('#nav');
function closeNav(){
 menu.setAttribute('aria-expanded','false');
 nav.classList.remove('open');
}
function route(){
 closeNav();
 document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 const [key,id]=location.hash.slice(1).split('/');
 if((key==='tresc'||key==='gora') && main.querySelector('h1'))return;
 const k=Object.hasOwn(routes,key)?key:'start';
 const [page,detail,max]=routes[k];
 const n=(detail&&Number.isInteger(+id)&&+id>0&&+id<=max)?+id:0;
 main.innerHTML=n?detail(n):page();
 document.title=(k==='start'?'Od Motławy do MRKS • Tenis stołowy w Gdańsku':main.querySelector('h1').textContent+' • MRKS Gdańsk');
 nav.querySelectorAll('a').forEach(a=>{
  const active=({poczatki:'kronika',roczniki:'zrodla'})[k]||k;
  if(a.hash==='#'+active) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 window.scrollTo(0,history.state?.y||0);
 const ref=k==='zrodla'&&n?$('#s'+n):null;
 if(ref) {ref.focus({preventScroll:true});ref.scrollIntoView({block:'center'});}
 else main.focus({preventScroll:true});
}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
// Własne przywracanie pozycji, bo treść powstaje dopiero po zmianie adresu.
history.scrollRestoration='manual';
const keepPlace=()=>history.replaceState({y:window.scrollY},'');
window.addEventListener('scrollend',keepPlace);
window.addEventListener('hashchange',route);
window.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!e.target.closest('header'))closeNav();
 if(!a||!a.getAttribute('href')?.startsWith('#'))return;
 closeNav();$('#search').close();
 if(a.hash==='#gora'||a.hash==='#tresc'){
  e.preventDefault();const el=a.hash==='#gora'?$('.brand'):main;
  el.focus({preventScroll:true});window.scrollTo(0,a.hash==='#gora'?0:main.offsetTop);
 }else if(a.hash===location.hash){history.replaceState(null,'');route();}else keepPlace();
});
const viewer=$('#viewer'), zoom=$('.zoom'), img=zoom.querySelector('img');
main.addEventListener('click',e=>{
 const plate=e.target.closest('.plate');if(!plate)return;
 const orig=plate.querySelector('img');
 img.src=orig.src;img.alt=orig.alt;
 $('#credit').textContent=plate.dataset.credit;
 viewer.querySelector('p').textContent=orig.alt;
 zoom.classList.remove('big');viewer.showModal();
 zoom.scrollTop=zoom.scrollLeft=0;
});
zoom.querySelector('button').onclick=()=>zoom.classList.toggle('big');
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();});
});
const dialog=$('#search'), q=$('#query'), matches=$('#matches');
const norm=s=>s.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
const index=[];
function entry(path,tag,title,items){
 const lines=items.map(clean);
 index.push({path,tag,title,lines,text:norm([tag,title,...lines].join(' '))});
}
entry('poczatki','Początki','Kiedy powstała sekcja?',[D.originLead,...D.origins.flat(),...D.notes]);
D.chapters.forEach((c,i)=>entry('kronika/'+(i+1),'Kronika • '+c.date,c.title,[...c.body,...(i===10?D.final.map(r=>r.join(' ')):[])]));
D.photos.forEach((p,i)=>entry('ludzie/'+(i+1),'Ludzie • '+p.stamp,names[i],[p.story,p.caption,p.credit,p.head]));
D.papers.forEach((p,i)=>entry('prasa/'+(i+1),'Prasa • '+p.date,p.title,[p.lead,...p.parts.flatMap(([t,b,pics])=>[t,b,...pics.flatMap(([,a,n])=>[a,D.pressCap[n]])]),...(p.foot||[])]));
entry('roczniki','Biblioteka','137 numerów gazet i biuletynów',D.issues.map(([k,y,n])=>(k==='db'?'Dziennik Bałtycki':'Biuletyn Urzędowy WKKF')+' '+y+' nr '+n));
D.sources.slice(1).forEach(([title],i)=>entry('zrodla/'+(i+1),'Źródło '+(i+1),title,i===38?[D.extra39[0]]:[]));
function find(){
 let words=norm(q.value.trim()).split(/\s+/).filter(Boolean);
 const hits=()=>index.filter(r=>words.every(w=>r.text.includes(w)));
 let found=words.length?hits():[];
 // Bez trafień szukamy jeszcze raz po temacie słowa, np. Zaspa → Zaspie.
 if(words.length&&!found.length){words=words.map(w=>w.length>4?w.replace(/[aeiouy]+$/,''):w);found=hits();}
 const result=words.length?found:[index[0],index[11],index[18],index[26]];
 $('#status').textContent=words.length?'Liczba wyników • '+result.length:'Polecamy na początek';
 matches.innerHTML=result.map(r=>{
  const line=r.lines.find(l=>words.length&&words.every(w=>norm(l).includes(w)))||r.lines.find(l=>words.length&&words.some(w=>norm(l).includes(w)));
  let snip='';
  if(line&&line.length>8){
   const start=Math.max(0,Math.min(...words.map(w=>norm(line).indexOf(w)).filter(v=>v>=0))-38);
   snip='<p>'+(start?'…':'')+esc(line.slice(start,start+138))+(line.length>start+138?'…':'')+'</p>';
  }
  return `<a href="#${r.path}"><span class="meta">${esc(r.tag)}</span><strong>${esc(r.title)}</strong>${snip}</a>`;
 }).join('') || '<p>Spróbuj samego nazwiska, nazwy klubu lub roku. Możesz pominąć polskie znaki.</p>';
 dialog.scrollTop=0;
}
function search(){closeNav();q.value='';find();dialog.showModal();q.focus();}
$('.find').onclick=search;
q.addEventListener('input',find);
q.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}if(e.key==='Enter'){e.preventDefault();matches.querySelector('a')?.click();}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){closeNav();menu.focus();}
 if(e.key==='/'&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!document.querySelector('dialog[open]')){e.preventDefault();search();}
});
route();

function game(i){
 const [home,away,sets,score]=D.final[i];
 return `<span class="meta">${i===7?'Wynik końcowy':'Po grze nr '+i}</span>
 <div class="score"><strong>MRKS<br>Gdańsk</strong><b>${score}</b><strong>KU AZS UE<br>Wrocław</strong></div>
 <div class="rally">${home}<b>${sets}</b>${away}</div>`;
}
function scoreboard(){
 return `<section class="board" aria-label="Finał Pucharu Polski kobiet w 2019 roku">
 <h2>Finał gra po grze</h2><div class="step" aria-live="polite" aria-atomic="true">${game(7)}</div>
 <div class="steps" role="group" aria-label="Wybierz grę">
 ${D.final.slice(1).map((_,i)=>`<button type="button" data-game="${i+1}" aria-label="Gra ${i+1}" aria-pressed="${i===6}">${i+1}</button>`).join('')}</div></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-game]');if(!b)return;
 main.querySelectorAll('[data-game]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 main.querySelector('.step').innerHTML=game(+b.dataset.game);
});
