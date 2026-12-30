'use strict';
const D = window.MRKS;
const local = window.LOCAL_MEDIA;
const open = new Set(window.PUBLIC_PRESS || []);
const shown = pic => local || open.has(pic);
const file = pic => (local ? 'zbiory/' : 'wycinki/') + pic;
// W zdjecia/ leżą pliki na wolnych licencjach i klubowe dopuszczone do publikacji (club). Reszta jest tylko w podglądzie.
const published = v => v.license||v.club;
const views = D.gallery.map((v,i)=>({...v,n:i+1,src:(published(v)?'zdjecia/':'zbiory/')+v.file})).filter(v=>published(v)||local);
const view = n => views.find(v=>v.n===n);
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
const plate = (src,alt,credit) => `<button class="plate" type="button" data-credit="${esc(credit)}" aria-label="Powiększ. ${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"><span aria-hidden="true">⤢</span></button>`;
const credit = v => v.license?`Fot. ${esc(v.author)}, <a href="${esc(v.license[1])}" target="_blank" rel="noopener noreferrer">${esc(v.license[0])}</a>${v.edit?', '+v.edit:''}. <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Oryginał w Wikimedia Commons</a>`:`${esc(v.author)} <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Relacja klubu</a>`;
const figure = v => `<figure class="view${v.top?' top':''}">${plate(v.src,v.alt,v.author)}<figcaption>${cite(v.caption)}<span class="by">${credit(v)}</span></figcaption></figure>`;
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
  ${feature('kronika/7','Ludzie sekcji','Natalia Partyka zaczęła trenować jako siedmiolatka','1999','nat99.png',D.photos[2].alt,D.photos[2].free)}
  ${feature('kronika/11','Finał Pucharu Polski','Przy stanie 3:3 do stołu podeszła Maja Miklaszewska','4:3','puch.jpg',D.photos[4].alt)}
 </div></section>
 <section class="wrap places"><div class="shelf"><h2>Miejsca i ludzie</h2><a href="#zdjecia">Wszystkie zdjęcia ${arrow}</a></div>
 <div class="cards">${[1,3,5].map(n=>viewCard(view(n))).join('')}</div></section>
 <section class="wrap lists"><div class="shelf"><h2>Sprawdź wynik lub nazwisko</h2></div>
 <div class="list">
  ${[['medale',D.medals.length,'1979–2026','Medale i tytuły'],['kalendarium',D.calendar.length,'1953–2026','Kalendarium'],['osoby',D.people.length,'od A do Z','Indeks osób'],['pytania',D.questions.length,'Pomóż w kwerendzie','Czego jeszcze nie wiemy']]
   .map(([k,n,t,h])=>`<a href="#${k}"><b>${n}</b><span>${t}</span><h2>${h}</h2>${arrow}</a>`).join('')}
 </div></section>
 <aside class="call"><div class="wrap"><div><div class="meta">Kwerenda prasowa &nbsp; / &nbsp; 1953–1965</div><h2>137 numerów gazet i biuletynów</h2></div><a class="btn" href="#roczniki">Zobacz wykaz numerów ${arrow}</a></div></aside>`;
}
const key=path=>path.split('/')[0];
const viewCard=v=>`<a href="#zdjecia/${v.n}" class="feature"><div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div><span class="meta">${esc(v.stamp)}</span><h3>${esc(v.title)} ${arrow}</h3></a>`;
function feature(path,cat,title,date,pic,alt,free){
 const v=!shown(pic)&&free&&view(free);
 return `<a href="#${path}" class="feature">${v?`<div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div>`:tile(pic,alt,date)}<span class="meta">${v&&key(path)==='ludzie'?'Fotografia / '+v.stamp:cat}</span><h3>${title} ${arrow}</h3></a>`;
}
function tile(pic,alt,date){
 return shown(pic) ? `<div class="tile"><img loading="lazy" src="${esc(file(pic))}" alt="${esc(alt)}"></div>`:
  `<div class="tile print" aria-hidden="true"><span>${date}</span></div>`;
}
function chapters(){
 return `<section class="wrap content">${section('15 rozdziałów','Kronika',D.intro)}
 <div class="list">${D.chapters.map(({date,title},i)=>`<a href="#kronika/${i+1}"><b>${pad(i+1)}</b><span>${date}</span><h2>${esc(title)}</h2>${arrow}</a>`).join('')}</div>
 <div class="cta"><a class="btn" href="#kalendarium">Zobacz kalendarium ${arrow}</a><a class="dl" href="#poczatki">Kiedy powstała sekcja?</a>${local?download:''}</div></section>`;
}
function table(data,cap,refs){
 return `<div class="table" tabindex="0"><table><caption>${cite(cap+refs)}</caption><thead><tr>${data[0].map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${data.slice(1).map(row=>'<tr>'+row.map(t=>`<td>${esc(t)}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
function chapter(n){
 const c=num(D.chapters,n);
 const related=D.photos.map((ph,i)=>ph.chapter===n+2?`<a class="related" href="#ludzie/${i+1}"><span class="meta">Ludzie</span>${esc(ph.head)} ${arrow}</a>`:'').join('');
 const paths={1:['poczatki','Kiedy powstała sekcja?'],2:['prasa/5','Koszalin, potem Gdańsk'],3:['prasa/6','Weisbrodt w wynikach'],6:['pytania','Czego jeszcze nie wiemy'],9:['medale','Medale i tytuły'],12:['medale','Medale i tytuły'],13:['medale','Medale i tytuły']};
 return `<article class="reader"><div class="crumb">${part('kronika',n,D.chapters.length,'Kronika')}</div>
 ${section(c.date,c.title)}
 <div class="prose initial">${c.body.map((t,i)=>para(t)+views.filter(v=>v.at[0]===n&&v.at[1]===i+1).map(figure).join('')).join('')}</div>
 ${clubLinks(n)}
 ${n===9?table(D.rank,'Młodzieżowa klasyfikacja klubów PZTS w Polsce','[22]'):''}
 ${n===11?scoreboard()+table(D.final,'Finał Pucharu Polski kobiet • maj 2019','[31]'):''}
 ${n===14?table(D.league,'MRKS Gdańsk • I liga kobiet, grupa północna','[29,40,41]'):''}
 ${paths[n]?`<a class="related" href="#${paths[n][0]}"><span class="meta">Zobacz też</span>${paths[n][1]} ${arrow}</a>`:''}
 ${related}${pager('kronika',n,D.chapters,'Rozdziały')}</article>`;
}
// W wydaniu publicznym zamiast klubowych fotografii podajemy odnośnik do relacji.
const clubLinks=n=>local?'':[...new Set(D.gallery.filter(v=>!published(v)&&v.at[0]===n).map(v=>v.page))].map(u=>`<p class="club">${link(u,'Obejrzyj zdjęcia w relacji klubu','more')}</p>`).join('');
function origins(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Początki • stan badań','Kiedy powstała sekcja?',D.originLead)}
 <div class="prose">${D.origins.map(([k,v])=>`<h2>${esc(k)}</h2>${para(v)}`).join('')}
 <h2>Czego szukamy w archiwum?</h2>${D.notes.map(para).join('')}</div>
 <a class="related" href="#pytania">Czego jeszcze nie wiemy ${arrow}</a>
 <a class="related" href="#prasa/1">Dwa koła o nazwie Kolejarz ${arrow}</a>
 <a class="related" href="#roczniki">Wykaz przejrzanych numerów ${arrow}</a></article>`;
}
function imageButton(pic,alt,credit){
 if(!shown(pic)) return '';
 return plate(file(pic),alt,credit);
}
const names=['Adam Giersz i Leszek Kucharski','Tadeusz Klimkowski','Natalia Partyka','Karol Skolimowski i Bronisław Zygmanowski','Zdobywczynie Pucharu Polski','Ryszard Weisbrodt'];
const initials=['AG / LK','TK','NP','KS / BZ','4:3','RW'];
function people(){
 return `<section class="wrap content">${section('Album • 06 opowieści','Ludzie sekcji','Adam Giersz z Klubowym Pucharem Europy, Natalia Partyka w Grudziądzu, drużyna MRKS po finale z 2019 roku. Do każdej z sześciu opowieści podajemy źródło.')}
 <div class="cards album">${D.photos.map((ph,i)=>feature('ludzie/'+(i+1),ph.stamp,names[i],initials[i],ph.pic,ph.alt,ph.free)).join('')}</div>
 <div class="cta"><a class="btn" href="#osoby">Otwórz indeks osób ${arrow}</a><a class="dl" href="#zdjecia">Zobacz album</a><a class="dl" href="#kronika/15">Od zawodnika do trenera</a></div></section>`;
}
function person(n){
 const p=num(D.photos,n);
 return `<article class="reader"><div class="crumb">${part('ludzie',n,D.photos.length,'Ludzie sekcji')}</div>
 ${section(p.stamp,names[n-1])}
 <figure class="photo">${imageButton(p.pic,p.alt,p.credit)}
 <figcaption>${local?'':'<div class="meta">Na fotografii</div>'}${esc(p.caption)} <span class="by">${esc(p.credit)}</span></figcaption></figure>
 <div class="prose">${para(p.story)}${p.free?figure(view(p.free)):''}</div>
 <div class="refs"><span class="meta">Źródła fotografii</span>${p.refs.map(([l,u])=>link(u,l)).join('')}</div>
 <a class="related" href="#kronika/${p.chapter-2}"><span class="meta">Kronika</span>${D.chapters[p.chapter-3].title} ${arrow}</a>
 ${pager('ludzie',n,D.photos,'Portrety')}</article>`;
}
function gallery(n){
 const club=[...new Map(D.gallery.filter(v=>!v.license).map(v=>[v.page,v])).values()];
 return `<section class="wrap content">${section('Album • '+views.length+' zdjęć','Miejsca i ludzie','Wyspa Ostrów, budynek z klubem „Akwen”, Zaspa, Leszek Kucharski, Natalia Partyka i Rafał Formela. Przy każdym zdjęciu podajemy źródło i autora, jeśli jest znany.')}
 <div class="views">${views.map(v=>`<article id="f${v.n}" tabindex="-1" class="${v.n===n?'selected':''}"><span class="meta">${esc(v.stamp)}</span><h2>${esc(v.title)}</h2>${figure(v)}<a class="more" href="#kronika/${v.at[0]}">Przeczytaj rozdział ${v.at[0]} ${arrow}</a></article>`).join('')}</div>
 <h2 class="gap">Zdjęcia na stronie klubu</h2><p class="note">Więcej fotografii z 2026 roku znajdziesz w relacjach MRKS.</p>
 <div class="refs">${club.map(v=>link(v.page,D.sources.find(s=>s&&s[1]===v.page)[0])).join('')}</div>
 <p class="note">Wszystkie zdjęcia z Wikimedia Commons zmniejszyliśmy. Przy dwóch zaznaczyliśmy, że są przycięte.</p>
 <div class="cta"><a class="btn" href="#ludzie">Zobacz ludzi sekcji ${arrow}</a><a class="dl" href="#pytania">Masz własne zdjęcia?</a></div></section>`;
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
 return `<section class="wrap content sources">${section('Bibliografia • '+(D.sources.length-1)+' pozycji','Źródła','Artykuły, kroniki, protokoły i inwentarze archiwalne. Numeracja odpowiada przypisom w portalu. Linki do materiałów zewnętrznych otwierają się w nowej karcie.')}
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
const fullName=n=>n.split(' ').slice(1).concat(n.split(' ')[0]).join(' ');
const holder=new Map(D.people.map(([n],i)=>[fullName(n),i+1]));
const medalsOf=n=>D.medals.filter(m=>m[5].some(p=>holder.get(p)===n));
const places=['','złoto','srebro','brąz'];
const place=([,event,,,p])=>event.includes('Puchar')?(p===1?'puchar':p+'. miejsce'):places[p];
function medalList(rows,own=0){
 const years=[...new Set(rows.map(r=>r[0]))].sort().reverse();
 return years.map(y=>{
  const inYear=rows.filter(r=>r[0]===y);
  return `<section class="year"><h2>${y}</h2><div>${[...new Set(inYear.map(r=>r[1]))].map(ev=>{
   const set=inYear.filter(r=>r[1]===ev);
   return `<h3>${esc(ev[0].toUpperCase()+ev.slice(1))}${cite('['+set[0][7]+']')}</h3><ul>${set.map(r=>`<li><b class="medal m${r[4]}">${place(r)}</b><span><i>${r[3]}</i>${(own&&r[5].length===1?[]:r[5]).map(p=>{
    const i=holder.get(p);return i&&i!==own?`<a href="#medale/${i}">${esc(p)}</a>`:esc(p);}).join(', ')}${r[6]?`<small>${esc(r[6])}</small>`:''}</span></li>`).join('')}</ul>`;
  }).join('')}</div></section>`;}).join('');
}
const levels=[['','Wszystkie'],['m','Międzynarodowe'],['s','Seniorskie'],['j','Młodzieżowe']];
function medals(n){
 const rows=n?medalsOf(n):[];
 if(rows.length){
  const name=fullName(D.people[n-1][0]);
  return `<section class="wrap content sources"><a class="back" href="#medale">← Wszystkie medale</a>
  ${section('Miejsca na podium • '+rows.length,name,'Zestawienie obejmuje lata gry w MRKS.')}
  <div class="medals">${medalList(rows,n)}</div>
  <div class="mentions"><span class="meta">Występuje też w tekstach</span>${mentions(D.people[n-1][1])||'brak'}</div></section>`;
 }
 return `<section class="wrap content sources">${section('1979–2026','Medale i tytuły',D.medalLead)}
 <div class="filters" role="group" aria-label="Rodzaj zawodów">${levels.map(([k,t])=>`<button type="button" data-level="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">Miejsca na podium • ${D.medals.length}</p>
 <div class="medals">${medalList(D.medals)}</div>
 <h2 class="gap">Czego brakuje w zestawieniu?</h2>${D.medalNotes.map(t=>`<p class="note">${cite(t)}</p>`).join('')}</section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-level]');if(!b)return;
 main.querySelectorAll('[data-level]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const rows=D.medals.filter(m=>!b.dataset.level||m[2]===b.dataset.level);
 main.querySelector('.medals').innerHTML=medalList(rows);
 $('#count').textContent='Miejsca na podium • '+rows.length;
});
const kinds={kronika:'Rozdział',ludzie:'Portret',zdjecia:'Fotografia',prasa:'Wycinki',poczatki:'Początki'};
const titleOf=path=>{const [k,n]=path.split('/');return k==='kronika'?D.chapters[n-1].title:k==='ludzie'?names[n-1]:k==='zdjecia'?D.gallery[n-1].title:k==='prasa'?D.papers[n-1].title:'Kiedy powstała sekcja?';};
const mentions=paths=>paths.map(p=>{const [k,n]=p.split('/');return `<a href="#${p}" title="${esc(titleOf(p))}">${kinds[k]}${n?' '+n:''}</a>`;}).join('');
function calendar(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>${section('1953–2026','Kalendarium')}
 <ol class="calendar">${D.calendar.map(([when,what,path])=>`<li><b>${when}</b><p>${cite(what)}</p><a href="#${path}" title="${esc(titleOf(path))}">${kinds[path.split('/')[0]]} ${path.split('/')[1]} ${arrow}</a></li>`).join('')}</ol></section>`;
}
function persons(){
 const list=D.people.map(([n,paths],i)=>({n,paths,m:medalsOf(i+1).length,i:i+1})).sort((a,b)=>a.n.localeCompare(b.n,'pl'));
 const letters=[...new Set(list.map(p=>p.n[0]))];
 return `<section class="wrap content sources"><a class="back" href="#ludzie">← Ludzie sekcji</a>
 ${section('Od A do Z','Indeks osób','Zawodnicy, trenerzy, działacze i rywale wymienieni w kronice, przy zdjęciach i w opisach wycinków. Inicjały pozostawiliśmy tam, gdzie gazeta nie podała pełnego imienia.')}
 <div class="people">${letters.map(l=>`<section class="year"><h2>${l}</h2><ul>${list.filter(p=>p.n[0]===l).map(p=>
  `<li><strong>${esc(p.n)}</strong><span class="mentions">${mentions(p.paths)}${p.m?`<a class="won" href="#medale/${p.i}">Medale • ${p.m}</a>`:''}</span></li>`).join('')}</ul></section>`).join('')}</div></section>`;
}
function questions(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Kwerenda trwa','Czego jeszcze nie wiemy','Na te pytania nie odpowiedziały dotąd ani gazety, ani archiwum klubu. Może pomóc rodzinny album, legitymacja albo czyjaś pamięć.')}
 <div class="prose">${D.questions.map(([q,a,path])=>`<h2>${esc(q)}</h2>${para(a)}<p><a class="more" href="#${path}">${path==='medale'?'Zobacz zestawienie medali':path==='poczatki'?'Sprawdź, co już ustalono':'Przeczytaj rozdział '+path.split('/')[1]} ${arrow}</a></p>`).join('')}
 <h2>Masz zdjęcie lub dokument?</h2><p>Zgłoś się do klubu. Przy fotografii zapisz nazwiska, przybliżoną datę i autora. Dodaj, czy zgadzasz się na publikację. Oryginał zachowaj. Na początek wystarczy skan albo zdjęcie zrobione telefonem.</p></div>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div></article>`;
}
const routes = {
 medale:[medals,medals,D.people.length],kalendarium:[calendar],osoby:[persons],pytania:[questions],
 start:[home],kronika:[chapters,chapter,D.chapters.length],ludzie:[people,person,D.photos.length],
 zdjecia:[gallery,gallery,views.length],prasa:[press,paper,D.papers.length],zrodla:[sources,sources,D.sources.length-1],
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
  const active=({poczatki:'kronika',kalendarium:'kronika',pytania:'kronika',osoby:'ludzie',roczniki:'zrodla'})[k]||k;
  if(a.hash==='#'+active) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 window.scrollTo(0,history.state?.y||0);
 const ref=n?k==='zrodla'?$('#s'+n):k==='zdjecia'?$('#f'+n):null:null;
 if(ref) {ref.focus({preventScroll:true});ref.scrollIntoView({block:k==='zdjecia'?'start':'center'});}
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
views.forEach(v=>entry('zdjecia/'+v.n,'Fotografia • '+v.stamp,v.title,[v.caption,v.alt,v.author]));
D.papers.forEach((p,i)=>entry('prasa/'+(i+1),'Prasa • '+p.date,p.title,[p.lead,...p.parts.flatMap(([t,b,pics])=>[t,b,...pics.flatMap(([,a,n])=>[a,D.pressCap[n]])]),...(p.foot||[])]));
D.people.forEach(([n],i)=>{const own=medalsOf(i+1);if(own.length)entry('medale/'+(i+1),'Medale • '+own.length,fullName(n),own.map(m=>`${m[0]}, ${m[1]}, ${m[3]}, ${place(m)}`));});
entry('kalendarium','Kronika','Kalendarium',D.calendar.map(([a,b])=>a+' '+b));
entry('pytania','Kwerenda','Czego jeszcze nie wiemy',D.questions.flatMap(([a,b])=>[a,b]));
entry('osoby','Ludzie','Indeks osób',['Nazwiska od A do Z']);
entry('roczniki','Biblioteka','137 numerów gazet i biuletynów',D.issues.map(([k,y,n])=>(k==='db'?'Dziennik Bałtycki':'Biuletyn Urzędowy WKKF')+' '+y+' nr '+n));
D.sources.slice(1).forEach(([title],i)=>entry('zrodla/'+(i+1),'Źródło '+(i+1),title,i===38?[D.extra39[0]]:[]));
function find(){
 let words=norm(q.value.trim()).split(/\s+/).filter(Boolean);
 const hits=()=>index.filter(r=>words.every(w=>r.text.includes(w)));
 let found=words.length?hits():[];
 // Bez trafień szukamy jeszcze raz po temacie słowa, np. Zaspa → Zaspie.
 if(words.length&&!found.length){words=words.map(w=>w.length>4?w.replace(/[aeiouy]+$/,''):w);found=hits();}
 const result=words.length?found:['poczatki','kronika/11','ludzie/3','zdjecia/1','prasa/5'].map(p=>index.find(r=>r.path===p));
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
