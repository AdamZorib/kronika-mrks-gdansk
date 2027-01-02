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
const link = (url, label, cls='') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}&nbsp;<span aria-hidden="true">↗</span></a>`;
const source = n => link(D.sources[n][1], D.sources[n][0]);
// Jednoliterowe wyrazy przechodzą do następnego wiersza razem z kolejnym słowem.
const tidy = s => esc(s).replace(/(\s)((?:[aiouwzAIOUWZ] )+)/g,(_,a,b)=>a+b.replace(/ /g,'\u00a0'))
 .replace(/\b(\d{1,2}) (?=stycz|lut|mar|kwie|maj|czerw|lip|sierp|wrześ|paźdz|listop|grud|[IVX]+\b)/g,'$1\u00a0');
const cite = s => tidy(s).replace(/\[([\d,]+)\]/g, (_,refs) => '<sup>'+refs.split(',').map(n =>
  `<a href="#zrodla/${n}" title="${esc(D.sources[n][0])}" aria-label="Źródło ${n}">${n}</a>`).join(', ')+'</sup>');
const num = (collection, n) => collection[n-1];
const para = s => `<p>${cite(s)}</p>`;
const plate = (src,alt,credit) => `<button class="plate" type="button" data-credit="${esc(credit)}" aria-label="Powiększ. ${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"><span aria-hidden="true">⤢</span></button>`;
const credit = v => v.license?`Fot. ${esc(v.author)}, <a href="${esc(v.license[1])}" target="_blank" rel="noopener noreferrer">${esc(v.license[0])}</a>${v.edit?', '+v.edit:''}. <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Oryginał w Wikimedia Commons</a>`:`${esc(v.author)} <a href="${esc(v.page)}" target="_blank" rel="noopener noreferrer">Relacja klubu</a>`;
const figure = v => `<figure class="view${v.top?' top':''}">${plate(v.src,v.alt,v.author)}<figcaption>${cite(v.caption)}<span class="by">${credit(v)}</span></figcaption></figure>`;
const section = (small, big, intro='') => `<div class="pagehead"><span class="meta flag">${small}</span><h1>${esc(big)}</h1>${intro?para(intro):''}</div>`;
function pager(key,n,coll,label) {
  const title = i => num(coll,i).title || num(coll,i).head;
  return `<nav class="pager" aria-label="Poprzedni i następny tekst">
  <a href="#${key}${n>1?'/'+(n-1):''}"><small>← ${n>1?'Wstecz':'Wszystkie'}</small>${n>1?esc(title(n-1)):label}</a>
  <a href="#${key}${n<coll.length?'/'+(n+1):''}"><small>${n<coll.length?'Dalej':'Wszystkie'} →</small>${n<coll.length?esc(title(n+1)):label}</a></nav>`;
}
const part = (key,n,count,name) => `<a class="back" href="#${key}">← ${name}</a><span class="meta">${pad(n)} / ${pad(count)}</span>`;
const eras = [
 ['1953','Koło na Ostrowiu',1],['1961','Klasa A',1],['1965','Motława',2],['1969','Powstaje MRKS',3],
 ['1984','Hala na Zaspie',5],['2001','Ekstraklasa',8],['2019','Puchar Polski',11],['2026','Derby MRKS',14]
];
const download = `<a class="dl" href="zbiory/Kronika.pdf" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Pobierz kronikę w PDF</a>`;
function home(){
 return `<section class="hero"><div class="heroInner">
   <div class="heroText">
    <div class="meta flag">Kronika <b>/</b> 1953–2026</div>
    <h1>Od Motławy<br><em>do MRKS</em></h1>
    <p>${tidy('W 1961 roku Victoria, poprzedniczka Motławy, zajęła ósme miejsce w klasie A. W 2019 roku tenisistki MRKS zdobyły Puchar Polski. W kronice znajdziesz wyniki, nazwiska i źródła z lat 1953–2026.')}</p>
    <div class="cta"><a class="btn" href="#kronika/1">Czytaj kronikę ${arrow}</a>${local?download:'<a class="dl" href="#skrot">Historia w trzy minuty</a>'}</div>
   </div>
   <img class="poster" src="assets/plakat.svg" alt="Rakietka nad stołem na tle żurawi gdańskiej stoczni" width="810" height="620" fetchpriority="high">
 </div></section>
 <nav class="timeline" aria-label="Oś czasu"><div class="wrap">
   ${eras.map(([y,t,i])=>`<a href="#kronika/${i}"><strong>${y}</strong><i></i><span>${t}</span></a>`).join('')}
 </div></nav>
 <section class="wrap fresh"><div><div class="shelf"><h2>Co nowego</h2><a href="#nowosci">Wszystkie zmiany ${arrow}</a></div>
 <ul>${D.news.slice(0,3).map(([when,title,,path])=>`<li><a href="#${path}"><span class="meta">${esc(when)}</span><b>${tidy(title)}&nbsp;${arrow}</b></a></li>`).join('')}</ul></div>
 ${asked(D.ask)?`<aside><span class="meta">Szukamy odpowiedzi</span><h2>${tidy(asked(D.ask)[0])}</h2>${para(asked(D.ask)[4])}<div class="cta"><a class="btn" href="#pytania/${D.ask}">Zobacz, co już wiemy ${arrow}</a><a class="dl" href="#pytania">Wszystkie pytania</a></div></aside>`:''}</section>
 ${leaf()}
 <section class="wrap picks"><div class="shelf"><h2>Z archiwum</h2><a href="#archiwum">Archiwum prasy ${arrow}</a></div>
 <div class="cards">
  ${feature('poczatki','Początki sekcji','W 1961 roku Victoria była ósma w klasie A','1961','klasaA.png','Wycinek z końcową tabelą klasy A w tenisie stołowym')}
  ${feature('kronika/7','Ludzie sekcji','Natalia Partyka zaczęła trenować jako siedmiolatka','1999','nat99.png',D.photos[2].alt,D.photos[2].free)}
  ${feature('kronika/11','Finał Pucharu Polski','Przy stanie 3:3 do stołu podeszła Maja Miklaszewska','4:3','puch.jpg',D.photos[4].alt)}
 </div></section>
 <section class="wrap places"><div class="shelf"><h2>Miejsca i ludzie</h2><a href="#zdjecia">Wszystkie zdjęcia ${arrow}</a></div>
 <div class="cards">${[1,3,5].map(n=>viewCard(view(n))).join('')}</div></section>
 <section class="wrap lists"><div class="shelf"><h2>Sprawdź wynik lub nazwisko</h2></div>
 <div class="list">
  ${[['medale',D.medals.length,'1973–2026','Medale i tytuły'],['sezony',D.seasons.length,'1960–2026','Sezon po sezonie'],['mecze',D.matches.length,'Wyniki i rywale','Mecz po meczu'],['sklady',new Set(D.lineups.flatMap(r=>r[5].map(p=>p[0]))).size,'Składy i bilanse','Kto grał w lidze'],['kalendarium',D.calendar.length,'1953–2026','Kalendarium'],['osoby',D.people.length,'od A do Z','Indeks osób'],['sale',D.halls.length,'od Ostrowia do Zaspy','Gdzie grała sekcja'],['pytania',D.questions.length,'Pomóż w kwerendzie','Czego jeszcze nie wiemy'],['nowosci',D.news.length,'Zmiany z '+D.news[0][0],'Co nowego w kronice']]
   .map(([k,n,t,h])=>`<a href="#${k}"><b>${n}</b><span>${t}</span><h2>${h}</h2>${arrow}</a>`).join('')}
 </div></section>
 <aside class="call"><div class="wrap"><div><div class="meta">Kwerenda prasowa &nbsp; / &nbsp; 1953–${lastScan}</div><h2>${checked.toLocaleString('pl-PL')} przejrzanych numerów gazet i biuletynów</h2></div><a class="btn" href="#roczniki">Zobacz wykaz numerów ${arrow}</a></div></aside>`;
}
const key=path=>path.split('/')[0];
// Pytanie ma stały adres #pytania/skrót, więc można je komuś wysłać.
const asked=s=>D.questions.find(q=>q[3]===s);
// Wybór z lat 1953–1965 i roczniki przeszukane automatycznie.
const checked=D.issues.length+D.scanned.reduce((s,[,years])=>s+years.reduce((a,r)=>a+r[1],0),0);
const lastScan=Math.max(...D.scanned.flatMap(([,years])=>years.map(r=>+r[0])));
const viewCard=v=>`<a href="#zdjecia/${v.n}" class="feature"><div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div><span class="meta">${esc(v.stamp)}</span><h3>${esc(v.title)}&nbsp;${arrow}</h3></a>`;
function feature(path,cat,title,date,pic,alt,free,tag='h3'){
 const v=!shown(pic)&&free&&view(free);
 return `<a href="#${path}" class="feature">${v?`<div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div>`:tile(pic,alt,date)}<span class="meta">${v&&key(path)==='ludzie'?'Fotografia / '+v.stamp:cat}</span><${tag}>${title}&nbsp;${arrow}</${tag}></a>`;
}
function tile(pic,alt,date){
 return shown(pic) ? `<div class="tile"><img loading="lazy" src="${esc(file(pic))}" alt="${esc(alt)}"></div>`:
  `<div class="tile print" aria-hidden="true"><span>${date}</span></div>`;
}
function chapters(){
 return `<section class="wrap content">${section('15 rozdziałów','Kronika',D.intro)}
 <nav class="shortcuts" aria-label="Przekroje kroniki"><a href="#skrot">Historia w trzy minuty</a><a href="#sezony">Sezon po sezonie</a><a href="#mecze">Mecz po meczu</a><a href="#sklady">Kto grał w lidze</a><a href="#rekordy">Rekordy</a><a href="#kalendarium">Kalendarium</a><a href="#sale">Gdzie grała sekcja</a><a href="#poczatki">Kiedy powstała sekcja?</a><a href="#trenerzy">Trenerzy i prezesi</a><a href="#slowniczek">Słowniczek</a><a href="#quiz">Quiz</a></nav>
 <div class="list cutlist">${D.chapters.map(({date,title,about},i)=>`<a href="#kronika/${i+1}"><b>${pad(i+1)}</b><span>${date}</span><div><h2>${esc(title)}</h2><p>${tidy(about)}</p></div>${arrow}</a>`).join('')}</div>
 ${local?`<div class="cta">${download}</div>`:''}</section>`;
}
function brief(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('1953–2026 • skrót','Historia w trzy minuty','Najważniejsze zdarzenia z piętnastu rozdziałów. Pod każdym fragmentem jest odnośnik do pełnej opowieści.')}
 <div class="prose brief">${D.short.map(([when,title,text,path,pic])=>`<h2><span class="meta">${esc(when)}</span>${esc(title)}</h2>${para(text)}${pic&&view(pic)?figure(view(pic)):''}<p><a class="more" href="#${path}">Rozdział ${path.split('/')[1]}. ${esc(D.chapters[path.split('/')[1]-1].title)}&nbsp;${arrow}</a></p>`).join('')}</div>
 <div class="prose"><h2>Plakat do hali</h2><p>Ten sam skrót z mapą miejsc i kodem QR zmieściliśmy na jednej stronie A3. ${sheetOfPaper('historia','Pobierz plakat do wydruku')}</p></div>
 ${quote('skrot','Historia w trzy minuty')}
 <a class="related" href="#medale"><span class="meta">${D.medals.length} miejsc na podium</span>Medale i tytuły&nbsp;${arrow}</a>
 <a class="related" href="#sezony"><span class="meta">1960–2026</span>Sezon po sezonie&nbsp;${arrow}</a></article>`;
}
function table(data,cap,refs,kind=''){
 return `<div class="table ${kind}" tabindex="0"><table><caption>${cite(cap+refs)}</caption><thead><tr>${data[0].map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${data.slice(1).map(row=>'<tr>'+row.map(t=>`<td>${cite(t)}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
const address=$('meta[property="og:url"]').content;
const quote=(path,title,what='tę stronę')=>`<details class="quote"><summary>Zacytuj ${what}</summary><p>„${esc(title)}”, w: „Od Motławy do MRKS. Kronika sekcji tenisa stołowego”, ${esc(address+'#'+path)}, dostęp ${new Date().toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'})}.</p><button type="button" class="copy" data-copy>Skopiuj opis</button></details>`;
// Link prowadzi do osobnego pliku, przy którym komunikator pokaże tytuł i opis.
const mistake=`<p class="note">Widzisz błąd? ${link('https://www.mrks.pl/kontakt/','Napisz do klubu','more')}. Podaj, skąd znasz poprawną wersję.</p>`;
const send=(file,what)=>`<div class="send"><button type="button" class="copy" data-send="${esc(address+file+'.html')}">${navigator.share?'Wyślij link do '+what:'Skopiuj link do '+what}</button></div>`;
function chapter(n){
 const c=num(D.chapters,n),heads=D.heads.filter(h=>h[0]===n),toList='<a class="up" href="#gora">Spis rozdziału ↑</a>';
 const related=D.photos.map((ph,i)=>ph.chapter===n+2?`<a class="related" href="#ludzie/${i+1}"><span class="meta">Ludzie</span>${esc(ph.head)}&nbsp;${arrow}</a>`:'').join('');
 const paths={1:['poczatki','Kiedy powstała sekcja?'],2:['prasa/5','Koszalin, potem Gdańsk'],3:['prasa/6','Weisbrodt w wynikach'],4:['sale','Gdzie grała sekcja'],5:['sale','Gdzie grała sekcja'],6:['sezony','Sezon po sezonie'],8:['sezony','Sezon po sezonie'],9:['medale','Medale i tytuły'],12:['medale','Medale i tytuły'],13:['medale','Medale i tytuły'],14:['sezony','Sezon po sezonie']};
 return `<article class="reader"><div class="crumb">${part('kronika',n,D.chapters.length,'Kronika')}</div>
 ${section(c.date,c.title)}
 ${heads.length?`<nav class="parts" aria-label="W tym rozdziale"><span class="meta">W tym rozdziale</span><ul>${heads.map((h,i)=>`<li><a href="#kronika/${n}/${i+1}">${tidy(h[2])}</a><span>${tidy(h[3])}</span></li>`).join('')}</ul></nav>`:''}
 <div class="prose initial">${c.body.map((t,i)=>heads.map((h,k)=>h[1]===i+1?`${k?toList:''}<h2 id="d${k+1}" tabindex="-1">${tidy(h[2])}</h2>`:'').join('')+para(t)+views.filter(v=>v.at[0]===n&&v.at[1]===i+1).map(figure).join('')).join('')}${heads.length?toList:''}</div>
 ${clubLinks(n)}
 ${D.finals.map((f,i)=>f.chapter===n?scoreboard(f,i)+table(f.rows,f.caption,f.refs):'').join('')}
 ${n===9?table(D.rank,'Miejsce MRKS w klasyfikacji klubów PZTS','','rank'):''}
 ${n===14?table(D.league,'Drużyna kobiet MRKS w ekstraklasie i I lidze • mecze: zwycięstwa, remisy, porażki','','seasons'):''}
 ${cast('kronika/'+n)}${quote('kronika/'+n,c.title,'ten rozdział')}${send('kronika/'+n,'rozdziału')}${mistake}
 ${paths[n]?`<a class="related" href="#${paths[n][0]}"><span class="meta">Zobacz też</span>${paths[n][1]}&nbsp;${arrow}</a>`:''}
 ${related}${pager('kronika',n,D.chapters,'Rozdziały')}</article>`;
}
// W wydaniu publicznym zamiast klubowych fotografii podajemy odnośnik do relacji.
const clubLinks=n=>local?'':[...new Set(D.gallery.filter(v=>!published(v)&&v.at[0]===n).map(v=>v.page))].map(u=>`<p class="club">${link(u,'Obejrzyj zdjęcia w relacji klubu','more')}</p>`).join('');
function origins(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Początki • stan badań','Kiedy powstała sekcja?',D.originLead)}
 <div class="prose">${D.origins.map(([k,v])=>`<h2>${esc(k)}</h2>${para(v)}`).join('')}
 <h2>Czego szukamy w archiwum?</h2>${D.notes.map(para).join('')}</div>
 <a class="related" href="#pytania">Czego jeszcze nie wiemy&nbsp;${arrow}</a>
 <a class="related" href="#prasa/1">Dwa koła o nazwie Kolejarz&nbsp;${arrow}</a>
 <a class="related" href="#roczniki">Wykaz przejrzanych numerów&nbsp;${arrow}</a></article>`;
}
function imageButton(pic,alt,credit){
 if(!shown(pic)) return '';
 return plate(file(pic),alt,credit);
}
const names=['Adam Giersz i Leszek Kucharski','Tadeusz Klimkowski','Natalia Partyka','Karol Skolimowski i Bronisław Zygmanowski','Zdobywczynie Pucharu Polski','Ryszard Weisbrodt'];
const initials=['AG / LK','TK','NP','KS / BZ','4:3','RW'];
function people(){
 return `<section class="wrap content">${section('Album • 6 opowieści','Ludzie sekcji','Adam Giersz z Klubowym Pucharem Europy, Natalia Partyka w Grudziądzu, drużyna MRKS po finale z 2019 roku. Do każdej z sześciu opowieści podajemy źródło.')}
 <nav class="shortcuts" aria-label="Osoby i zdjęcia"><a href="#osoby">Indeks osób od A do Z</a><a href="#zdjecia">Album zdjęć</a><a href="#kronika/15">Od zawodnika do trenera</a></nav>
 <div class="cards album">${D.photos.map((ph,i)=>feature('ludzie/'+(i+1),ph.stamp,names[i],initials[i],ph.pic,ph.alt,ph.free,'h2')).join('')}</div></section>`;
}
function person(n){
 const p=num(D.photos,n);
 return `<article class="reader"><div class="crumb">${part('ludzie',n,D.photos.length,'Ludzie sekcji')}</div>
 ${section(p.stamp,names[n-1])}
 <figure class="photo">${imageButton(p.pic,p.alt,p.credit)}
 <figcaption>${local?'':'<div class="meta">Na fotografii</div>'}${esc(p.caption)} <span class="by">${esc(p.credit)}</span></figcaption></figure>
 <div class="prose">${para(p.story)}${p.free?figure(view(p.free)):''}</div>
 <div class="refs"><span class="meta">Źródła fotografii</span>${p.refs.map(([l,u])=>link(u,l)).join('')}</div>
 <a class="related" href="#kronika/${p.chapter-2}"><span class="meta">Kronika</span>${D.chapters[p.chapter-3].title}&nbsp;${arrow}</a>
 ${pager('ludzie',n,D.photos,'Portrety')}</article>`;
}
function gallery(n){
 const club=[...new Map(D.gallery.filter(v=>!v.license).map(v=>[v.page,v])).values()];
 return `<section class="wrap content">${section('Album • '+views.length+' zdjęć','Miejsca i ludzie','Wyspa Ostrów, budynek z klubem „Akwen”, Zaspa, Leszek Kucharski, Natalia Partyka i Rafał Formela. Przy każdym zdjęciu podajemy źródło i autora, jeśli jest znany.')}
 <div class="views">${views.map(v=>`<article id="f${v.n}" tabindex="-1" class="${v.n===n?'selected':''}"><span class="meta">${esc(v.stamp)}</span><h2>${esc(v.title)}</h2>${figure(v)}<a class="more" href="#kronika/${v.at[0]}">Przeczytaj rozdział ${v.at[0]}&nbsp;${arrow}</a></article>`).join('')}</div>
 <h2 class="gap">Zdjęcia na stronie klubu</h2><p class="note">Więcej fotografii z 2026 roku znajdziesz w relacjach MRKS.</p>
 <div class="refs">${club.map(v=>link(v.page,D.sources.find(s=>s&&s[1]===v.page)[0])).join('')}</div>
 <p class="note">Wszystkie zdjęcia z Wikimedia Commons zmniejszyliśmy. Dwa także przycięliśmy, co zaznaczamy w podpisach.</p>
 <div class="cta"><a class="btn" href="#ludzie">Zobacz ludzi sekcji ${arrow}</a><a class="dl" href="#pytania">Masz własne zdjęcia?</a></div></section>`;
}
function press(){
 return `<section class="wrap content">${section('25 wycinków • 1955–1969','Wycinki prasowe','Który Kolejarz grał w klasie B? Gdzie Motława wygrała z Budowlanymi? Sprawdziliśmy to w terminarzach, tabelach i krótkich relacjach z meczów.')}
 ${archiveJump()}
 <div class="list cutlist">${D.papers.map((x,i)=>`<a href="#prasa/${i+1}"><b>${pad(i+1)}</b><span>${esc(x.date)}</span><div><h2>${esc(x.title)}</h2><p>${esc(clean(x.lead))}</p></div>${arrow}</a>`).join('')}</div>
 <p class="note">${esc(D.pressNote)}</p><a class="btn" href="#roczniki">Wykaz przejrzanych numerów ${arrow}</a></section>`;
}
const transcript=pic=>`<details><summary>Przeczytaj treść wycinka</summary><p>${tidy(D.transcripts[pic]).replace(/\n/g,'<br>')}</p></details>`;
function paper(n){
 const p=num(D.papers,n);
 return `<article class="reader"><div class="crumb">${part('prasa',n,D.papers.length,'Wycinki')}</div>${section(p.date,p.title,p.lead)}
 <div class="prose press">${p.parts.map(([title,text,images])=>`<h2>${esc(title)}</h2>${para(text)}${images.map(([pic,alt,i])=>`<figure>${imageButton(pic,alt,D.pressCap[i])}<figcaption>${tidy(alt)}${link(D.sources[i][1],D.pressCap[i])}</figcaption>${transcript(pic)}</figure>`).join('')}`).join('')}
 ${p.foot?`<h2>${esc(p.foot[0])}</h2>${para(p.foot[1])}`:''}</div>
 <a class="related" href="#roczniki">Sprawdź roczniki 1953–1965&nbsp;${arrow}</a>${pager('prasa',n,D.papers,'Wycinki')}</article>`;
}
// Gdzie w kronice stoi przypis do danego źródła.
const usedIn=new Map();
function uses(path,...texts){
 for(const m of texts.join(' ').matchAll(/\[([\d,]+)\]/g))for(const n of m[1].split(',')){
  if(!usedIn.has(+n))usedIn.set(+n,new Set());
  usedIn.get(+n).add(path);
 }
}
D.chapters.forEach((c,i)=>uses('kronika/'+(i+1),...c.body,...D.finals.filter(f=>f.chapter===i+1).map(f=>f.refs),i===8?D.rank.flat().join(' '):i===13?D.league.flat().join(' '):''));
uses('poczatki',D.originLead,...D.origins.flat(),...D.notes);
D.papers.forEach((p,i)=>uses('prasa/'+(i+1),p.lead,...p.parts.flatMap(([,b,pics])=>[b,...pics.map(c=>`[${c[2]}]`)]),...(p.foot||[])));
D.photos.forEach((p,i)=>uses('ludzie/'+(i+1),p.story));
views.forEach(v=>uses('zdjecia/'+v.n,v.caption));
uses('medale',D.medalLead,...D.medalNotes,...D.medals.map(m=>`[${m[7]}]`));
uses('kalendarium',...D.calendar.map(c=>c[1]));
uses('skrot',...D.short.map(c=>c[2]));
uses('sezony',D.seasonNote,...D.seasons.flatMap(s=>[s[1],s[2]]));
uses('trenerzy',...D.staff.flatMap(g=>g[1].map(t=>t[2])));
uses('slowniczek',...D.terms.flatMap(g=>g[1].map(t=>t[1])));
uses('sale',...D.places.map(p=>p[4]),...D.halls.map(h=>h[2]));
uses('mecze',...D.matches.map(r=>`[${r[7].split(',').filter(n=>/^\d+$/.test(n))}]`));
uses('sklady',...D.lineups.map(r=>`[${r[3]}]`));
D.questions.forEach(q=>uses('pytania/'+q[3],q[1]));
// grupa wynika z początku opisu bibliograficznego
const shelves=[['','Wszystkie',/./],['gazety','Gazety',/„(Dziennik Bałtycki|Głos Słupski|Wieczór Wybrzeża|Gazeta Gdańska|Przegląd Sportowy|Głos Pomorza|Głos Wybrzeża|Głos Koszaliński \/ Głos Słupski|Nowiny|Głos Nowej Huty|Dziennik Popularny|Dziennik Łódzki|Konkrety|Życie Radomskie|Wiadomości Lubińskie|Gazeta Krakowska|Gazeta Lubuska|Gazeta Zielonogórska|Nowiny Gliwickie|Dziennik Polski|Nowiny Rzeszowskie|Nowiny \(Rzeszów\)|Nowiny Jeleniogórskie|Trybuna Robotnicza|Trybuna Śląska|Echo Krakowa|Kurier Szczeciński|Kurier Lubelski|Głos Koszaliński)”/],['archiwa','Biuletyny i archiwa',/^(WKKF|AP w|Archiwum)/],['pzts','PZTS',/^PZTS/],['pwzts','Pomorski związek',/^Pomorski/],['pingpong','Pingpong.com.pl',/^Pingpong/],['trojmiasto','Trojmiasto.pl',/^Trojmiasto/],['klub','Klub',/^MRKS/],['inne','Pozostałe',/^/]];
const shelf=label=>shelves.slice(1).find(([,,re])=>re.test(label))[0];
function sources(n){
 return `<section class="wrap content sources">${section('Bibliografia • pozycje 1–'+(D.sources.length-1),'Źródła','Artykuły, kroniki, protokoły i inwentarze archiwalne. Numeracja odpowiada przypisom w portalu. Linki do materiałów zewnętrznych otwierają się w nowej karcie.')}
 ${archiveJump()}
 <a class="related" href="#roczniki">Prasa z lat 1953–${lastScan} • wykaz przejrzanych numerów&nbsp;${arrow}</a>
 <div class="filters" role="group" aria-label="Rodzaj źródła">${shelves.map(([k,t])=>`<button type="button" data-shelf="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">Źródła • ${D.sources.length-1}</p>
 <div class="sourceList">${D.sources.slice(1).map(([label,url],i)=>`<div tabindex="-1" id="s${i+1}" data-kind="${shelf(label)}" class="${i+1===n?'selected':''}"><b>${pad(i+1)}</b><div>${link(url,label)}${i===38?link(D.extra39[1],D.extra39[0]):''}${usedIn.has(i+1)?`<p class="used"><span class="meta">Przypis w</span>${mentions([...usedIn.get(i+1)])}</p>`:''}</div></div>`).join('')}</div>${sheet('zrodla','źródeł')}</section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-shelf]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const rows=[...main.querySelectorAll('.sourceList>div')];
 rows.forEach(r=>{r.hidden=!!b.dataset.shelf&&r.dataset.kind!==b.dataset.shelf;});
 $('#count').textContent='Źródła • '+rows.filter(r=>!r.hidden).length;
});
function issues(){
 const sets=[['db','„Dziennik Bałtycki”',106],['wk','„Biuletyn Urzędowy” WKKF w Gdańsku',31]];
 return `<section class="wrap content sources"><a class="back" href="#zrodla">← Źródła</a>
 ${section('Kwerenda prasowa • 1953–'+lastScan,'Sprawdzone numery','Najpierw wybór z roczników 1953–1965 z odsyłaczami do skanów, niżej numery z lat 1957–'+lastScan+' przeszukane automatycznie. Przeszukaliśmy tekst rozpoznany ze skanów, a najważniejsze wzmianki sprawdziliśmy na obrazie stron. Błędy odczytu mogły utrudnić znalezienie nazwisk. Numery z pierwszego wykazu otwierają skan w bibliotece cyfrowej.')}
 ${sets.map(([id,title,count])=>{
 const files=D.issues.filter(row=>row[0]===id);
 return `<div class="issues"><h2>${title} <small>(${count})</small></h2>${[...new Set(files.map(r=>r[1]))].map(y=>
 `<div><b>${y}</b><div>${files.filter(r=>r[1]===y).map(([k,year,no,u])=>link(u,no+(u.includes('27475-')?'¹':u.includes('27481-')?'²':''))).join('')}</div></div>`).join('')}</div>`;
 }).join('')}
 <p class="note">¹ Skan nr 271 z 1965 roku zaczyna się stroną z nr 270. Od drugiej strony zawiera wydanie z 14–15 listopada.<br>² Na pierwszej stronie wydania z 21–22 listopada 1965 roku widnieje numer 272, a na s. 2 wydrukowano 277 (6652).</p>
 <div class="issues ranges"><h2>Numery przeszukane automatycznie</h2>
 <p>Te numery przeszukaliśmy automatycznie. Program szukał w tekście ze skanów nazw Motława i MRKS oraz nazwisk znanych z kroniki. Wiadomości, które trafiły do rozdziałów, sprawdziliśmy na obrazie strony. Części numerów nie udało się pobrać. Brak trafienia nie znaczy, że gazeta milczała, bo na słabych skanach program myli litery.</p></div>
 ${D.scanned.map(([title,years])=>`<div class="issues ranges"><h2>${title} <small>(${years.reduce((s,r)=>s+r[1],0)})</small></h2>
 ${withGaps(years).map(([y,n,list])=>n?`<div><b>${y}</b><div><strong>${n} ${plural(n,'numer','numery','numerów')}</strong> • nr ${esc(list).replace(/–/g,'\u2060–\u2060')}</div></div>`:`<div class="none"><b>${y.replace('–','–<wbr>')}</b><div>nie przeszukano automatycznie</div></div>`).join('')}</div>`).join('')}
 <div class="issues ranges"><h2>Czego jeszcze nie sprawdziliśmy</h2>
 <p>„Głos Wybrzeża” też drukował wyniki tenisa stołowego. Skany z lat 1947–2005 ma ${link('https://pbc.gda.pl/','Pomorska Biblioteka Cyfrowa')}. Numery z czasów Motławy i MRKS udostępnia tylko w sieci Uniwersytetu Gdańskiego. Przejrzeliśmy otwarte wydania poniedziałkowe i wtorkowe z lat 1953–1955. Jest w nich mecz bokserów Kolejarza-Ostrowa, ale o tenisie stołowym na Ostrowiu nic nie znaleźliśmy. Jeśli masz dostęp do sieci uniwersytetu, ${`<a href="#pytania">zobacz, czego szukamy</a>`}.</p></div></section>`;
}
const plural=(n,one,few,many)=>n===1?one:n%10>1&&n%10<5&&(n%100<12||n%100>14)?few:many;
// Lata pominięte między pierwszym a ostatnim przeszukanym rocznikiem gazety.
function withGaps(years){
 return years.flatMap((row,i)=>{
  const from=i?+years[i-1][0]+1:+row[0],to=+row[0]-1;
  return from>to?[row]:[[from===to?String(from):from+'–'+to,0],row];
 });
}
const fullName=n=>n.split(' ').slice(1).concat(n.split(' ')[0]).join(' ');
const holder=new Map(D.people.map(([n],i)=>[fullName(n),i+1]));
const medalsOf=n=>D.medals.filter(m=>m[5].some(p=>holder.get(p)===n));
const places=['','złoto','srebro','brąz'];
const place=([,event,,kind,p])=>event.includes('Puchar')?(p===1&&kind==='drużyna'?'puchar':p+'. miejsce'):places[p];
const refsOf=set=>'['+[...new Set(set.flatMap(r=>r[7].split(',')))].sort((a,b)=>a-b).join(',')+']';
function medalList(rows,own=0){
 const years=[...new Set(rows.map(r=>r[0]))].sort().reverse();
 return years.map(y=>{
  const inYear=rows.filter(r=>r[0]===y);
  return `<section class="year"><h2>${y}</h2><div>${[...new Set(inYear.map(r=>r[1]))].map(ev=>{
   const set=inYear.filter(r=>r[1]===ev);
   return `<h3>${esc(ev[0].toUpperCase()+ev.slice(1))}${cite(refsOf(set))}</h3><ul>${set.map(r=>`<li><b class="medal m${r[4]}">${place(r)}</b><span><i>${r[3]}</i>${(own&&r[5].length===1?[]:r[5]).map(p=>{
    const i=holder.get(p);return i&&i!==own?`<a href="#osoby/${i}">${esc(p)}</a>`:esc(p);}).join(', ')}${r[6]?own&&r[5].length===1?tidy(r[6]):`<small>${tidy(r[6])}</small>`:''}</span></li>`).join('')}</ul>`;
  }).join('')}</div></section>`;}).join('');
}
const levels=[['','Wszystkie'],['m','Międzynarodowe'],['s','Seniorskie'],['j','Młodzieżowe']];
const spans=[['','Wszystkie lata'],['2020','2020–2026'],['2010','2010–2019'],['2000','2000–2009'],['1970','1973–1999']];
// Tabela do pobrania. Powstaje w tools/odswiez.py z tych samych danych.
const sheet=(file,what)=>`<p class="note"><a class="more" href="dane/${file}.csv" download>Pobierz tabelę ${what}</a> w pliku CSV. Otworzysz ją w Excelu albo Arkuszach Google.</p>`;
const tally=rows=>['Miejsca na podium • '+rows.length,...['pierwsze','drugie','trzecie'].map((t,i)=>[t,rows.filter(r=>r[4]===i+1).length]).filter(([,n])=>n).map(p=>p.join(' '))].join(' • ');
function medals(){
 return `<section class="wrap content sources">${section('1973–2026','Medale i tytuły',D.medalLead)}
 <div class="filters" role="group" aria-label="Rodzaj zawodów">${levels.map(([k,t])=>`<button type="button" data-level="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <div class="filters" role="group" aria-label="Lata">${spans.map(([k,t])=>`<button type="button" data-span="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">${tally(D.medals)}</p>
 <div class="medals">${medalList(D.medals)}</div>
 <h2 class="gap">Czego brakuje w zestawieniu?</h2>${D.medalNotes.map(t=>`<p class="note">${cite(t)}</p>`).join('')}
 ${mistake}${quote('medale','Medale i tytuły')}${sheet('medale','medali')}</section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-level],[data-span]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const on=k=>main.querySelector(`[data-${k}][aria-pressed="true"]`).dataset[k];
 const level=on('level'),from=+on('span'),to=from===1970?1999:from+9;
 const rows=D.medals.filter(m=>(!level||m[2]===level)&&(!from||+m[0]>=from&&+m[0]<=to));
 main.querySelector('.medals').innerHTML=medalList(rows)||'<p class="note">W tych latach nie mamy takich miejsc na podium.</p>';
 $('#count').textContent=tally(rows);
});
// Mecz po meczu. Wynik zawsze zapisujemy od strony MRKS.
const gameTeams=[['','Wszystkie drużyny'],['k','Kobiety'],['m','Mężczyźni'],['j','Młodzież']];
const squadName=k=>gameTeams.find(s=>s[0]===k)[1];
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const matchDay=t=>{const [y,m,d]=t.replace('~','').split('-');return (t[0]==='~'?'relacja z ':'')+[d&&+d,m&&roman[+m],y].filter(Boolean).join(' ');};
const venue={d:'u siebie',w:'na wyjeździe'};
// Numer prowadzi do bibliografii, a pełny adres prosto do protokołu albo relacji z meczu.
const proof=(refs,about)=>{const all=refs.split(','),own=all.filter(r=>/^\d+$/.test(r)),far=all.filter(r=>!/^\d+$/.test(r));
 return (own.length?cite('['+own.join(',')+']'):'')+far.map(u=>' '+(t=>{const a=link(u,t,'proof');return about?a.replace('<a ',`<a aria-label="${t}, ${esc(about)}" `):a;})(u.includes('zts.pl')?'protokół':'relacja')).join('');};
const outcome=score=>{const [a,b]=score.split(':').map(Number);return !(a>=b)?'loss':a>b?'win':'draw';};
const matchLine=([season,when,,rival,at,,event,refs,note],byRival)=>[byRival&&season,when&&matchDay(when),venue[at],event,note].filter(Boolean);
const balance=rows=>[['win','wygrane'],['draw','remisy'],['loss','porażki']].map(([k,t])=>[t,rows.filter(r=>outcome(r[5])===k).length]).filter(([,n])=>n).map(p=>p.join(' ')).join(' • ');
const games=n=>n+' '+plural(n,'mecz','mecze','meczów');
const squadLists=(set,byRival)=>['k','m','j'].map(q=>{
  const own=set.filter(r=>r[2]===q);
  return own.length?`<h3>${squadName(q)}</h3><ul>${own.map(r=>`<li><b class="medal ${outcome(r[5])}">${esc(r[5])}</b><span>${byRival?'':`<strong><a href="#mecze/${slug(r[3])}">${esc(r[3])}</a></strong>`}<small>${tidy(matchLine(r,byRival).join(' • ')).replace(/\b(I+V?) liga/g,'$1\u00a0liga')}${proof(r[7],r[3]+', '+(r[1]?matchDay(r[1]):r[0]))}</small></span></li>`).join('')}</ul>`:'';
 }).join('');
function matchList(rows,byRival,chosen){
 const at=byRival?3:0,groups=[...new Set(rows.map(r=>r[at]))].map(k=>[k,rows.filter(r=>r[at]===k)]);
 if(byRival)groups.sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'pl'));else groups.sort((a,b)=>b[0].localeCompare(a[0]));
 const first=Math.max(0,groups.findIndex(([k])=>parseInt(k)===chosen));
 return groups.map(([k,set],i)=>`${byRival?`<section class="year rival"><h2 id="w-${slug(k)}" tabindex="-1">${esc(k[0].toUpperCase()+k.slice(1))}</h2>`:`<details class="season"${i===first?' open':''}><summary id="m${parseInt(k)}"><h2>${esc(k)}</h2><span class="meta">${games(set.length)} • ${balance(set)}</span></summary>`}<div>${squadLists(set,byRival)}</div>${byRival?'</section>':'</details>'}`).join('');
}
function results(chosen){
 const all=D.matches;
 const intro=D.matchNote.split(/(?<=\.) (?=[A-ZŁŚŻ])/);
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section(D.matches[0][0]+' – '+D.seasons[D.seasons.length-1][0],'Mecz po meczu',intro[0]+' '+intro[intro.length-1])}
 <details class="full"><summary>Z których sezonów mamy wszystkie mecze</summary><p>${tidy(intro.slice(1,-1).join(' '))}</p></details>
 <div class="filters" role="group" aria-label="Drużyna">${gameTeams.map(([k,t])=>`<button type="button" data-squad="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <div class="filters" role="group" aria-label="Układ listy">${[['','Według sezonów'],['r','Według rywali']].map(([k,t])=>`<button type="button" data-by="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">Mecze • ${all.length} • ${balance(all)}</p>
 <p class="note" id="unfold"><button type="button" class="more" data-unfold>Rozwiń wszystkie sezony</button></p>
 <div class="seek" id="seek" hidden><label>Rywal<input type="search" id="rival" autocomplete="off" spellcheck="false" placeholder="np. Elbląg"></label><p class="note">Kolejność od największej liczby meczów.</p></div>
 <div class="medals games">${matchList(all,false,chosen)}</div>
 ${mistake}${quote('mecze','Mecz po meczu')}${sheet('mecze','meczów')}
 <a class="related" href="#sklady"><span class="meta">Składy i bilanse</span>Kto grał w lidze&nbsp;${arrow}</a>
 <a class="related" href="#slowniczek"><span class="meta">Zasady i skróty</span>Słowniczek&nbsp;${arrow}</a>
 <a class="related" href="#rekordy"><span class="meta">Serie, singel, medale</span>Rekordy&nbsp;${arrow}</a>
 <a class="related" href="#sezony"><span class="meta">Ligi i miejsca</span>Sezon po sezonie&nbsp;${arrow}</a></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-squad],[data-by]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const on=k=>main.querySelector(`[data-${k}][aria-pressed="true"]`).dataset[k];
 const rows=D.matches.filter(r=>!on('squad')||r[2]===on('squad'));
 main.querySelector('.games').innerHTML=matchList(rows,!!on('by'));
 $('#count').textContent='Mecze • '+rows.length+' • '+balance(rows);
 $('#unfold').hidden=!!on('by');$('#seek').hidden=!on('by');unfolded(false);seekRival();
});
// W układzie według rywali zostają tylko drużyny pasujące do wpisanej nazwy.
// Pełna nazwa z wykazu pokazuje tylko tę drużynę, bez rezerw i imienniczek.
function seekRival(){
 if($('#seek').hidden)return;
 const ps=patterns(guess($('#rival').value)),only=slug($('#rival').value),all=[...main.querySelectorAll('.rival')];
 all.forEach(s=>{const name=s.querySelector('h2').textContent;s.hidden=rivals.has(only)?slug(name)!==only:!every(ps,'loose',norm(name));});
 const left=all.filter(s=>!s.hidden),on=main.querySelector('[data-squad][aria-pressed="true"]').dataset.squad;
 if(ps.length){const names=new Set(left.map(s=>s.querySelector('h2').textContent.toLowerCase())),rows=D.matches.filter(r=>(!on||r[2]===on)&&names.has(r[3].toLowerCase()));
  $('#count').textContent=rows.length?'Mecze • '+rows.length+' • '+balance(rows):'Nie ma takiego rywala w wykazie';}
 else{const rows=D.matches.filter(r=>!on||r[2]===on);$('#count').textContent='Mecze • '+rows.length+' • '+balance(rows);}
}
main.addEventListener('input',e=>{if(e.target.id==='rival'){seekRival();keep({rival:e.target.value});}});
const unfolded=all=>{const b=main.querySelector('[data-unfold]');b.dataset.unfold=all?'1':'';b.textContent=all?'Zwiń sezony':'Rozwiń wszystkie sezony';};
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-unfold]');if(!b)return;
 const all=!b.dataset.unfold;
 main.querySelectorAll('.games details').forEach((x,i)=>{x.open=all||!i;});
 unfolded(all);
});
// Kto grał w lidze. Liczby to wygrane i przegrane pojedynki singlowe.
const personLink=n=>{const i=D.people.findIndex(p=>fullName(p[0])===n);return i<0?esc(n):`<a href="#osoby/${i+1}">${esc(n)}</a>`;};
const share=(w,l)=>Math.round(100*w/(w+l))+'%';
const scoreTable=(head,rows,name)=>`<div class="table" tabindex="0" role="region" aria-label="${esc(name)}"><table class="league"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function lineups(){
 const sum=new Map();
 D.lineups.forEach(([,,,,,list])=>list.forEach(([n,w,l])=>{const s=sum.get(n)||[0,0,0];sum.set(n,[s[0]+1,s[1]+w,s[2]+l]);}));
 const all=[...sum].sort((a,b)=>b[1][1]+b[1][2]-a[1][1]-a[1][2]||b[1][1]-a[1][1]);
 return `<section class="wrap content sources"><a class="back" href="#mecze">← Mecz po meczu</a>
 ${section(D.lineups[0][0]+' – '+D.lineups[D.lineups.length-1][0],'Kto grał w lidze',D.lineupNote)}
 <h2>Wszystkie sezony razem</h2>
 ${scoreTable(['Nazwisko','Sezony','Wygrane','Przegrane','Skuteczność'],all.map(([n,[k,w,l]])=>[personLink(n),k,w,l,share(w,l)]),'Wszystkie sezony razem')}
 <h2 class="gap">Sezon po sezonie</h2>
 <div class="games">${[...D.lineups].reverse().map(([season,squad,league,ref,url,list],i)=>`<details class="season"${i?'':' open'}><summary><h2>${season}</h2><span class="meta">${squadName(squad)} • ${league}</span></summary>${scoreTable(['Nazwisko','Wygrane','Przegrane','Skuteczność'],list.map(([n,w,l])=>[personLink(n),w,l,share(w,l)]),squadName(squad)+', '+season)}<p class="note">${proof(ref)} ${link(url,'Ranking ligowy','more')}</p></details>`).join('')}</div>
 ${sheet('sklady','składów')}
 <a class="related" href="#rekordy"><span class="meta">Serie, singel, medale</span>Rekordy&nbsp;${arrow}</a>
 <a class="related" href="#mecze"><span class="meta">Wyniki i rywale</span>Mecz po meczu&nbsp;${arrow}</a></section>`;
}
// Rekordy liczymy z tabel meczów, składów i medali, więc zmieniają się razem z danymi.
// Seria może przejść przez kilka sezonów, ale tylko takich, w których znamy wszystkie mecze ligowe.
function streak(q){
 let best=[],run=[],last=0;
 const close=()=>{if(run.length>best.length)best=run;run=[];};
 D.seasons.forEach(([name])=>{
  const s=known(name,q),y=+name.slice(0,4);
  if(!s||s.have!==s.all||y!==last+1)close();
  if(!s||s.have!==s.all)return;
  last=y;
  D.matches.filter(r=>r[0]===name&&r[2]===q&&(s.set.includes(r)||/^baraż/.test(r[6]))).forEach(r=>{if(outcome(r[5])==='win')run=[...run,r];else close();});
 });
 close();return best;
}
function records(){
 const feat=(n,title,text,path,go)=>`<li><b>${n}</b><div><h3>${title}</h3><p>${tidy(text)}</p></div><a href="#${path}">${go}&nbsp;${arrow}</a></li>`;
 const runs=['m','k'].map(q=>{
  const r=streak(q),from=r[0],to=r[r.length-1],extra=r.filter(x=>/^baraż/.test(x[6])).length;
  return feat(r.length,plural(r.length,'zwycięstwo','zwycięstwa','zwycięstw')+' z rzędu',`${squadName(q)}, od ${matchDay(from[1])} do ${matchDay(to[1])}${extra?`, razem z ${extra===1?'barażem':'barażami'} o wyższą ligę`:''}.`,'sezon/'+from[0].slice(0,4),'Sezon '+from[0]);
 });
 const foes=['k','m'].map(q=>{
  const own=D.matches.filter(r=>r[2]===q),sum=new Map();own.forEach(r=>sum.set(r[3],(sum.get(r[3])||0)+1));
  const [name,n]=[...sum].sort((a,b)=>b[1]-a[1])[0];
  return feat(n,plural(n,'mecz','mecze','meczów')+' z jednym rywalem',`${squadName(q)} ${q==='k'?'najczęściej trafiały':'najczęściej trafiali'} na ${name}. Bilans: ${balance(own.filter(r=>r[3]===name)).replace(/ •/g,',')}.`,'mecze/'+slug(name),'Wszystkie mecze');
 });
 const rows=D.lineups.flatMap(([s,,league,,,list])=>list.map(([n,a,b])=>[n,s,league,a,b]));
 const best=rows.filter(r=>r[3]+r[4]>=20).sort((a,b)=>b[3]/(b[3]+b[4])-a[3]/(a[3]+a[4])||b[3]-a[3]).slice(0,7);
 const sum=new Map();rows.forEach(([n,,,a,b])=>{const s=sum.get(n)||[0,0,0];sum.set(n,[s[0]+1,s[1]+a,s[2]+b]);});
 const most=[...sum].sort((a,b)=>b[1][1]-a[1][1]).slice(0,7);
 const podium=D.people.map(([n],i)=>[fullName(n),medalsOf(i+1)]).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'pl')).slice(0,7);
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section('Serie, singel, medale','Rekordy','Liczymy je z tabel meczów, składów i medali w tej kronice. Wyników wielu dawnych sezonów brakuje, więc część rekordów może należeć do kogoś, o kim jeszcze nie wiemy.')}
 <h2>Drużyny</h2><ol class="calendar feats">${runs.join('')}${foes.join('')}</ol>
 <p class="note">Serie sprawdziliśmy tylko w sezonach, w których znamy wszystkie mecze ligowe drużyny.</p>
 <h2 class="gap">Najlepszy sezon w singlu</h2>${scoreTable(['Nazwisko','Sezon i liga','Wygrane','Przegrane','Skuteczność'],best.map(([n,s,l,a,b])=>[personLink(n),`<a href="#sezon/${s.slice(0,4)}">${s}</a> ${l.replace(' ',' ')}`,a,b,share(a,b)]),'Najlepszy sezon w singlu')}
 <p class="note">Co najmniej 20 pojedynków w jednym sezonie ligowym.</p>
 <h2 class="gap">Najwięcej wygranych singli w lidze</h2>${scoreTable(['Nazwisko','Sezony','Wygrane','Przegrane','Skuteczność'],most.map(([n,[k,a,b]])=>[personLink(n),k,a,b,share(a,b)]),'Najwięcej wygranych singli w lidze')}
 <p class="note">Indywidualne bilanse mamy z ${new Set(rows.map(r=>r[1])).size} sezonów między ${rows[0][1]} a ${rows[rows.length-1][1]}. <a class="more" href="#sklady">Zobacz wszystkie składy</a></p>
 <h2 class="gap">Najwięcej medali</h2>${scoreTable(['Nazwisko','Medale','Złote','Srebrne','Brązowe'],podium.map(([n,m])=>[personLink(n),m.length,...[1,2,3].map(p=>m.filter(r=>r[4]===p).length)]),'Najwięcej medali')}
 <p class="note">Liczymy miejsca na podium z <a class="more" href="#medale">zestawienia medali</a>, także drużynowe i młodzieżowe. Lata sprzed 2018 roku mogą być niepełne.</p>
 ${quote('rekordy','Rekordy')}
 <a class="related" href="#mecze"><span class="meta">Wyniki i rywale</span>Mecz po meczu&nbsp;${arrow}</a></section>`;
}
// Skąd są informacje, jak je sprawdzamy, jak cytować i gdzie zgłosić błąd.
function about(){
 const csv=[['medale','medale'],['sezony','sezony'],['mecze','mecze'],['sklady','składy'],['zrodla','źródła'],['prasa','prasa']];
 return `<article class="reader"><div class="crumb"><a href="#start">← Strona główna</a></div>
 ${section('Źródła, cytowanie, kontakt','O kronice','Kronika opisuje tenis stołowy w MRKS Gdańsk i w klubach, z których powstał. Układamy ją z gazet, protokołów ligowych i sprawozdań klubu.')}
 <div class="prose"><h2>Skąd są informacje</h2><p>Mały numer przy zdaniu prowadzi do opisu źródła. Większość opisów ma link do skanu, protokołu albo strony, na której można sprawdzić dany fakt. <a class="more" href="#zrodla">Zobacz spis źródeł&nbsp;${arrow}</a></p>
 <p>Dawne gazety przeszukuje program, który rozpoznaje tekst na skanach. Często myli litery i&nbsp;cyfry, więc nazwiska i&nbsp;wyniki porównujemy ze skanem. <a class="more" href="#roczniki">Zobacz, które numery przejrzano&nbsp;${arrow}</a></p>
 <h2>Jak czytać niepewne miejsca</h2><p>Gdy źródła podają różne wyniki, zapisujemy obie wersje. „Prawdopodobnie” oznacza, że coś wynika ze źródeł, ale żadne nie mówi tego wprost. Inicjałów nie rozwijamy, dopóki nie znamy imienia.</p>
 <p>Jeśli brakuje sezonu, meczu lub nazwiska, to znaczy, że nie mamy źródła. <a class="more" href="#pytania">Zobacz, czego szukamy&nbsp;${arrow}</a></p>
 <h2>Chcesz trenować?</h2><p>Zapisy prowadzi klub. Wiek, godziny i&nbsp;telefon podaje na swojej stronie. <a class="more" href="https://www.mrks.pl/tenis-stolowy/nabor/" target="_blank" rel="noopener noreferrer">Zobacz stronę naboru&nbsp;<span aria-hidden="true">↗</span></a></p>
 <h2>Widzisz błąd?</h2><p>Napisz do klubu. Podaj adres strony, zdanie do poprawy i, jeśli możesz, dokument albo nazwisko osoby, która to pamięta. Tak samo zgłoś informację lub zdjęcie, które dotyczy Ciebie i&nbsp;wymaga zmiany.</p>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div>
 <h2>Jak cytować</h2><p>Pod rozdziałami i&nbsp;zestawieniami jest przycisk „Zacytuj”, który przygotuje opis z&nbsp;adresem i&nbsp;datą. Przy pojedynczym fakcie podaj też źródło z&nbsp;przypisu.</p>
 <p>Zestawienia można pobrać jako pliki CSV i&nbsp;otworzyć w&nbsp;arkuszu: ${csv.map(([f,n])=>`<a href="dane/${f}.csv" download class="more">${n}</a>`).join(', ')}.</p>
 <h2>Prywatność</h2><p>Strona nie używa plików cookie i&nbsp;nie śledzi czytelników. Działa na serwerach GitHub Pages, które zapisują adresy IP ze względów bezpieczeństwa.</p></div>
 <a class="related" href="#nowosci"><span class="meta">Uzupełnienia i poprawki</span>Co nowego w kronice&nbsp;${arrow}</a></article>`;
}
// Quiz z faktów opisanych w rozdziałach. Odpowiedzi pamięta do zamknięcia karty.
let picked=[];
const answers=i=>D.quiz[i][1].map((a,k)=>{const on=picked[i]!==undefined,ok=k===D.quiz[i][2];return `<button type="button" data-answer="${i}-${k}"${on?' aria-disabled="true"':''} aria-pressed="${picked[i]===k}"${on&&ok?' class="ok"':on&&picked[i]===k?' class="miss"':''}>${esc(a)}</button>`;}).join('');
const verdict=i=>{const [,a,ok,why,path]=D.quiz[i];return picked[i]===undefined?'':`<p><b>${picked[i]===ok?'Dobrze.':'Nie. Prawidłowa odpowiedź: '+esc(a[ok])+'.'}</b> ${cite(why)}</p><a class="more" href="#${path}">${path.startsWith('kronika')?'Przeczytaj rozdział':'Przeczytaj więcej'}&nbsp;${arrow}</a>`;};
const quizScore=()=>{const n=D.quiz.filter((_,i)=>picked[i]!==undefined).length,ok=D.quiz.filter((q,i)=>picked[i]===q[2]).length;return n?`Dobre odpowiedzi: ${ok} z ${n}`:`Pytania: ${D.quiz.length}`;};
function quiz(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section('Quiz','Co wiesz o MRKS?','Dziesięć pytań o klub, halę i ludzi. Po każdej odpowiedzi pokażemy źródło.')}
 <ol class="quiz">${D.quiz.map(([q],i)=>`<li><h2 id="q${i}">${tidy(esc(q))}</h2><div class="answers" role="group" aria-labelledby="q${i}">${answers(i)}</div><div class="verdict" role="status">${verdict(i)}</div></li>`).join('')}</ol>
 <div class="quiz-end"><p class="meta" id="score" role="status">${quizScore()}</p><button type="button" class="copy" data-again>Odpowiedz od nowa</button></div>
 <a class="related" href="#skrot"><span class="meta">Od 1953 roku do dziś</span>Historia w trzy minuty&nbsp;${arrow}</a></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-answer]');
 if(b){
  const [i,k]=b.dataset.answer.split('-').map(Number);if(picked[i]!==undefined)return;
  picked[i]=k;const li=b.closest('li');
  li.querySelector('.answers').innerHTML=answers(i);li.querySelector(`[data-answer="${i}-${k}"]`).focus({preventScroll:true});
  li.querySelector('.verdict').innerHTML=verdict(i);$('#score').textContent=quizScore();return;
 }
 if(!e.target.closest('[data-again]'))return;
 picked=[];main.querySelectorAll('.quiz li').forEach((li,i)=>{li.querySelector('.answers').innerHTML=answers(i);li.querySelector('.verdict').innerHTML='';});
 $('#score').textContent=quizScore();main.querySelector('[data-answer]').focus();
});
// Trenerzy i kierownictwo klubu z `staff`: okres, nazwiska, zdania z przypisem.
function staff(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section('Kto prowadził drużyny i klub','Trenerzy i prezesi','Podajemy lata, w których nazwisko pojawia się w gazetach i dokumentach. Ktoś mógł pełnić funkcję dłużej.')}
 ${D.staff.map(([group,list])=>`<h2 class="gap">${tidy(esc(group))}</h2><dl class="glossary">${list.map(([when,who,text])=>`<div><dt><span class="meta">${esc(when)}</span>${who.map(personLink).join('<br>')}</dt><dd>${cite(text)}</dd></div>`).join('')}</dl>`).join('')}
 <h2 class="gap">Kogo brakuje</h2><p class="note">Nie znaleźliśmy prezesów MRKS z większości lat 1971–1979 i 1981–1990 ani trenerów drużyn z lat siedemdziesiątych i z lat 2006–2019. Nazwiska i daty można znaleźć na dyplomach, legitymacjach i pismach klubowych. <a class="more" href="#pytania">Zobacz, czego jeszcze szukamy&nbsp;${arrow}</a></p>
 ${quote('trenerzy','Trenerzy i prezesi')}
 <a class="related" href="#sale"><span class="meta">Od Ostrowia do Zaspy</span>Gdzie grała sekcja&nbsp;${arrow}</a></section>`;
}
// Słowniczek: hasła z `terms`, długość meczu ligowego z `formats`.
function glossary(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section('Nazwy, skróty, zasady','Słowniczek','Objaśniamy słowa, które wracają w kronice i w dawnych gazetach.')}
 ${D.terms.map(([group,list])=>`<h2 class="gap">${tidy(esc(group))}</h2><dl class="glossary">${list.map(([term,text])=>`<div><dt>${tidy(esc(term))}</dt><dd>${cite(text)}</dd></div>`).join('')}</dl>`).join('')}
 <h2 class="gap">Ile gier miał mecz ligowy</h2><p class="note">Długość meczu zmieniała się kilka razy, dlatego dawne i dzisiejsze wyniki trudno porównać. Zasady odczytaliśmy z wyników MRKS, a nie z regulaminów. Zdarzały się wyjątki, na przykład 9:8 w sezonie 1975/76. Jesienią 1990 roku kobiety rozgrywały w turniejach mecze po sześć gier.</p>
 <ol class="calendar feats">${D.formats.map(([score,title,text,when])=>`<li><b>${score}</b><div><h3>${esc(title)}</h3><p>${tidy(text)}</p></div><a href="#sezon/${when.slice(0,4)}">Sezon ${when}&nbsp;${arrow}</a></li>`).join('')}</ol>
 ${quote('slowniczek','Słowniczek')}
 <a class="related" href="#mecze"><span class="meta">Wyniki i rywale</span>Mecz po meczu&nbsp;${arrow}</a></section>`;
}
const leagueOf=full=>D.lineups.filter(r=>r[5].some(p=>p[0]===full)).map(r=>[r[0],r[2],...r[5].find(p=>p[0]===full).slice(1)]);
function leagueRecord(full){
 const rows=leagueOf(full);if(!rows.length)return '';
 const w=rows.reduce((s,r)=>s+r[2],0),l=rows.reduce((s,r)=>s+r[3],0);
 return `<h2 class="gap">Bilans w lidze</h2>${scoreTable(['Sezon','Liga','Wygrane','Przegrane','Skuteczność'],[...rows,...(rows.length>1?[['Razem','',w,l]]:[])].map(r=>[...r.slice(0,4),share(r[2],r[3])]),'Bilans ligowy')}<p class="note">Pojedynki singlowe w barwach MRKS. <a class="more" href="#sklady">Zobacz całą drużynę&nbsp;${arrow}</a></p>`;
}
const kinds={'opis':'O kronice',quiz:'Quiz',trenerzy:'Trenerzy i prezesi',slowniczek:'Słowniczek',mecze:'Mecze',rekordy:'Rekordy',sklady:'Składy',archiwum:'Archiwum prasy',skrot:'Skrót',osoby:'Indeks osób',sezony:'Sezony',sale:'Sale',medale:'Medale',kalendarium:'Kalendarium',pytania:'Pytania',sezon:'Sezon',kronika:'Rozdział',ludzie:'Portret',zdjecia:'Fotografia',prasa:'Wycinki',poczatki:'Początki'};
const titleOf=path=>{const [k,n]=path.split('/');return k==='kronika'?D.chapters[n-1].title:k==='ludzie'?names[n-1]:k==='zdjecia'?D.gallery[n-1].title:k==='prasa'?D.papers[n-1].title:k==='pytania'&&asked(n)?asked(n)[0]:({skrot:'Historia w trzy minuty',mecze:'Mecz po meczu',sklady:'Kto grał w lidze',rekordy:'Rekordy','opis':'O kronice',quiz:'Co wiesz o MRKS?',trenerzy:'Trenerzy i prezesi',slowniczek:'Słowniczek',sezony:'Sezon po sezonie',sale:'Gdzie grała sekcja',medale:'Medale i tytuły',kalendarium:'Kalendarium',pytania:'Czego jeszcze nie wiemy'})[k]||'Kiedy powstała sekcja?';};
const mentions=paths=>paths.map(p=>{const [k,n]=p.split('/');return `<a href="#${p}" title="${esc(titleOf(p))}">${k==='pytania'&&n?'Pytanie':kinds[k]+(n?' '+n:'')}</a>`;}).join('');
// Zdania o osobie. Nazwiska odmieniamy, a rodzeństwo rozróżniamy po imieniu w akapicie.
const L='a-ząćęłńóśźżA-ZĄĆĘŁŃÓŚŹŻ';
const bend=(w,given)=>{ // wzór odmiany nazwiska albo imienia
 const alt=[w];
 const add=(cut,ends)=>{if(cut)alt.push(...ends.split(' ').map(e=>cut+e));};
 if(/[scz]ki$/.test(w)){add(w,'ego emu m ch mi e');alt.push(w.slice(0,-2)+'cy');}
 else if(!given&&/[scz]ka$/.test(w)){add(w.slice(0,-1),'iej ą ie');alt.push(w.slice(0,-2)+'cy');}
 else if(/ka$/.test(w))add(w.slice(0,-2),'ki ce kę ką ko');
 else if(/ła$/.test(w))add(w.slice(0,-2),'ły le łę łą ło');
 else if(/ra$/.test(w))add(w.slice(0,-1),'y ze ę ą o');
 else if(/ta$/.test(w))add(w.slice(0,-2),'ty cie tę tą to');
 else if(/da$/.test(w))add(w.slice(0,-2),'dy dzie dę dą do');
 else if(/ga$/.test(w))add(w.slice(0,-2),'gi dze gę gą go');
 else if(/cha$/.test(w))add(w.slice(0,-3),'chy sze chę chą cho');
 else if(/ia$/.test(w))add(w.slice(0,-1),'i ę ą o');
 else if(/a$/.test(w))add(w.slice(0,-1),'y ie i ę ą o');
 else if(/ek$/.test(w)){add(w.slice(0,-2),'ka kowi kiem ku kowie ków');}
 else if(/ec$/.test(w)){add(w.slice(0,-2),'ca cowi cem cu ńca ńcowi ńcem ńcu');}
 else if(/(eł)$/.test(w))add(w.slice(0,-2),'ła łowi łem le');
 else if(/ń$/.test(w)){add(w.slice(0,-1),'nia niowi niem niu niowie niów');}
 else if(/ś$/.test(w))add(w.slice(0,-1),'sia siowi siem siu');
 else if(/[eoiuy]$/.test(w)&&!given)add(w,'go mu m');
 else if(/[bcdfghjklłmnprstwzżź]$/.test(w))add(w,'a owi em u e ie iem i y ów owie ę ą');
 if(given&&/r$/.test(w))add(w,'ze');
 if(given&&/ł$/.test(w))add(w.slice(0,-1),'le');
 if(given&&/t$/.test(w))add(w.slice(0,-1),'cie');
 if(given&&/d$/.test(w))add(w,'zie');
 return alt;
};
const pattern=(w,given)=>w.split('-').map(p=>'(?:'+[...new Set(bend(p,given))].sort((a,b)=>b.length-a.length).join('|')+')').join('-');
const whole=src=>new RegExp(`(?:^|[^${L}])${src}(?![${L}])`);
const folk=(()=>{let list;return()=>list=list||roster();})();
function roster(){
 const all=D.people.map(([n],i)=>{
  const [last,first]=n.split(' ');
  // „Skuratowicz-Kucharska” występuje też jako sama Kucharska.
  const forms=last.includes('-')?[last,...last.split('-')]:[last];
  return {i:i+1,last:whole('(?:'+forms.map(w=>pattern(w)).join('|')+')'),given:first&&!first.endsWith('.')?whole(pattern(first,true)):null};
 });
 // Osoby o tym samym nazwisku lub tej samej jego odmianie.
 all.forEach(p=>{p.kin=all.filter(o=>o!==p&&D.people[o.i-1][0].split(' ')[0].split('-').some(w=>bend(w).some(f=>p.last.test(f))));});
 return all;
}
const cutText=t=>{
 const out=[];let s='';
 for(const piece of t.replace(/([.!?…”](?:\[[\d,]+\])?)\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„\d])/g,'$1\n').split('\n')){
  if(s&&(/(?:^|[\s(„])(?:[A-ZŁŚŻ]|r|ul|al|godz|nr|im|m\.in|tzw|np|ok|dr|inż|mgr|prof|św|pkt|tys|ks|płk|s)\.$/.test(s)))s+=' '+piece;
  else{if(s)out.push(s);s=piece;}
 }
 if(s)out.push(s);
 // zdanie bez przypisu dostaje najbliższy następny z tego akapitu
 let ref='';
 for(let k=out.length-1;k>=0;k--){const m=out[k].match(/\[[\d,]+\]/g);if(m)ref=m[0];else if(ref)out[k]+=ref;}
 return out;
};
// Fragmenty akapitów o osobie. Gdy nie ma w nich roku, dokładamy wcześniejsze zdanie, które go podaje.
const year=/\b(1[89]|20)\d\d\b/;
function passages(n,texts){
 const p=folk()[n-1],others=p.kin,out=[];
 for(const t of texts){
  const list=cutText(t),flat=clean(t);
  if(!p.last.test(flat))continue;
  const mine=!p.given||p.given.test(flat),rival=others.some(o=>o.last.test(flat)&&(!o.given||o.given.test(flat)));
  const hits=list.map((s,i)=>{
   const c=clean(s),here=p.given&&p.given.test(c);
   return !p.last.test(c)||others.length&&!here&&(rival||!mine||others.some(o=>o.given&&o.given.test(c)))?-1:i;
  }).filter(i=>i>=0);
  if(!hits.length)continue;
  // Zdanie przed nazwiskiem wyjaśnia, o jakich zawodach mowa.
  // Gdy zdanie ma własną datę, a poprzednie mówi o kimś innym, to poprzednie pomijamy.
  const apart=i=>year.test(clean(list[i]))&&!hits.includes(i-1)&&folk().some(o=>o!==p&&o.last.test(clean(list[i-1])));
  const at=[...new Set(hits.flatMap(i=>i&&!apart(i)?[i-1,i]:[i]))];
  if(!at.some(i=>year.test(clean(list[i])))){
   let k=at[0]-1;while(k>=0&&!year.test(clean(list[k])))k--;
   if(k>=0)at.unshift(k);
  }
  // „W styczniu pokonał Burzę” bez nazwy drużyny brzmi, jakby wygrała ta osoba. Dokładamy początek akapitu.
  const lead=clean(list[at[0]]);
  if(at[0]>0&&!/MRKS|Motław|drużyn|gdańszcz|Kolejarz/i.test(lead)&&!folk().some(o=>o.last.test(lead)))at.unshift(0);
  // Ten sam przypis przy kolejnych zdaniach zostaje tylko przy ostatnim.
  const ref=s=>(s.match(/\[[\d,]+\]$/)||[''])[0];
  out.push(at.map((i,j)=>(j&&i-at[j-1]>1?'[…] ':'')+(at[j+1]===i+1&&ref(list[i])===ref(list[i+1])?list[i].slice(0,list[i].length-ref(list[i]).length):list[i])).join(' '));
 }
 return out;
}
const textsOf=path=>{
 const [k,n]=path.split('/');
 if(k==='kronika')return num(D.chapters,n).body;
 if(k==='ludzie'){const p=num(D.photos,n);return [p.story,p.caption];}
 if(k==='zdjecia')return [num(D.gallery,n).caption];
 if(k==='prasa'){const p=num(D.papers,n);return [p.lead,...p.parts.map(x=>x[1]),...(p.foot||[]).slice(1)];}
 if(k==='poczatki')return [D.originLead,...D.origins.map(x=>x[1]),...D.notes];
 return [];
};
const whenOf=path=>{const [k,n]=path.split('/');return k==='kronika'?num(D.chapters,n).date:k==='prasa'?num(D.papers,n).date:'';};
function human(n){
 const [name,paths]=D.people[n-1],own=medalsOf(n),full=fullName(name);
 const told=paths.filter(p=>p!=='sklady').map(p=>[p,passages(n,textsOf(p))]),rest=told.filter(([,s])=>!s.length).map(([p])=>p);
 return `<section class="wrap content sources"><a class="back" href="#osoby">← Indeks osób</a>
 ${section(own.length?'Miejsca na podium w barwach MRKS • '+own.length:'Indeks osób',full)}
 ${own.length?`<div class="medals">${medalList(own,n)}</div>`:''}
 ${leagueRecord(full)}
 ${told.some(([,s])=>s.length)?`${own.length?'<h2 class="gap">W kronice</h2>':''}<div class="told">${told.filter(([,s])=>s.length).map(([p,s])=>`<section><div><span class="meta">${esc(whenOf(p)||kinds[key(p)])}</span><a class="more" href="#${p}">${esc(titleOf(p))}&nbsp;${arrow}</a></div><div>${s.map(para).join('')}</div></section>`).join('')}</div>`:''}
 ${rest.length?`<div class="mentions"><span class="meta">Nazwisko jest też tutaj</span>${mentions(rest)}</div>`:''}
 ${told.some(([,s])=>s.length)?'<p class="note">Te fragmenty wybrał program, który szukał w kronice nazwiska. Pełny opis znajdziesz w&nbsp;rozdziałach.</p>':''}
 ${quote('osoby/'+n,full)}
 <p class="note">Widzisz błąd w nazwisku albo wyniku? ${link('https://www.mrks.pl/kontakt/','Napisz do klubu','more')}. Podaj, skąd znasz poprawną wersję.</p>
 <a class="related" href="#pytania"><span class="meta">Kwerenda</span>Masz zdjęcie albo wspomnienie o tej osobie?&nbsp;${arrow}</a></section>`;
}
main.addEventListener('click',async e=>{
 const b=e.target.closest('[data-copy]');if(!b)return;
 const p=b.closest('details,.share').querySelector('p');
 try{await navigator.clipboard.writeText(p.textContent);b.textContent='Skopiowano';}
 catch{getSelection().selectAllChildren(p);b.textContent='Zaznaczono, skopiuj ręcznie';}
});
main.addEventListener('click',async e=>{
 const b=e.target.closest('[data-send]');if(!b)return;
 const url=b.dataset.send;
 if(navigator.share)try{return await navigator.share({title:main.querySelector('h1').textContent,url});}catch(x){if(x.name==='AbortError')return;}
 try{await navigator.clipboard.writeText(url);b.textContent='Skopiowano link';}
 catch{let p=b.parentNode.querySelector('p');if(!p){p=document.createElement('p');p.textContent=url;b.before(p);}getSelection().selectAllChildren(p);b.textContent='Zaznaczono, skopiuj ręcznie';}
});
// Osoby z jednego rozdziału, w kolejności alfabetycznej.
function cast(path){
 const list=D.people.map(([n,paths],i)=>[n,paths,i+1]).filter(p=>p[1].includes(path)).sort((a,b)=>a[0].localeCompare(b[0],'pl'));
 return list.length?`<details class="quote cast"><summary>Osoby w tym rozdziale • ${list.length}</summary><p class="mentions">${list.map(([n,,i])=>`<a href="#osoby/${i}">${esc(fullName(n))}</a>`).join('')}</p></details>`:'';
}
function calendar(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>${section('1953–2026','Kalendarium')}<p class="note"><a class="more" href="#dzien">Kartka z kalendarza&nbsp;${arrow}</a> pokazuje mecze, wydarzenia i gazety z wybranego dnia.</p>
 <ol class="calendar">${D.calendar.map(([when,what,path])=>`<li><b>${when}</b><p>${cite(what)}</p><a href="#${path}" title="${esc(titleOf(path))}">${kinds[path.split('/')[0]]} ${path.split('/')[1]||''}&nbsp;${arrow}</a></li>`).join('')}</ol></section>`;
}
// Lata bez danych też pokazujemy. Lukę liczymy z kolejnych sezonów.
const seasonName=y=>y+'/'+(y===1999?'2000':pad((y+1)%100));
function seasonRows(){
 const known=new Map(D.seasons.map(s=>[+s[0].slice(0,4),s])),rows=[];
 const first=+D.seasons[0][0].slice(0,4),last=+D.seasons[D.seasons.length-1][0].slice(0,4);
 for(let y=first,gap=y;y<=last;y++){
  if(known.has(y)){rows.push(known.get(y));gap=y+1;}
  else if(known.has(y+1))rows.push([gap===y?seasonName(y):seasonName(gap)+'–'+seasonName(y)]);
 }
 return rows;
}
// Szczebel liczymy od najwyższej ligi w kraju. Wiosną 1993 roku o tytuł mistrza Polski grano jeszcze w I lidze,
// a w kwietniu 1994 roku „Dziennik Bałtycki” pisał już o meczach ekstraklasy. Sezon 1993/94 jest pierwszym z nowymi nazwami.
const renamed=1993;
const ladder=y=>y<renamed?['I liga','II liga','liga międzywojewódzka']:['ekstraklasa','I liga','II liga','III liga'];
// Źródło mówi wprost, że drużyny seniorów w tabeli nie było. To co innego niż brak danych.
const absent=new Set(['1965/66 mężczyźni']);
const squads=['kobiety','mężczyźni'];
const running=s=>/Sezon trwa/.test(s[1]+s[2]);
function standing(row,t){
 const cell=row?.[t+1];
 if(!cell)return {kind:'gap'};
 const [league,text]=cell.split('|'),level=ladder(+row[0].slice(0,4)).indexOf(league);
 return {kind:absent.has(row[0]+' '+squads[t])?'none':level<0?'open':'level',level,league,text:clean(text)};
}
const glyph=(kind,t,x,y)=>kind==='none'?`<path class="cross" d="M${x-4} ${y-4}l8 8m0-8l-8 8"/>`
 :t?`<rect class="m ${kind}" x="${x-4.5}" y="${y-4.5}" width="9" height="9"/>`:`<circle class="w ${kind}" cx="${x}" cy="${y}" r="5"/>`;
// tall to układ na telefon: czas biegnie w dół, szczeble są kolumnami.
function levelChart(tall,chosen){
 const known=new Map(D.seasons.filter(s=>!running(s)).map(s=>[+s[0].slice(0,4),s]));
 const years=[...known.keys()],first=Math.min(...years),count=Math.max(...years)-first+1;
 const state=[0,1].map(t=>Array.from({length:count},(_,i)=>standing(known.get(first+i),t)));
 const depth=Math.max(3,...state.flat().map(s=>s.kind==='level'?s.level+1:0));
 const step=tall?14:12.2,lane=tall?(depth>3?25:31):30,start=tall?142:150;
 const width=(depth+1)*lane+6,panel=tall?width+12:width+46,offset=tall?54:36;
 const at=i=>start+(i+.5)*step;
 const across=(t,n)=>offset+t*panel+(n+.5)*lane+(n===depth?6:0);
 const pos=(t,n,i)=>(tall?[across(t,n),at(i)]:[at(i),across(t,n)]).map(v=>+v.toFixed(2));
 const box=(from,len,a,b,cls,extra='')=>{const [x,y,w,h]=(tall?[a,start+from*step,b,len*step]:[start+from*step,a,len*step,b]).map(v=>+v.toFixed(2));return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`;};
 const label=(x,y,s,cls='',turn=0,anchor='start')=>`<text class="${cls}" ${turn?`transform="translate(${x} ${y}) rotate(-90)"`:`x="${x}" y="${y}"`} text-anchor="${anchor}">${s}</text>`;
 const id='luka'+(tall?'T':'S'),end=start+count*step;
 const W=tall?offset+2*panel-10:end+22,H=tall?end+6:offset+2*panel-10;
 // Sezony, z których nie znamy żadnej drużyny. Tu wypisujemy nowe nazwy lig.
 const blank=state[0].map((s,i)=>s.kind==='gap'&&state[1][i].kind==='gap');
 let hi=renamed-first;while(blank[hi+1])hi++;
 let lo=renamed-first;while(blank[lo-1])lo--;
 // Gdy luka się zwęzi po dopisaniu sezonów, nowe nazwy przechodzą za ostatni sezon.
 const inside=blank[renamed-first]&&hi-lo>4;
 let back='',out='',links='';
 for(let i=0;i<count;i++)if((first+i)%5===0){
  back+=tall?`<path class="grid" d="M${offset-4} ${at(i)}H${W-2}"/>`+label(offset-9,at(i)+4.5,seasonName(first+i),'tick',0,'end')
   :`<path class="grid" d="M${at(i)} ${offset}V${H-24}"/>`+label(at(i),H-5,seasonName(first+i),'tick',0,'middle');
 }
 for(const t of [0,1]){
  const top=offset+t*panel;
  out+=tall?glyph('level',t,top+7,13)+label(top+18,19,['Kobiety','Mężczyźni'][t],'team'):glyph('level',t,7,top-15)+label(20,top-9,['Kobiety','Mężczyźni'][t],'team');
  for(let from=0;from<count;from++)if(state[t][from].kind==='gap'){
   let to=from;while(state[t][to+1]?.kind==='gap')to++;
   back+=box(from,to-from+1,top,width,'gap',`fill="url(#${id})"`);
   if(to-from>11){const m=(at(from)+at(to))/2,c=top+width/2;
    out+=tall?`<rect class="plain" x="${c-38}" y="${m-11}" width="76" height="22"/>`+label(c,m+5,'brak danych','',0,'middle'):`<rect class="plain" x="${m-46}" y="${c-13}" width="92" height="26"/>`+label(m,c+5,'brak danych','',0,'middle');}
   from=to;
  }
  for(let n=0;n<=depth;n++){
   const [x,y]=pos(t,n,0),unknown=n===depth;
   back+=tall?`<path class="rail" d="M${x} ${start}V${end}"/>`:`<path class="rail" d="M${start} ${y}H${end}"/>`;
   const names=unknown?['bez szczebla']:[(ladder(first)[n]||'').replace('liga m','m'),ladder(renamed)[n]];
   if(names[0])out+=tall?label(x+4.5,start-7,names[0],unknown?'soft':'',1):label(start-9,y+5,names[0],unknown?'soft':'',0,'end');
   if(names[1]&&!inside)out+=tall?label(x+4.5,end+8,names[1],'',1,'end'):label(end+9,y+5,names[1]);
   else if(names[1]){
    const m=(at(lo)+at(hi))/2,len=(hi-lo+1)*step-6;
    out+=tall?`<rect class="plain" x="${x-9}" y="${m-len/2}" width="18" height="${len}"/>`+label(x+4.5,m,names[1],'',1,'middle')
     :`<rect class="plain" x="${m-len/2}" y="${y-10}" width="${len}" height="20"/>`+label(m,y+5,names[1],'',0,'middle');
   }
  }
  // Linia łączy tylko sąsiednie sezony o znanym szczeblu.
  const linked=state[t].map((s,i)=>s.kind==='level'?`${state[t][i-1]?.kind==='level'?'L':'M'}${pos(t,s.level,i).join(' ')}`:'').join('');
  out+=`<path class="${t?'m':'w'} run" d="${linked}"/>`;
  state[t].forEach((s,i)=>{if(s.kind!=='gap')out+=glyph(s.kind,t,...pos(t,s.kind==='level'?s.level:depth,i));});
 }
 const cursor=known.has(chosen)?chosen:years[0];
 for(const y of years){
  const i=y-first,name=known.get(y)[0];
  const says=[0,1].map(t=>{const s=state[t][i];return `${['Kobiety','Mężczyźni'][t]}: ${s.kind==='gap'?'brak danych':s.kind==='level'?`${s.league}, ${s.level+1}. szczebel. ${s.text}`:s.kind==='open'?`${s.league||'liga nieznana'}. ${s.text}`:s.text}`.trim();});
  links+=`<a href="#sezony/${y}" data-year="${y}" tabindex="${y===cursor?0:-1}" ${y===chosen?'aria-current="true"':''} aria-label="${esc(`Sezon ${name}. ${says.join(' ')}`)}">${box(i,1,tall?2:offset-4,tall?W-4:2*panel-34,'hit')}</a>`;
 }
 return `<svg class="${tall?'tall':'wide'}" viewBox="0 0 ${+(W+(tall||inside?0:82)).toFixed(1)} ${+(H+(tall&&!inside?78:0)).toFixed(1)}" role="group" aria-label="Wykres szczebli rozgrywek" aria-describedby="wykres-opis">
 <defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" class="hatch"/></pattern></defs>
 <g aria-hidden="true">${back}${out}</g>${links}</svg>`;
}
function levelFigure(chosen){
 const top=t=>D.seasons.filter(s=>!running(s)&&standing(s,t).level===0).map(s=>s[0]).join(', ').replace(/, ([^,]*)$/,' i $1');
 const key=(kind,text)=>`<li><svg viewBox="0 0 34 14" aria-hidden="true">${kind==='gap'?'<rect class="gap" x=".5" y=".5" width="33" height="13" fill="url(#lukaK)"/>':kind==='none'?glyph('none',1,17,7):glyph(kind,0,9,7)+glyph(kind,1,25,7)}</svg>${text}</li>`;
 return `<figure class="chart" aria-labelledby="wykres-tytul"><h2 id="wykres-tytul">Na jakim szczeblu grały drużyny</h2>
 <p id="wykres-opis">${tidy(`W najwyższej lidze kobiety grały w sezonach ${top(0)}, a mężczyźni w sezonach ${top(1)}. Od sezonu 1993/94 zmieniają się nazwy, bo nad I ligą jest już ekstraklasa.`)}</p>
 <svg width="0" height="0" class="defs" aria-hidden="true"><pattern id="lukaK" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" class="hatch"/></pattern></svg>
 <div class="plot">${levelChart(false,chosen)}${levelChart(true,chosen)}<div class="tip" hidden></div></div>
 <figcaption><ul>${key('gap','nie znamy ligi ani miejsca')}${key('open','klasa A albo nieznana liga')}${key('none','bez drużyny seniorów w lidze okręgowej')}</ul>
 <p class="hint">Wybierz sezon, a przejdziesz do wiersza w tabeli.<span> Na klawiaturze zmieniasz sezon strzałkami.</span></p>
 <p class="hint">${tidy('W marcu 1993 roku „Dziennik Bałtycki” pisał o walce o mistrzostwo Polski w I lidze, a w kwietniu 1994 roku już o ekstraklasie.')}</p></figcaption></figure>`;
}
const team=(cell,who)=>{
 const [league,text]=cell.split('|');
 return `<td data-team="${who}">${cell?`${league?`<b class="tier ${league==='ekstraklasa'?'top':''}">${tidy(league)}</b>`:''}<span${text[0]==='['?' class="only"':''}>${cite(text)}</span>`:'<span class="none">brak danych</span>'}</td>`;
};
const played=new Map();D.matches.forEach(r=>played.set(r[0],(played.get(r[0])||0)+1));
function seasons(chosen){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section(D.seasons[0][0]+' – '+D.seasons[D.seasons.length-1][0],'Sezon po sezonie','Sprawdź, w jakiej lidze grały pierwsze drużyny kobiet i mężczyzn oraz które miejsca zajęły. Wpisujemy tylko to, co potwierdza źródło. Zaznaczamy też luki, bo pokazują, czego jeszcze szukamy.')}
 ${levelFigure(chosen)}
 <div class="table years"><table><thead><tr><th scope="col">Sezon</th><th scope="col">Kobiety</th><th scope="col">Mężczyźni</th></tr></thead><tbody>
 ${seasonRows().map(([s,w,m,n])=>n?`<tr id="r${s.slice(0,4)}" tabindex="-1"${chosen===+s.slice(0,4)?' class="selected"':''}><th scope="row"><a href="#sezon/${s.slice(0,4)}" title="Liga, mecze i prasa z tego sezonu">${s}</a>${played.has(s)?`<a class="played" href="#mecze/${s.slice(0,4)}">${games(played.get(s))}</a>`:''}</th>${team(w,'Kobiety')}${team(m,'Mężczyźni')}</tr>`
  :`<tr class="gapRow"><th scope="row">${s.replace('–','–<wbr>')}</th><td colspan="2">Nie znamy ligi ani miejsca</td></tr>`).join('')}
 </tbody></table></div>
 <p class="note">Bilans meczów kobiet od sezonu 2013/14 podajemy w <a class="more" href="#kronika/14">rozdziale 14</a>.</p>
 <p class="note">${cite(D.seasonNote)}</p>
 ${mistake}${quote('sezony','Sezon po sezonie')}${sheet('sezony','sezonów')}
 <a class="related" href="#mecze"><span class="meta">Wyniki i rywale</span>Mecz po meczu&nbsp;${arrow}</a>
 <a class="related" href="#roczniki"><span class="meta">Prasa</span>Zobacz, których roczników jeszcze nie sprawdziliśmy&nbsp;${arrow}</a>
 <a class="related" href="#pytania"><span class="meta">Kwerenda</span>Masz tabelę, dyplom albo protokół z brakujących lat?&nbsp;${arrow}</a></section>`;
}
// Ile meczów ligowych znamy. Liczbę wszystkich podajemy tylko wtedy, gdy wynika z tabeli albo mamy komplet.
function known(name,q){
 const row=D.full.find(r=>r[0]===name&&r[1]===q);if(!row)return null;
 const league=D.seasons.find(s=>s[0]===name)[q==='k'?1:2].split('|')[0];
 const set=D.matches.filter(r=>r[0]===name&&r[2]===q&&(r[6]===league||r[6].startsWith(league+', '))&&!/anulowany/.test(r[8]));
 return {have:set.length,all:row[2],ref:row[3],set};
}
function covered(name){
 const text=['k','m'].map(q=>{
  const s=known(name,q);if(!s)return '';
  const who=q==='k'?'kobiet':'mężczyzn';
  if(s.have===s.all)return `Mecze ligowe ${who} mamy w komplecie, jest ich ${s.all}.`;
  // Każdy grał z każdym tyle samo razy, więc wiadomo, z kim brakuje wyniku.
  const sum=new Map();s.set.forEach(r=>sum.set(r[3],(sum.get(r[3])||0)+1));
  const each=s.all/sum.size,lack=Number.isInteger(each)&&each%2===0?[...sum].filter(([,n])=>n<each).map(([t,n])=>`${t} (${each-n})`).join(', '):'';
  return `Znamy ${s.have} z ${s.all} meczów ligowych ${who}.${s.ref?`[${s.ref}]`:''}${lack?` W nawiasach podajemy, ilu wyników brakuje: ${lack}.`:''}`;
 }).filter(Boolean);
 return text.length?`<p class="note covered">${text.map(cite).join('<br>')}</p>`:'';
}
// Źródła, z których w tabeli sezonów i wykazie meczów korzysta tylko jeden sezon.
const seasonRefs=(()=>{let map;return()=>{
 if(map)return map;map=new Map();
 const add=(list,name)=>list.forEach(r=>map.set(r,!map.has(r)||map.get(r)===name?name:''));
 D.seasons.forEach(([name,w,m])=>add(refsIn(w+m),name));
 D.matches.forEach(r=>add(r[7].split(','),r[0]));
 return map;
};})();
const refsIn=text=>[...text.matchAll(/\[([\d,]+)\]/g)].flatMap(m=>m[1].split(','));
// Wszystko o jednym sezonie. Medale mają w danych sam rok, dlatego pokazujemy oba lata.
function season(y){
 const at=D.seasons.findIndex(s=>+s[0].slice(0,4)===y);if(at<0)return '';
 const [name,w,m,n]=D.seasons[at],rows=D.matches.filter(r=>r[0]===name),squad=D.lineups.filter(r=>r[0]===name),won=D.medals.filter(r=>+r[0]===y||+r[0]===y+1);
 const own=seasonRefs(),near=t=>{const years=t.match(/(?<!\d)(?:19|20)\d\d(?!\d)/g);return !years||years.some(x=>+x===y||+x===y+1);};
 const told=D.chapters.map((c,i)=>[i+1,c.body.filter(t=>t.includes(name)||near(t)&&refsIn(t).some(r=>own.get(r)===name))]).filter(([,t])=>t.length);
 const press=archiveIndex.filter(r=>r.order>=y*1e4+700&&r.order<(y+1)*1e4+700&&r.order%1e4>=100).sort((a,b)=>a.order-b.order);
 const step=(s,t)=>s?`<a href="#sezon/${s[0].slice(0,4)}"><small>${t}</small>${s[0]}</a>`:`<a href="#sezony"><small>${t}</small>Wszystkie sezony</a>`;
 return `<section class="wrap content sources"><a class="back" href="#sezony">← Sezon po sezonie</a>
 ${section('Drużyny, wyniki i prasa','Sezon '+name)}
 <div class="table years"><table><thead><tr><th scope="col">Kobiety</th><th scope="col">Mężczyźni</th></tr></thead><tbody><tr>${team(w,'Kobiety')}${team(m,'Mężczyźni')}</tr></tbody></table></div>
 ${rows.length?`<h2 class="gap">Mecze</h2><p class="note">${games(rows.length)} • ${balance(rows)}. Wpisujemy spotkania potwierdzone w źródłach.</p>${covered(name)}<div class="medals games season"><div>${squadLists(rows)}</div></div>`:''}
 ${squad.length?`<h2 class="gap">Skład</h2>${squad.map(([,q,league,ref,url,list])=>`${scoreTable([squadName(q)+', '+league,'Wygrane','Przegrane','Skuteczność'],list.map(([p,a,b])=>[personLink(p),a,b,share(a,b)]),squadName(q)+', '+league)}<p class="note">Pojedynki singlowe. ${proof(ref)} ${link(url,'Ranking ligowy','more')}</p>`).join('')}`:''}
 ${told.length?`<h2 class="gap">W kronice</h2><div class="told">${told.map(([i,t])=>`<section><div><span class="meta">Rozdział ${i}</span><a class="more" href="#kronika/${i}">${esc(D.chapters[i-1].title)}&nbsp;${arrow}</a></div><div>${t.map(para).join('')}</div></section>`).join('')}</div>`:''}
 ${press.length?`<aside class="archive-cross"><h2>W prasie</h2>${press.map(r=>`<a href="#archiwum/${r.id}"><span class="meta">${esc(r.date)}</span><span>${tidy(r.lead)}&nbsp;${arrow}</span></a>`).join('')}</aside>`:''}
 ${won.length?`<h2 class="gap">Medale z lat ${y} i ${y+1}</h2><p class="note">Przy medalach zapisaliśmy rok zawodów. Część mogła przypaść na sąsiedni sezon.</p><div class="medals">${medalList(won)}</div>`:''}
 ${send('sezon/'+y,'sezonu')}${mistake}
 <a class="related" href="#kronika/${n}"><span class="meta">Kronika</span>${esc(D.chapters[n-1].title)}&nbsp;${arrow}</a>
 <nav class="pager" aria-label="Poprzedni i następny sezon">${step(D.seasons[at-1],'← Wcześniej')}${step(D.seasons[at+1],'Później →')}</nav></section>`;
}
// Kartka z kalendarza. Adres #dzien/1015 to 15 października.
const monthName=['','stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const dayCode=(m,d)=>m*100+d;
const dayText=n=>n%100+' '+monthName[n/100|0];
const dayPath=n=>'dzien/'+String(n).padStart(4,'0');
const diary=(()=>{let map;return()=>{
 if(map)return map;
 map=new Map();
 const put=(n,kind,item)=>{if(!map.has(n))map.set(n,{events:[],games:[],press:[]});map.get(n)[kind].push(item);};
 D.calendar.forEach(r=>{const m=r[0].match(/^(\d+) ([IVX]+) (\d{4})$/);if(m)put(dayCode(roman.indexOf(m[2]),+m[1]),'events',[+m[3],r]);});
 D.matches.forEach(r=>{const m=r[1].match(/^(\d{4})-(\d\d)-(\d\d)$/);if(m)put(dayCode(+m[2],+m[3]),'games',[+m[1],r]);});
 archiveIndex.forEach(r=>{if(r.year&&r.order%100)put(r.order%1e4,'press',[r.year,r]);});
 for(const s of map.values())for(const k in s)s[k].sort((a,b)=>a[0]-b[0]);
 return map;
};})();
const diaryDays=()=>[...diary().keys()].sort((a,b)=>a-b);
const nextDay=(n,step)=>{const all=diaryDays(),at=step>0?all.find(x=>x>n):all.findLast(x=>x<n);return at||(step>0?all[0]:all[all.length-1]);};
const today=()=>{const t=new Date();return dayCode(t.getMonth()+1,t.getDate());};
// Gdy pod dzisiejszą datą nic nie ma, pokazujemy najbliższą następną.
const openDay=()=>diary().has(today())?today():nextDay(today(),1);
const side=r=>r[0]<'1969/70'?'Motława':'MRKS';
const sheetOf=n=>`<span class="tear" aria-hidden="true"><small>${monthName[n/100|0]}</small><b>${n%100}</b></span>`;
function leaf(){
 const n=openDay(),s=diary().get(n);
 const lines=[...s.events.map(([y,r])=>[y,clean(r[1])]),...s.games.map(([y,r])=>[y,`${side(r)} – ${r[3]} ${r[5]}, ${squadName(r[2]).toLowerCase()}, ${r[6]}`]),...s.press.map(([y,r])=>[y,`${r.journal==='Inne'?'Gazeta':'„'+r.journal+'”'}. ${r.lead}`])].slice(0,3).sort((a,b)=>a[0]-b[0]);
 return `<section class="wrap leaf">${sheetOf(n)}<div><span class="meta">${n===today()?'Tego dnia':'Najbliższa kartka'}</span><h2>${dayText(n)}</h2>
 <ul>${lines.map(([y,t])=>`<li><b>${y}</b><span>${tidy(t)}</span></li>`).join('')}</ul>
 <a class="more" href="#${dayPath(n)}">Zobacz wszystko z ${dayText(n)}&nbsp;${arrow}</a></div></section>`;
}
function day(n){
 const m=n/100|0,d=n%100;if(m<1||m>12||d<1||d>new Date(2028,m,0).getDate())return '';
 const s=diary().get(n)||{events:[],games:[],press:[]},back=nextDay(n,-1),next=nextDay(n,1),some=s.events.length+s.games.length+s.press.length;
 const pick=(name,label,list,on)=>`<label>${label}<select data-day="${name}">${list.map(([v,t])=>`<option value="${v}"${v===on?' selected':''}>${t}</option>`).join('')}</select></label>`;
 return `<section class="wrap content sources"><a class="back" href="#kalendarium">← Kalendarium</a>
 ${section('Kartka z kalendarza',dayText(n),some?'':'Pod tą datą nie mamy meczu, wydarzenia ani artykułu. Zajrzyj na sąsiednią kartkę albo wybierz inny dzień.')}
 <form class="seek" aria-label="Wybierz dzień">${pick('d','Dzień',Array.from({length:31},(_,i)=>[i+1,i+1]),d)}${pick('m','Miesiąc',monthName.slice(1).map((t,i)=>[i+1,t]),m)}</form>
 ${s.events.length?`<h2 class="gap">Wydarzenia</h2><ol class="calendar">${s.events.map(([y,r])=>`<li><b>${y}</b><p>${cite(r[1])}</p><a href="#${r[2]}" title="${esc(titleOf(r[2]))}">${kinds[key(r[2])]} ${r[2].split('/')[1]||''}&nbsp;${arrow}</a></li>`).join('')}</ol>`:''}
 ${s.games.length?`<h2 class="gap">Mecze</h2><div class="medals games">${[...new Set(s.games.map(g=>g[0]))].map(y=>`<section class="year"><h2><a href="#sezon/${s.games.find(g=>g[0]===y)[1][0].slice(0,4)}" title="Sezon ${s.games.find(g=>g[0]===y)[1][0]}">${y}</a></h2><div>${squadLists(s.games.filter(g=>g[0]===y).map(g=>g[1]))}</div></section>`).join('')}</div>`:''}
 ${s.press.length?`<aside class="archive-cross"><h2>W gazetach z tego dnia</h2>${s.press.map(([y,r])=>`<a href="#archiwum/${r.id}"><span class="meta">${y}</span><span>${tidy(r.lead)}&nbsp;${arrow}</span></a>`).join('')}</aside>`:''}
 <p class="note">Zebraliśmy tu tylko wpisy z pełną datą. Przy części meczów znamy sam miesiąc albo dzień wydania gazety.</p>
 <nav class="pager" aria-label="Poprzednia i następna kartka"><a href="#${dayPath(back)}"><small>← Wcześniej</small>${dayText(back)}</a><a href="#${dayPath(next)}"><small>Później →</small>${dayText(next)}</a></nav></section>`;
}
main.addEventListener('change',e=>{
 if(!e.target.matches('[data-day]'))return;
 const v=k=>+main.querySelector(`[data-day="${k}"]`).value;
 // 31 lutego zamieniamy na ostatni dzień miesiąca.
 const m=v('m'),d=Math.min(v('d'),new Date(2028,m,0).getDate());
 const field=e.target.dataset.day;addEventListener('hashchange',()=>main.querySelector(`[data-day="${field}"]`)?.focus({preventScroll:true}),{once:true});
 keep();leaving=true;location.hash=dayPath(dayCode(m,d));
});
main.addEventListener('submit',e=>{if(e.target.matches('.seek'))e.preventDefault();});
// Mapa: linia brzegu i kolej z OpenStreetMap, punkty w kolejności listy pod rysunkiem.
function placesMap(){
 const {size:[w,h],water,rail}=D.map,names=[[516,36,'Zatoka Gdańska','sea'],[600,222,'Nowy Port'],[100,255,'Zaspa'],[175,560,'Wrzeszcz'],[588,660,'Ostrów'],[392,846,'Śródmieście']];
 return `<figure class="sitemap" aria-labelledby="mapa-tytul"><h2 id="mapa-tytul">Miejsca na mapie</h2>
 <div class="cols"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Mapa Gdańska od Zaspy i Nowego Portu po Śródmieście. Sześć ponumerowanych punktów opisuje lista pod rysunkiem.">
 <path class="water" fill-rule="evenodd" d="${water}"/><path class="rail" d="${rail}"/>
 ${names.map(([x,y,t,c])=>`<text x="${x}" y="${y}"${c?` class="${c}"`:''}>${t}</text>`).join('')}
 ${D.places.map(([x,y],i)=>`<g class="pin"><circle cx="${x}" cy="${y}" r="27"/><text x="${x}" y="${y+12}">${i+1}</text></g>`).join('')}</svg>
 <ol>${D.places.map(([,,when,name,text])=>`<li><span class="meta">${esc(when)}</span><h3>${esc(name)}</h3>${para(text)}</li>`).join('')}</ol></div>
 <figcaption>${tidy('Punkty stoją według dzisiejszych adresów, a na Ostrowiu i przy Załogowej w przybliżeniu. Linia brzegu i tory też są dzisiejsze.')} Dane mapy: <a href="https://www.openstreetmap.org/copyright">© autorzy OpenStreetMap</a>, ODbL.</figcaption></figure>`;
}
function halls(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Miejsca','Gdzie grała sekcja','Od stoczniowej sali na Ostrowiu przez szkoły do hali na Zaspie. Zebraliśmy to, co o miejscach gry mówią gazety, klub i radiowe wspomnienie.')}
 ${placesMap()}
 <div class="prose">${D.halls.map(([when,name,text,pic])=>`<h2>${esc(name)}</h2><span class="meta">${esc(when)}</span>${text.split('\n').map(para).join('')}${pic?figure(view(pic)):''}`).join('')}</div>
 <a class="related" href="#pytania"><span class="meta">Kwerenda</span>Masz zdjęcie sali albo drużyny z tamtych lat?&nbsp;${arrow}</a>
 <a class="related" href="#zdjecia"><span class="meta">Fotografie</span>Miejsca i ludzie&nbsp;${arrow}</a></article>`;
}
const personRow=p=>`<li><a class="who" href="#osoby/${p.i}">${esc(p.n)}</a><span class="mentions">${mentions(p.paths)}${p.m?`<a class="won" href="#osoby/${p.i}">Medale • ${p.m}</a>`:''}</span></li>`;
const block=(head,list)=>`<section class="year"><h2>${head}</h2><ul>${list.map(personRow).join('')}</ul></section>`;
function personList(byMedals){
 const list=D.people.map(([n,paths],i)=>({n,paths,m:medalsOf(i+1).length,i:i+1})).sort((a,b)=>a.n.localeCompare(b.n,'pl'));
 const by=byMedals?p=>p.m:p=>p.n[0];
 const heads=[...new Set(list.map(by))].filter(Boolean);
 if(byMedals)heads.sort((a,b)=>b-a);
 return heads.map(h=>block(h,list.filter(p=>by(p)===h))).join('');
}
function persons(){
 return `<section class="wrap content sources"><a class="back" href="#ludzie">← Ludzie sekcji</a>
 ${section('Od A do Z','Indeks osób','Zawodnicy, trenerzy, działacze i rywale wymienieni w kronice, przy zdjęciach i w opisach wycinków. Inicjały pozostawiliśmy tam, gdzie gazeta nie podała pełnego imienia.')}
 <div class="filters" role="group" aria-label="Układ indeksu"><button type="button" data-order="" aria-pressed="true">Alfabetycznie</button><button type="button" data-order="m" aria-pressed="false">Według liczby medali</button></div>
 <p class="note" id="order" role="status" hidden>Liczymy miejsca na podium zdobyte w barwach MRKS. Zestawienie sprzed 2018 roku może być niepełne.</p>
 <div class="seek name"><label>Nazwisko<input type="search" id="name" autocomplete="off" spellcheck="false" placeholder="np. Kucharska"></label><p class="note" id="found" role="status"></p></div>
 <nav class="letters" aria-label="Przejdź do litery">${[...new Set(D.people.map(([n])=>n[0]))].sort((a,b)=>a.localeCompare(b,'pl')).map(l=>`<button type="button" data-letter="${l}">${l}</button>`).join('')}</nav>
 <div class="people">${personList()}</div></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-order]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 $('#order').hidden=!b.dataset.order;
 main.querySelector('.people').innerHTML=personList(b.dataset.order);seekName();
});
// Indeks zawęża się w trakcie pisania. Litery alfabetu czyszczą pole, żeby przejście zawsze działało.
function seekName(){
 const ps=patterns(guess($('#name').value)),rows=[...main.querySelectorAll('.people li')];let left=0;
 rows.forEach(r=>{r.hidden=!every(ps,'loose',norm(r.querySelector('.who').textContent));left+=!r.hidden;});
 main.querySelectorAll('.people .year').forEach(s=>{s.hidden=!s.querySelector('li:not([hidden])');});
 main.querySelector('.letters').hidden=!!ps.length;
 $('#found').textContent=!ps.length?'':left?left+' '+plural(left,'osoba','osoby','osób'):'Nie ma takiej osoby w indeksie';
}
main.addEventListener('input',e=>{if(e.target.id==='name'){seekName();keep({name:e.target.value});}});
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-letter]');if(!b)return;
 if($('[data-order=""]').getAttribute('aria-pressed')!=='true')$('[data-order=""]').click();
 const h=[...main.querySelectorAll('.people h2')].find(x=>x.textContent===b.dataset.letter);
 h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'});
});
// Kartki A4 z kodem QR rysuje tools/kartki.cjs.
const sheetOfPaper=(name,text)=>`<a class="more" href="druk/${name}.pdf">${text}</a>`;
function question([q,a,path,mark,seek]){
 const next=D.questions[(D.questions.findIndex(x=>x[3]===mark)+1)%D.questions.length];
 return `<article class="reader"><div class="crumb"><a href="#pytania">← Czego jeszcze nie wiemy</a></div>
 ${section('Szukamy odpowiedzi',q,seek)}
 <div class="prose"><h2>Co już wiemy</h2>${para(a)}<p><a class="more" href="#${path}">${path==='medale'?'Zobacz zestawienie medali':path==='poczatki'?'Sprawdź, co już ustalono':path==='sale'?'Zobacz, gdzie grała sekcja':path==='sezony'?'Zobacz sezon po sezonie':'Przeczytaj rozdział '+path.split('/')[1]}&nbsp;${arrow}</a></p>
 <h2>Jak możesz pomóc</h2><ol>${D.appeal.steps.map(t=>`<li>${tidy(t)}</li>`).join('')}</ol>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div>
 <h2>Znasz kogoś, kto może pamiętać?</h2><p>Wyślij tej osobie pytanie z linkiem. W komunikatorze zobaczy je jeszcze przed otwarciem strony.</p>
 <div class="share"><p>${esc(q)} ${esc(seek)} ${esc(address+'pytania/'+mark+'.html')}</p><button type="button" class="copy" data-copy>Skopiuj wiadomość</button></div>
 <h2>Powieś pytanie w klubie</h2><p>Na kartce A4 jest treść pytania i kod QR, który otwiera tę stronę. ${sheetOfPaper(mark,'Pobierz kartkę do wydruku')}</p></div>
 <a class="related" href="#pytania/${next[3]}"><span class="meta">Następne pytanie</span>${tidy(next[0])}&nbsp;${arrow}</a></article>`;
}
// Wpisy z jednego dnia stoją pod wspólną datą. Tytuł prowadzi do strony, której dotyczy.
const fresh=12;
const logged=list=>[...new Set(list.map(x=>x[0]))].map(day=>`<h2 class="logDay">${esc(day)}</h2><ul class="log">${list.filter(x=>x[0]===day).map(([,title,what,path])=>`<li><h3><a href="#${path}">${tidy(title)}&nbsp;${arrow}</a></h3>${para(what)}</li>`).join('')}</ul>`).join('');
function news(){
 return `<section class="wrap content sources"><a class="back" href="#start">← Strona główna</a>
 ${section('Uzupełnienia i poprawki','Co nowego w kronice','Zapisujemy, co się zmieniło, i podajemy źródła.')}
 ${logged(D.news.slice(0,fresh))}
 <details class="older"><summary>Starsze wpisy (${D.news.length-fresh})</summary>${logged(D.news.slice(fresh))}</details></section>`;
}
function questions(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Kwerenda trwa','Czego jeszcze nie wiemy','Odpowiedzi na te pytania nie znaleźliśmy dotąd ani w gazetach, ani w sprawozdaniach klubu. Może pomóc rodzinny album, legitymacja albo czyjaś pamięć. Każde pytanie ma własną stronę. Link do niej możesz wysłać komuś, kto pamięta tamte lata.')}
 <div class="prose"><h2>Masz zdjęcie lub dokument?</h2><p>Zgłoś się do klubu. Przy fotografii zapisz nazwiska, przybliżoną datę i autora. Dodaj, czy zgadzasz się na publikację. Oryginał zachowaj. Na początek wystarczy skan albo zdjęcie zrobione telefonem.</p>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div>
 <p>Możesz też powiesić w klubie ${sheetOfPaper('kronika','kartkę z kodem QR do kroniki')}. Kartkę z jednym pytaniem pobierzesz na jego stronie.</p>
 ${D.questions.map(([q,,,mark,seek])=>`<h2 class="asks"><a href="#pytania/${mark}">${tidy(q)}&nbsp;${arrow}</a></h2>${para(seek)}`).join('')}</div></article>`;
}
const routes = {
 medale:[medals,human,D.people.length],kalendarium:[calendar],sezony:[seasons,seasons,2100],sezon:[seasons,season,2100],sale:[halls],mecze:[results,results,2100],sklady:[lineups],rekordy:[records],slowniczek:[glossary],trenerzy:[staff],quiz:[quiz],'opis':[about],osoby:[persons,human,D.people.length],pytania:[questions],skrot:[brief],apel:[()=>asked('motlawa-1965')?question(asked('motlawa-1965')):questions()],nowosci:[news],dzien:[()=>day(openDay()),day,1231],
 start:[home],kronika:[chapters,chapter,D.chapters.length],ludzie:[people,person,D.photos.length],
 zdjecia:[gallery,gallery,views.length],prasa:[press,paper,D.papers.length],zrodla:[sources,sources,D.sources.length-1],
 archiwum:[pressArchive,archiveDetail,D.sources.length-1],roczniki:[issues],poczatki:[origins]
};
const menu=$('.menu'), nav=$('#nav');
function closeNav(){
 menu.setAttribute('aria-expanded','false');
 nav.classList.remove('open');
}
// Końcówka po numerze, np. przecinek doklejony przez komunikator, nie psuje adresu.
const parse=hash=>{const [,k,id,rest]=hash.replace(/%2F/gi,'/').match(/^#?([a-z]*)(?:\/(\d+)(?![a-z\d]))?(.*)/i);return [k.toLowerCase(),id,rest];};
let started=false;
function route(){
 closeNav();
 document.documentElement.classList.remove('deep'); // index.html ma wpisany początek strony głównej, ukryty przy innych adresach
 document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 const [key,id,rest]=parse(location.hash);
 if((key==='tresc'||key==='gora') && main.querySelector('h1'))return;
 const k=Object.keys(routes).includes(key)?key:'start';
 const [page,detail,max]=routes[k];
 const n=(detail&&Number.isInteger(+id)&&+id>0&&+id<=max)?+id:0;
 const foe=k==='mecze'&&!n&&rivals.get(slug(rest));
 const ask=k==='pytania'&&asked(slug(rest));
 const body=n?detail(n):ask?question(ask):'';
 main.innerHTML=body||page();
 if(key&&k!==key&&key!=='tresc'&&key!=='gora'||id&&!body||!id&&!foe&&!ask&&/[^/]/.test(rest))main.insertAdjacentHTML('afterbegin','<p class="wrap lost">Nie ma strony o takim adresie. Skorzystaj z tej albo z wyszukiwarki.</p>');
 document.title=(foe?foe+' • ':'')+(k==='start'?'Od Motławy do MRKS • Tenis stołowy w Gdańsku':main.querySelector('h1').textContent+' • MRKS Gdańsk');
 nav.querySelectorAll('a').forEach(a=>{
  const active=({poczatki:'kronika',skrot:'kronika',kalendarium:'kronika',sezony:'kronika',sezon:'kronika',mecze:'kronika',sklady:'kronika',rekordy:'kronika',slowniczek:'kronika',trenerzy:'kronika',quiz:'kronika',sale:'kronika',dzien:'kronika',pytania:'kronika',apel:'kronika',osoby:'ludzie',roczniki:'archiwum',prasa:'archiwum'})[k]||k;
  if(a.hash==='#'+active) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 const was=history.state;leaving=false;
 if(k==='archiwum'&&!n)loadArchive(was?.archive);
 (was?.on||[]).forEach(([k,v])=>main.querySelector(`.filters [data-${k}="${v}"]`)?.click());
 if(foe&&!was?.on)main.querySelector('[data-by="r"]').click();
 if(k==='mecze'&&(foe||was?.rival)){$('#rival').value=was?.rival??foe;seekRival();}
 if(k==='osoby'&&!n&&was?.name){$('#name').value=was.name;seekName();}
 const folds=main.querySelectorAll('.games details');if(was?.open){folds.forEach((d,i)=>{d.open=was.open.includes(i);});if(main.querySelector('[data-unfold]')&&folds.length&&was.open.length===folds.length)unfolded(true);}
 window.scrollTo(0,was?.y||0);if(was)keep();
 if(was?.panel==='search')showSearch(was.query);
 const ref=n?k==='zrodla'?$('#s'+n):k==='zdjecia'?$('#f'+n):k==='sezony'?$('#r'+n):k==='mecze'?$('#m'+n):k==='kronika'&&/^\/\d+/.test(rest)?$('#d'+parseInt(rest.slice(1))):null:foe?$('#w-'+slug(foe)):null;
 main.setAttribute('aria-label',document.title.split(' • ')[0]);
 if(ref){ref.focus({preventScroll:true});if(was?.y===undefined)(foe?$('#count'):ref).scrollIntoView({block:k==='zdjecia'||k==='mecze'||k==='kronika'?'start':'center'});}
 else if(started&&!dialog.open)(was?.at>=0&&main.querySelectorAll('a')[was.at]||main).focus({preventScroll:true}); // przy wejściu na stronę Tab zaczyna od nagłówka
 started=true;
}
// Wykres szczebli: podpowiedź i przechodzenie strzałkami. Te same dane są w tabeli pod wykresem.
const hideTip=()=>{const tip=$('.chart .tip');if(tip)tip.hidden=true;};
function showTip(a){
 const plot=a.closest('.plot'),tip=plot.querySelector('.tip'),row=D.seasons.find(s=>+s[0].slice(0,4)===+a.dataset.year);
 tip.innerHTML=`<b>${row[0]}</b>`+[0,1].map(t=>{const s=standing(row,t);
  return `<p><svg viewBox="0 0 12 12">${glyph('level',t,6,6)}</svg><strong>${s.kind==='gap'?'brak danych':s.kind==='level'?tidy(s.league):s.kind==='open'?'liga nieznana':'bez seniorów w lidze'}</strong>${s.text?` ${tidy(s.text)}`:''}</p>`;}).join('');
 tip.hidden=false;
 const p=plot.getBoundingClientRect(),r=a.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
 const side=r.height>r.width;
 const x=side?(r.right-p.left+10+w<=p.width?r.right-p.left+10:r.left-p.left-10-w):Math.max(0,p.width-w);
 const y=side?6:(r.bottom+8+h<=innerHeight?r.bottom-p.top+8:r.top-p.top-8-h);
 tip.style.left=Math.max(0,x)+'px';tip.style.top=y+'px';
}
const seasonLink=e=>e.target.closest?.('.chart a[data-year]');
main.addEventListener('pointerover',e=>{const a=seasonLink(e);if(e.pointerType==='touch')return;if(a)showTip(a);else hideTip();});
main.addEventListener('pointerleave',hideTip);
main.addEventListener('focusin',e=>{
 const a=seasonLink(e);if(!a?.matches(':focus-visible'))return hideTip();
 // Firefox nie przewija strony do odnośnika w SVG.
 const r=a.getBoundingClientRect();
 if(r.top<0||r.bottom>innerHeight)window.scrollBy(0,(r.top+r.bottom-innerHeight)/2);
 showTip(a);
});
main.addEventListener('focusout',hideTip);
window.addEventListener('resize',hideTip);
main.addEventListener('keydown',e=>{
 const a=seasonLink(e);if(!a)return;
 if(e.key==='Escape')return hideTip();
 const all=[...a.closest('svg').querySelectorAll('a')],i=all.indexOf(a);
 const to={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:all.length-1}[e.key];
 if(to===undefined||e.ctrlKey||e.metaKey||e.altKey)return;
 e.preventDefault();
 const next=all[Math.max(0,Math.min(all.length-1,to))];
 a.tabIndex=-1;next.tabIndex=0;next.focus();
});
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
// Własne przywracanie pozycji, bo treść powstaje dopiero po zmianie adresu.
// Firefox odrzuca zbyt częste zapisy do historii. Bez try zatrzymałby się wtedy cały portal.
try{history.scrollRestoration='manual';}catch{}
// Przy bardzo szybkim przewijaniu Safari i Firefox odmawiają zapisu. Wtedy zostaje poprzednia pozycja.
let leaving=false;
// history.back() działa z opóźnieniem. Do tego czasu odkładamy kolejne okno i przejście.
let backing=false;
const afterBack=f=>window.addEventListener('popstate',f,{once:true});
const keep=more=>{if(!leaving)try{history.replaceState({...history.state,y:window.scrollY,...more},'');}catch{}};
const keepPlace=()=>keep();
window.addEventListener('scrollend',keepPlace);
// Pasek w długim rozdziale, medalach i indeksie osób: nazwa czytanej części, rok albo litera i powrót na górę. To skrót dla myszy i dotyku, klawiatura ma odnośniki .up.
const where=document.createElement('a');where.className='where';where.href='#gora';where.tabIndex=-1;where.setAttribute('aria-hidden','true');
function showPart(){
 const top=getComputedStyle($('header')).position==='sticky'?$('header').offsetHeight:0; // telefon
 const titles=[...main.querySelectorAll('.parts~.prose h2[id]'+(top?',.filters~.medals h2,.letters:not([hidden])~.people .year:not([hidden]) h2':''))];
 const next=titles.findIndex(h=>h.getBoundingClientRect().bottom>top),now=titles[(next<0?titles.length:next)-1];
 const free=now&&(next<0||titles[next].getBoundingClientRect().top>top+76)&&now.parentElement.getBoundingClientRect().bottom>top+120;
 where.hidden=!free;
 if(!free)return;
 if(where.parentElement!==main)main.append(where);
 const box=now.closest('.prose,.medals,.people').getBoundingClientRect(),wide=document.documentElement.clientWidth;
 where.style.cssText=`top:${top}px;padding-left:${box.left}px;padding-right:${wide-box.right}px`;
 where.innerHTML=`<span>${esc(now.textContent)}</span><b>${now.closest('.medals')?'Filtry':now.closest('.people')?'Alfabet':'Spis'} ↑</b>`;
}
let drawing=0;
window.addEventListener('scroll',()=>{drawing||=requestAnimationFrame(()=>{drawing=0;showPart();});},{passive:true});
window.addEventListener('hashchange',route);
window.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!e.target.closest('header'))closeNav();
 if(!a||!a.getAttribute('href')?.startsWith('#')||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(backing){e.preventDefault();afterBack(()=>a.click());return;}
 const used=a.closest('.used'),no=used&&(a.closest('.sourceList>div')?.id.slice(1)||parse(location.hash)[1]);
 if(no)addEventListener('hashchange',()=>{const s=main.querySelector(`sup a[href="#zrodla/${no}"]`);if(!s)return;const shut=s.closest('details');if(shut)shut.open=true;s.scrollIntoView({block:'center'});s.focus({preventScroll:true});},{once:true});
 const who=/^#osoby\/\d/.test(location.hash)&&a.closest('.told,.mentions')&&main.querySelector('h1').textContent;
 if(who)addEventListener('hashchange',()=>showHit(patterns(who))||showHit(patterns(who.split(' ').pop())),{once:true});
 const hit=matches.contains(a)&&!/^#(osoby|ludzie|zdjecia|zrodla|archiwum|mecze\/\d*[a-z])/.test(a.hash)?wanted:null;
 if(hit)addEventListener('hashchange',()=>showHit(hit),{once:true});
 closeNav();if(!$('#search').contains(a))$('#search').close();
 const list=a.hash==='#gora'&&main.contains(a)&&main.querySelector('.parts a,#archive-form input,.letters button,.filters [data-level]');
 if(list){e.preventDefault();list.focus({preventScroll:true});list.scrollIntoView({block:'center'});}
 else if(a.hash==='#gora'||a.hash==='#tresc'){
  e.preventDefault();const el=a.hash==='#gora'?$('.brand'):main;
  el.focus({preventScroll:true});window.scrollTo(0,a.hash==='#gora'?0:main.offsetTop);
 }else if(a.getAttribute('href')===location.hash){try{history.replaceState(null,'');}catch{}route();}else{keep($('#search').contains(a)?{panel:'search',query:q.value}:{at:[...main.querySelectorAll('a')].indexOf(a)});leaving=true;}
});
const viewer=$('#viewer'), zoom=$('.zoom'), img=zoom.querySelector('img');
main.addEventListener('click',e=>{
 const plate=e.target.closest('.plate');if(!plate)return;
 const orig=plate.querySelector('img');
 img.src=orig.src;img.alt=orig.alt;
 $('#credit').textContent=plate.dataset.credit;
 viewer.querySelector('p').textContent=orig.alt;
 enlarge(false);panel('viewer');viewer.showModal();
 zoom.scrollTop=zoom.scrollLeft=0;
});
const enlarge=on=>{zoom.classList.toggle('big',on);zoom.querySelector('button').setAttribute('aria-pressed',String(on));};
// Powiększamy miejsce, które ktoś dotknął. Z klawiatury środek zdjęcia.
zoom.querySelector('button').onclick=e=>{
 const b=e.currentTarget.getBoundingClientRect(),x=e.detail?(e.clientX-b.left)/b.width:.5,y=e.detail?(e.clientY-b.top)/b.height:.5;
 enlarge(!zoom.classList.contains('big'));
 zoom.scrollLeft=x*zoom.scrollWidth-zoom.clientWidth/2;zoom.scrollTop=y*zoom.scrollHeight-zoom.clientHeight/2;
};
// Otwarte okno dostaje własny wpis w historii, żeby „Wstecz” w telefonie zamknęło okno, a nie stronę.
function panel(name){keep();try{history.pushState({y:window.scrollY,on:history.state?.on,open:history.state?.open,rival:history.state?.rival,name:history.state?.name,panel:name},'');}catch{}}
window.addEventListener('popstate',()=>{backing=false;if(!history.state?.panel)document.querySelectorAll('dialog[open]').forEach(d=>d.close());});
main.addEventListener('toggle',e=>{if(e.target.matches('.games details'))keep({open:[...main.querySelectorAll('.games details')].flatMap((d,i)=>d.open?[i]:[])});},true);
main.addEventListener('click',e=>{
 if(e.target.closest('.filters button'))keep({on:[...main.querySelectorAll('.filters [aria-pressed=true]')].map(b=>Object.entries(b.dataset)[0])});
});
document.querySelectorAll('dialog').forEach(d=>{
 d.addEventListener('close',()=>{if(history.state?.panel&&!leaving&&!document.querySelector('dialog[open]')){backing=true;history.back();}});
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',e=>{const b=d.getBoundingClientRect();if(e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close();});
});
const dialog=$('#search'), q=$('#query'), matches=$('#matches');
const norm=s=>s.toLocaleLowerCase('pl').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/[–—/]/g,'-');
// Adres #mecze/luks-chelmno otwiera wszystkie mecze z jednym rywalem. Końcówka powstaje z nazwy w danych.
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const rivals=new Map(D.matches.map(r=>[slug(r[3]),r[3]]));
const index=[];
function entry(path,tag,title,items,also=''){
 const lines=items.map(clean);
 const norms=lines.map(norm);
 index.push({path,tag,title,lines,norms,keys:norm(also),text:norm(tag+' '+title+' '+also)+' '+norms.join(' ')});
}
// Wpisy prasowe korzystają z identyfikatorów bibliografii. Nie zmieniamy historycznych numerów przy dodawaniu materiału.
const archiveCuts=new Map();
D.papers.forEach((p,i)=>p.parts.forEach(([, ,cuts])=>cuts.forEach(([pic,alt,id])=>{
 if(!archiveCuts.has(id))archiveCuts.set(id,[]);
 archiveCuts.get(id).push({pic,alt,num:i+1});
})));
const months=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const archiveIndex=[];
D.sources.forEach((s,id)=>{
 if(!s)return;
 const [label,url]=s;
 const title=label.match(/„([^”]+)”/);
 const journal=label.startsWith('WKKF,')?'Biuletyn WKKF':title&&shelf(label)==='gazety'?title[1]:'';
 if(!journal && !D.pressArchive[id])return;
 const mark=label.match(/\b(?:19|20)\d{2}\b/), year=mark?+mark[0]:0;
 const datePart=label.split('”, ')[1]||label.replace(/^WKKF, /,'');
 const date=year?datePart.split(',')[0]:'nr '+(label.match(/” (\d+)/)?.[1]||'—');
 const [,day,mon]=date.match(/^(\d+)(?:–\d+)? ([IVX]+)/)||[];
 const order=year*10000+Math.max(0,months.indexOf(mon))*100+(+day||0);
 const extra=D.pressArchive[id],cuts=archiveCuts.get(id)||[];
 const loc=label.match(/s\. \d+[s]?(?:–\d+)?/)?.[0]||'Sport trójmiejski';
 const own=label.split(/s\. \d+(?:–\d+)?(?:, PDF \d+| pliku)?[,.]\s|Sport trójmiejski, /).pop().replace(/\.$/,'');
 const lead=extra?.[0]||(id===43?'Ryszard Weisbrodt o początkach kariery Natalii Partyki':id===50?'Ryszard Weisbrodt o turniejach szkolnych':own.charAt(0).toUpperCase()+own.slice(1));
 const desc=extra?.[1]||cuts[0]?.alt||(id===43?'Rozmowę Tomasza Łunkiewicza z Ryszardem Weisbrodtem ilustruje fotografia przy stole. W tle widać tablicę z nazwą MRKS. Brak podpisu identyfikującego wszystkie osoby.':'');
 const gameIndex=D.finals.findIndex(f=>f.refs==='['+id+']');
 const words=norm([label,lead,desc,...cuts.map(c=>D.transcripts[c.pic]),...(D.finals[gameIndex]?.rows.flat()||[])].join(' '));
 archiveIndex.push({id,label,url,journal:journal||'Inne',year,date,order,lead,desc,loc,cuts,words,gameIndex,recent:Boolean(extra)});
});
const archiveById=new Map(archiveIndex.map(r=>[r.id,r]));
const archiveJump=()=>`<a class="related archive-jump" href="#archiwum"><span class="meta">${archiveIndex.length} pozycji</span>Przeszukaj archiwum prasy&nbsp;${arrow}</a>`;
const archiveOptions=values=>values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
function pressArchive(){
 const papers=[...new Set(archiveIndex.map(r=>r.journal))].sort((a,b)=>a.localeCompare(b,'pl'));
 const terms=[...new Set(archiveIndex.filter(r=>r.year).map(r=>Math.floor(r.year/10)*10))].sort();
 return `<section class="wrap content archive">
 <div class="archive-top"><div class="pagehead">
 <span class="meta flag">Gdańsk • Tenis stołowy</span><h1>Archiwum <em>prasy</em></h1>
 <p>Wyniki, nazwiska i historie z gazet oraz biuletynów sportowych. Każdy opis prowadzi do oryginału w bibliotece lub u wydawcy.</p>
 <div class="archive-links"><a href="#prasa">Wycinki z odpisami&nbsp;${arrow}</a><a href="#roczniki">Sprawdzone roczniki&nbsp;${arrow}</a></div>
 </div><a class="paper-stack" href="#archiwum/53" aria-label="Głos Słupski • 1967. Zobacz tabelę Motławy z 25 października">
 <img src="${file('points2.png')}" alt=""><img src="${file('taba.png')}" alt=""><span>Głos Słupski • 1967</span></a></div>
 <div class="archive-features">${[[688,'1973','Dwa złota w Lublinie'],[626,'1994','Awans w Mysłowicach'],[423,'2000','Mistrz Polski pokonany']].map(([n,y,h])=>`<a href="#archiwum/${n}"><span>${y}</span>${h}&nbsp;${arrow}</a>`).join('')}</div>
 <form id="archive-form" role="search" aria-label="Archiwum prasy">
 <div class="archive-controls">
 <label>Szukaj w prasie<input type="search" name="words" placeholder="Nazwisko, klub, rok lub wynik" autocapitalize="off"></label>
 <label>Gazeta lub biuletyn<select name="journal"><option value="">Wszystkie tytuły</option>${archiveOptions(papers)}</select></label>
 <label>Lata<select name="period"><option value="">Wszystkie lata</option>${terms.map(t=>`<option value="${t}">${t}–${t+9}</option>`).join('')}</select></label>
 <label>Kolejność<select name="sort"><option value="added">Ostatnio dodane</option><option value="desc">Od najnowszych</option><option value="asc">Od najstarszych</option></select></label>
 </div>
 <div class="archive-tools"><div><label><input type="checkbox" name="cut"> Z wycinkiem</label><label><input type="checkbox" name="match"> Gra po grze</label></div>
 <button type="reset">Wyczyść filtry</button></div></form>
 <div class="archive-summary"><span class="meta" role="status" id="archive-count"></span><a href="dane/prasa.csv" download>Pobierz katalog CSV ↓</a></div>
 <div id="archive-list"></div><div id="archive-more" class="cta"></div><a class="related" href="#gora">Wróć do filtrów ↑</a></section>`;
}
function archiveDetail(id){
 const r=archiveById.get(id);
 if(!r)return `<article class="reader"><h1>Inne źródło</h1><a class="btn" href="#zrodla/${id}">Zobacz w bibliografii ${arrow}</a></article>`;
 const f=D.finals[r.gameIndex],paths=[...(usedIn.get(id)||[])];
 const dossiers=[
  ['Śladami Motławy',[235,265,441,51,443,56,52,447,448,4,53,57,54,402,505,506,510,511]],
  ['Zawodniczki, zawodnicy i wyniki z lat 1974–1977',[7,6,449,382,454,458,470,450,444,435,437,438,439,456,457,468,469,455,452,442,453,501,502,503,504,507,508,509]],
  ['Medale juniorów i odejścia do AZS, 1976–1981',[469,529,525,528,531,10,527,526,530,532]],
  ['Zawodniczki i wyniki z lat 1987–1992',[513,514,515,516,425,426,427,517,518,385,428,519,520,429,432,521]]
 ];
 const dossier=dossiers.find(([,numbers])=>numbers.includes(id));
 return `<article class="reader archive-item"><a class="back" href="#archiwum">← Archiwum prasy</a>
 ${section(esc(r.journal)+' • '+esc(r.date),r.lead,r.desc)}
 <p class="archive-bib">${tidy(r.label)}</p>
 <div class="archive-links">${link(r.url,'Otwórz oryginał','btn')}<a href="#zrodla/${id}">Źródło ${id} ${arrow}</a></div>
 ${f?scoreboard(f,r.gameIndex)+table(f.rows,f.caption,f.refs):''}
 ${r.cuts.map(({pic,alt,num})=>`<figure class="arch-cut">${imageButton(pic,alt,D.pressCap[id])}<figcaption>${tidy(alt)} ${transcript(pic)}<a class="more" href="#prasa/${num}">Opracowanie wycinka&nbsp;${arrow}</a></figcaption></figure>`).join('')}
 ${paths.length?`<p class="used"><span class="meta">W kronice</span>${mentions(paths)}</p>`:''}
 ${dossier?`<aside class="archive-cross"><h2>${esc(dossier[0])}</h2>${dossier[1].filter(n=>n!==id&&archiveById.has(n)).map(n=>{const ar=archiveById.get(n);return `<a href="#archiwum/${n}"><span class="meta">${esc(ar.date)}</span><span>${tidy(ar.lead)}&nbsp;${arrow}</span></a>`}).join('')}</aside>`:''}
 <a class="related" href="#archiwum">Wszystkie materiały prasowe&nbsp;${arrow}</a></article>`;
}
function loadArchive(saved){
 const form=$('#archive-form'), fields=form.elements;
 if(saved)for(const e of form.querySelectorAll('input,select')){
  if(e.type==='checkbox')e.checked=!!saved[e.name];
  else if(saved[e.name]!==undefined)e.value=saved[e.name];
 }
 // Najpierw 25 opisów. Liczba odsłoniętych wraca razem z filtrami po powrocie z artykułu.
 const step=25;let limit=saved?.shown||step;
 const state=()=>({archive:{...Object.fromEntries(new FormData(form)),shown:limit}});
 const draw=()=>{
  const values=Object.fromEntries(new FormData(form)), terms=patterns(guess(values.words));
  const hits=archiveIndex.filter(r=>(!values.cut||r.cuts.length)&&(!values.match||r.gameIndex>=0)
   &&(!values.journal||r.journal===values.journal)&&(!values.period||Math.floor(r.year/10)*10===+values.period)
   &&every(terms,'loose',r.words));
  hits.sort((a,b)=>values.sort==='added'?b.id-a.id:!a.order||!b.order?Number(!a.order)-Number(!b.order):(a.order-b.order||a.id-b.id)*(values.sort==='asc'?1:-1));
  $('#archive-count').textContent='Pozycje • '+hits.length+' z '+archiveIndex.length;
  const left=hits.length-limit;
  $('#archive-more').innerHTML=left>0?`<button type="button" class="copy" data-more="${limit+step}">Pokaż ${left>step?'kolejne '+step:'pozostałe'}</button><button type="button" class="copy" data-more="${archiveIndex.length}">Pokaż wszystkie (${hits.length})</button>`:'';
  $('#archive-list').innerHTML=hits.slice(0,limit).map(r=>`<article class="archive-row"><div><time>${esc(r.date)}</time><p>${esc(r.journal)} • ${esc(r.loc)}</p></div>
   <div><h2><a href="#archiwum/${r.id}">${tidy(r.lead)}</a></h2>${r.desc?para(r.desc):''}
   <div class="archive-links"><a href="#archiwum/${r.id}">${r.gameIndex>=0?'Gra po grze':r.cuts.length?'Wycinek i odpis':'Opis i przypisy'}&nbsp;${arrow}</a>${link(r.url,'Oryginał').replace('<a ',`<a aria-label="Oryginał, ${esc(r.journal)}, ${esc(r.date)}, ${esc(r.lead)}" `)}</div></div></article>`).join('')||'<p class="archive-empty">Brak wyników. Spróbuj podać krótszy fragment nazwiska lub wyczyść filtry.</p>';
 };
 form.addEventListener('submit',e=>{e.preventDefault();if(innerWidth<=740){fields.words.blur();$('#archive-count').scrollIntoView({block:'start'});}});
 form.addEventListener('input',()=>{limit=step;draw();keep(state());});
 $('#archive-more').addEventListener('click',e=>{
  const b=e.target.closest('[data-more]');if(!b)return;
  const first=limit;limit=+b.dataset.more;draw();keep(state());
  $('#archive-list').children[first]?.querySelector('h2 a').focus({preventScroll:true});
 });
 form.addEventListener('reset',e=>{
  e.preventDefault();
  for(const field of form.querySelectorAll('input,select')){
   if(field.type==='checkbox')field.checked=false;
   else if(field.tagName==='SELECT')field.selectedIndex=0;
   else field.value='';
  }
  limit=step;draw();keep({archive:null});fields.words.focus();
 });
 draw();
}
entry('archiwum','Prasa','Archiwum prasy',['Katalog gazet, biuletynów sportowych, wyników i wycinków']);
for(const r of archiveIndex)if(r.recent)entry('archiwum/'+r.id,'Prasa • '+r.date,r.lead,[r.desc,r.journal]);


entry('poczatki','Początki','Kiedy powstała sekcja?',[D.originLead,...D.origins.flat(),...D.notes],'data założenia rok powstania');
D.chapters.forEach((c,i)=>entry('kronika/'+(i+1),'Kronika • '+c.date,c.title,[...c.body,...D.finals.filter(f=>f.chapter===i+1).flatMap(f=>[f.caption,...f.rows.slice(1).map(r=>r.join(' '))])]));
// Część rozdziału prowadzi prosto do swojego śródtytułu. Jej opis działa jak słowa kluczowe.
D.chapters.forEach((c,i)=>{const heads=D.heads.filter(h=>h[0]===i+1);heads.forEach((h,k)=>entry(`kronika/${i+1}/${k+1}`,`Kronika • rozdział ${i+1}`,h[2],[h[3],...c.body.slice(h[1]-1,heads[k+1]?heads[k+1][1]-1:undefined)],h[3]));});
D.photos.forEach((p,i)=>entry('ludzie/'+(i+1),'Ludzie • '+p.stamp,names[i],[p.story,p.caption,p.credit,p.head]));
views.forEach(v=>entry('zdjecia/'+v.n,'Fotografia • '+v.stamp,v.title,[v.caption,v.alt,v.author]));
D.papers.forEach((p,i)=>entry('prasa/'+(i+1),'Prasa • '+p.date,p.title,[p.lead,...p.parts.flatMap(([t,b,pics])=>[t,b,...pics.flatMap(([pic,a,n])=>[a,D.pressCap[n],D.transcripts[pic]])]),...(p.foot||[])]));
D.people.forEach(([n,paths],i)=>{const own=medalsOf(i+1);entry('osoby/'+(i+1),own.length?'Osoba • medale: '+own.length:'Osoba',fullName(n),[...own.map(m=>`${m[0]}, ${m[1]}, ${m[3]}, ${place(m)}`),fullName(n)+' • '+paths.map(p=>(kinds[key(p)]+' '+(p.split('/')[1]||'')).trim()).join(', ')]);});
entry('skrot','Kronika','Historia w trzy minuty',D.short.map(([a,b,c])=>a+'. '+b+'. '+c),'skrót streszczenie w skrócie najważniejsze');
entry('medale','Kronika','Medale i tytuły',[D.medalLead,...D.medalNotes],'mrks zdobył zdobyła zdobyli medal tytuł mistrzostwo mistrz mistrzyni wicemistrz polski kraju złoto srebro brąz sukcesy osiągnięcia najlepszy wynik klubu');
entry('kalendarium','Kronika','Kalendarium',D.calendar.map(([a,b])=>a+' '+b));
entry('dzien','Kronika','Kartka z kalendarza',['Mecze, wydarzenia i gazety z wybranego dnia roku'],'tego dnia rocznica urodziny data dzień');
entry('sezony','Kronika','Sezon po sezonie',D.seasons.flatMap(([s,w,m])=>[w&&`${s}, kobiety: ${w.replace('|',' ')}`,m&&`${s}, mężczyźni: ${m.replace('|',' ')}`].filter(Boolean)),'mrks grał grała grali klub liga ligi ekstraklasa awans awansował spadek spadł miejsce tabela historia sezony');
D.seasons.forEach(([s,w,m])=>entry('sezon/'+s.slice(0,4),'Sezon','Sezon '+s,[w&&`Kobiety: ${w.replace('|',' ')}`,m&&`Mężczyźni: ${m.replace('|',' ')}`].filter(Boolean)));
entry('mecze','Kronika','Mecz po meczu',D.matches.map(r=>`${squadName(r[2])}, ${r[3]} ${r[5]}, ${matchLine(r,true).join(', ')}`),'wyniki spotkań z rywalami');
[...rivals].map(([s,name])=>[s,name,D.matches.filter(r=>r[3]===name)]).sort((a,b)=>b[2].length-a[2].length).forEach(([s,name,rows])=>entry('mecze/'+s,'Rywal • '+games(rows.length),name,[`${name}: ${balance(rows)}`,...rows.map(r=>`${name} ${r[5]}, ${squadName(r[2])}, ${matchLine(r,true).join(', ')}`).reverse()],'MRKS mecze wyniki bilans'));
entry('sklady','Kronika','Kto grał w lidze',D.lineups.map(r=>`${r[0]}, ${r[2]}, ${squadName(r[1])}: ${r[5].map(p=>p[0]).join(', ')}`),'składy drużyn i bilanse zawodników');
entry('rekordy','Kronika','Rekordy',['Najdłuższe serie zwycięstw, najlepszy sezon w singlu, najwięcej wygranych i medali'],'rekord statystyki najlepszy najlepsza najwięcej seria ranking skuteczność');
entry('opis','Kronika','O kronice',['Skąd są informacje, jak je sprawdzamy, jak cytować i gdzie zgłosić błąd.','Treningi i zapisy prowadzi klub. Tu jest link do strony naboru.'],'trening treningi trenować zapisy zapisać nabór dzieci dorosłych nauka godziny grafik składka cena cennik koszt kosztuje można przyjść pograć zagrać grać telefon adres klubu kontakt błąd na stronie pomyłka poprawka zgłoś prywatność cookies rodo autor redakcja cytowanie pobierz dane csv');
entry('quiz','Kronika','Co wiesz o MRKS?',['Quiz. Dziesięć pytań o klub, halę i ludzi.'],'quiz zagadki test wiedzy pytania dla dzieci');
entry('trenerzy','Kronika','Trenerzy i prezesi MRKS',D.staff.flatMap(g=>g[1].map(([a,b,c])=>b.join(', ')+', '+a+'. '+c)),'pierwszy trener prezes wiceprezes szkoleniowiec kierownik zarząd władze klubu');
entry('slowniczek','Kronika','Słowniczek',[...D.terms.flatMap(g=>g[1].map(([a,b])=>a+'. '+b)),...D.formats.map(f=>f[1]+'. '+f[2])],'słownik hasła skróty pojęcia znaczenie co to zasady punktacja');
D.terms.forEach(g=>g[1].forEach(([a,b])=>entry('slowniczek','Słowniczek',a,[b])));
entry('sale','Kronika','Gdzie grała sekcja',[...D.places.map(p=>`${p[3]}, ${p[2]}. ${p[4]}`),...D.halls.map(([a,b,c])=>`${b}, ${a}. ${c}`)],'mapa miejsca adres gdzie hala hali sala stoły stół meissnera zaspa dojazd');
entry('pytania','Kwerenda','Czego jeszcze nie wiemy',D.questions.map(q=>q[0]),'kontakt zgłoś wyślij oddać przekazać podarować udostępnić zdjęcie fotografia album dokument pamiątka dyplom skan wspomnienie adres mail email e-mail telefon');
D.questions.forEach(([q,a,,mark,seek])=>entry('pytania/'+mark,'Pytanie',q,[seek,a]));
entry('zdjecia','Zdjęcia','Miejsca i ludzie',['Album zdjęć z opisami i autorami'],'zdjęcie zdjęcia fotografia fotografie album galeria');
entry('zrodla','Źródła','Źródła',['Spis wszystkich źródeł z numerami przypisów'],'źródło źródła bibliografia przypisy przypis');
entry('ludzie','Ludzie','Ludzie sekcji',['Opowieści o zawodnikach i trenerach ze zdjęciami'],'ludzie portrety');
entry('prasa','Prasa','Wycinki prasowe',['Wycinki z gazet z odpisami'],'wycinek wycinki gazeta gazety');
entry('nowosci','Kronika','Co nowego w kronice',D.news.flatMap(([a,b,c])=>[a+' '+b,c]));
entry('osoby','Ludzie','Indeks osób',['Nazwiska od A do Z, zawodnicy i trenerzy']);
entry('roczniki','Źródła','Przejrzane numery gazet i biuletynów',['Roczniki, które gazety już przeszukaliśmy i czego brakuje w kwerendzie',...D.issues.map(([k,y,n])=>(k==='db'?'Dziennik Bałtycki':'Biuletyn Urzędowy WKKF')+' '+y+' nr '+n)]);
D.sources.slice(1).forEach(([title],i)=>entry('zrodla/'+(i+1),'Źródło '+(i+1),title,i===38?[D.extra39[0]]:[]));
// Słowo z zapytania dopasowujemy do początku wyrazu, bez końcówki, żeby Partyka znalazła też Partyce, a liga lidze.
const endings=/(?:iego|iemu|iej|ego|emu|ami|iami|ach|iach|owi|owie|ow|om|iom|em|iem|imi|ymi|ich|ych|im|ym|ie|ia|ej|[aeiouy])$/;
function stem(w){
 if(w.length<4||/\d/.test(w))return w;
 const cut=w.replace(endings,'');
 return cut.length>(w.length>4?3:2)?cut:w.replace(/[aeiouy]$/,'');
}
const soft=[[/ek$/,'e?[kc]'],[/([b-df-hj-np-tvwxz])k$/,'$1e?[kc]'],[/dz$/,'(?:dz|g)'],[/g$/,'(?:g|dz)'],[/[kc]$/,'[kc]'],[/rz$/,'rz?']];
// „lata 70.” to dowolny rok z tej dekady.
const decades={dwudziest:'20',trzydziest:'30',czterdziest:'40',piecdziesiat:'50',szescdziesiat:'60',siedemdziesiat:'70',osiemdziesiat:'80',dziewiecdziesiat:'90'};
function decade(text){
 const m=/(?:^|\s)(?:lata|latach|lat)\s+(?:(?:19)?([5-9]0)|([a-z]+siat)(?:e|ych))\.?(?=\s|$)/.exec(text);
 const d=m&&(m[1]||decades[m[2]]);
 return d?[text.replace(m[0],' '),new RegExp('(?:^|[^0-9])(19'+d[0]+'[0-9])(?![0-9])')]:[text,null];
}
const wordStart=s=>new RegExp('(?:^|[^a-z0-9])('+s+')');
const plainWord=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const tidyQuery=s=>s.replace(/\b(\d0)[- ]?(?:te|tych)\b/g,'$1').replace(/\b(19|20)(\d\d)-\1(\d\d)\b/g,'$1$2-$3').replace(/(^|\s)([5-9]\d)-(\d\d)(?=\s|$)/g,'$119$2-$3');
// Słowa pytające i przyimki pomijamy, jeśli zostaje coś do szukania. „I” i „a” zostają, bo są nazwami lig i klas.
const filler=/^(?:kto|kogo|co|czym|czy|jak|jaki|jaka|jakie|gdzie|kiedy|ile|skad|ktory|ktora|ktore|byl|byla|bylo|byli|byly|jest|sa|to|znaczy|w|we|na|o|z|ze|do|dla|od|sie|roku)$/;
function patterns(text){
 const [rest,span]=decade(tidyQuery(norm(text.trim())));
 return [...(span?[{exact:span,loose:span}]:[]),...rest.split(/\s+/).map(w=>w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,'')).filter(Boolean).filter((w,i,all)=>!filler.test(w)||all.every(x=>filler.test(x))).map(w=>{
  // Liczby rzymskie tylko w całości. Inaczej II znalazłoby także III.
  if(/^[ivx]+$/.test(w)){const p=wordStart(w+'(?![a-z0-9])');return {exact:p,loose:p};}
  const s=plainWord(stem(w)),rule=soft.find(([r])=>r.test(s));
  return {exact:wordStart(plainWord(w)),loose:wordStart(rule?s.replace(rule[0],rule[1]):s)};
 })];
}
const every=(ps,kind,text)=>ps.every(p=>p[kind].test(text));
function rank(r,ps){
 if(r.path.startsWith('zrodla/'))return 5;
 const title=norm(r.title);
 // Słowa kluczowe strony, np. „prezes” albo „zapisy”, prowadzą prosto do niej.
 if(r.keys&&!r.path.includes('/')&&r.path!=='pytania'&&every(ps,'loose',r.keys))return .9;
 const press=r.path.startsWith('archiwum/')?1.3:0,piece=/^kronika\/\d+\/\d/.test(r.path);
 if(every(ps,'exact',title))return r.path.startsWith('osoby/')?ps.every(p=>title.split(/[\s-]+/).some(w=>w.match(p.exact)?.[1]===w))?0:.5:r.path.startsWith('mecze/')?.5:1+press;
 if(piece&&every(ps,'loose',r.keys+' '+title))return every(ps,'exact',r.keys+' '+title)?1.2:2.2;
 if(every(ps,'loose',title))return r.path.startsWith('osoby/')?.95:3+press;
 // Pojedyncze zdanie ze wszystkimi słowami jest lepsze niż słowa rozrzucone po rozdziale.
 return (r.norms.some(l=>every(ps,'loose',l))?4:6)+press-(piece?.2:0);
}
function snippet(line,ps){
 const flat=norm(line);
 const spots=ps.flatMap((p,k)=>[...flat.matchAll(new RegExp(p.loose,'g'))].map(m=>[m.index+m[0].length-m[1].length,m[1].length,k])).sort((a,b)=>a[0]-b[0]);
 // Okno zaczynamy tam, gdzie mieści się najwięcej różnych szukanych słów. Nazwisko waży trochę więcej niż rok.
 const near=s=>[...new Map(spots.filter(x=>x[0]>=s[0]&&x[0]+x[1]<=s[0]+110).map(x=>[x[2],/\d/.test(flat.substr(x[0],x[1]))?1:1.1])).values()].reduce((a,b)=>a+b);
 const best=spots.reduce((a,b)=>near(b)>near(a)?b:a,spots[0]);
 let start=Math.max(0,best[0]-38);
 if(start)start=line.indexOf(' ',start)+1;
 const end=start+150;
 let out=start?'…':'',at=start;
 for(const [from,len] of spots){
  if(from<at||from+len>end)continue;
  let to=from+len;while(to<line.length&&/[^\s.,;:!?()„”"]/.test(line[to]))to++;
  out+=esc(line.slice(at,from))+'<mark>'+esc(line.slice(from,to))+'</mark>';at=to;
 }
 return '<p>'+out+esc(line.slice(at,Math.max(at,end)))+(line.length>end?'…':'')+'</p>';
}
// Odległość edycyjna, w której zamiana sąsiednich liter to jeden błąd.
function apart(a,b){
 const d=[...Array(a.length+1)].map((_,i)=>[i]);
 for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }
 return d[a.length][b.length];
}
const surnames=[...new Set([...D.people.flatMap(([n])=>n.split(' ')[0].split('-')),...D.people.flatMap(([n])=>n.split(' ').slice(1)).filter(w=>w.length>4),...D.matches.flatMap(r=>r[3].split(/[\s-]+/)).filter(w=>w.length>4),'medale','ekstraklasa','kontakt','kalendarium','mistrzostwa','treningi'])];
const given=new Set([...D.people.flatMap(([n])=>norm(n).split(' ').slice(1)),...'ala ania antek asia basia bartek czarek darek ela gosia grzesiek irek jacek janek jarek jola julka jurek kasia krzysiek kuba leszek magda maciek marek michal mirek olek ola pawel piotrek przemek rysiek romek staszek tadek tomek wojtek zbyszek zosia'.split(' ')]);
// Poprawiamy tylko słowa, których nie ma w całym indeksie.
const guess=text=>text.trim().split(/\s+/).map(w=>{
 const n=norm(w),[p]=patterns(w);
 if(n.length<5||/\d/.test(n)||!p||index.some(r=>p.loose.test(r.text)))return w;
 const near=surnames.map(s=>[Math.min(...bend(s).map(b=>apart(n,norm(b)))),s]).sort((a,b)=>a[0]-b[0])[0];
 return near[0]<=(n.length>6?2:1)?near[1]:w;
}).join(' ');
let wanted=null;
function find(){
 let ps=patterns(q.value);
 const other=guess(q.value),fixed=other!==q.value.trim();
 if(fixed)ps=patterns(other);
 const pick=()=>index.filter(r=>every(ps,'loose',r.text)).map(r=>[rank(r,ps),r]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
  // Gdy pasuje część rozdziału, cały rozdział byłby powtórzeniem.
  .filter((r,i,all)=>!/^kronika\/\d+$/.test(r.path)||!all.some(x=>x.path.startsWith(r.path+'/')));
 let found=pick(),count='Liczba wyników • ';
 if(!found.length&&ps.length>1){
  // Najpierw pomijamy słowa, których nie ma w całej kronice. Potem szukamy wpisów z największą liczbą pozostałych.
  const small=w=>filler.test(norm(w)),known=w=>small(w)||patterns(w).every(p=>index.some(r=>p.loose.test(r.text)));
  const words=other.split(/\s+/),lost=words.filter(w=>!known(w)),kept=words.filter(known);
  if(lost.length&&!kept.every(small)){ps=patterns(kept.join(' '));found=pick();count=`Nie ma w kronice: ${lost.map(w=>'„'+w+'”').join(', ')} • Pozostałe słowa • `;}
  if(!found.length&&!kept.every(small)){
   const hits=index.map(r=>[ps.filter(p=>p.loose.test(r.text)).length,r]),most=Math.max(...hits.map(h=>h[0]));
   const rare=ps.map(p=>index.filter(r=>p.loose.test(r.text))).filter(l=>l.length).sort((a,b)=>a.length-b.length)[0]||[];
   found=(most>1?hits.filter(h=>h[0]===most).map(h=>h[1]):rare).slice(0,20);count='Żaden wpis nie ma wszystkich słów • Najbliższe wyniki • ';
  }
 }
 // „Michalak Ola” albo „Jan Weisbrodt”: nazwisko się zgadza, imię nie. Pokazujemy osobę na początku.
 if(ps.length>1&&!found.some(r=>r.path.startsWith('osoby/'))){
  const said=norm(other).split(/\s+/);
  if(said.some(w=>given.has(w)))found=[...index.filter(r=>/^osoby\/\d/.test(r.path)&&norm(D.people[r.path.slice(6)-1][0].split(' ')[0]).split('-').some(n=>said.includes(n))),...found];
 }
 const result=ps.length?found:['poczatki','kronika/11','ludzie/3','zdjecia/1','prasa/5'].map(p=>index.find(r=>r.path===p));
 wanted=ps.length?ps:null;
 $('#status').textContent=ps.length?(fixed&&result.length?'Szukamy: '+other+' • ':'')+(result.length?count:'Liczba wyników • ')+result.length:'Polecamy na początek';
 matches.innerHTML=result.map(r=>{
  let k=ps.length?r.norms.findIndex(l=>every(ps,'loose',l)):-1;
  if(ps.length&&k<0)k=r.norms.findIndex(l=>ps.some(p=>p.loose.test(l)));
  return `<a href="#${r.path}"><span class="meta">${esc(r.tag)}</span><strong>${esc(r.title)}</strong>${k>=0&&r.lines[k].length>8?snippet(r.lines[k],ps):''}</a>`;
 }).join('') || '<p>Spróbuj samego nazwiska, nazwy klubu lub roku. Możesz pominąć polskie znaki.</p>';
 dialog.scrollTop=0;
}
// Po wybraniu wyniku przewijamy do pierwszego fragmentu, w którym są szukane słowa.
const words=el=>{const w=document.createTreeWalker(el,4);let s='';while(w.nextNode())s+=w.currentNode.data+' ';return s;};
function showHit(ps){
 const spot=[...main.querySelectorAll('p,li,tr,dt,dd,.prose h2,blockquote,summary')].find(el=>every(ps,'loose',norm(words(el))));
 if(!spot)return;
 const shut=spot.closest('details:not([open])');
 if(shut){if(!shut.matches('.season'))return;shut.open=true;}
 spot.classList.add('hit');spot.tabIndex=-1;spot.focus({preventScroll:true});
 if(spot.getBoundingClientRect().top>innerHeight*.7)spot.scrollIntoView({block:'center'});
 return true;
}
function showSearch(text){closeNav();q.value=text||'';find();if(!dialog.open)dialog.showModal();q.focus();}
function search(){if(backing){afterBack(search);return;}panel('search');showSearch('');}
$('.find').onclick=search;
q.addEventListener('input',find);
q.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();}if(e.key==='Enter'){e.preventDefault();if(!q.value.trim())return;if(navigator.maxTouchPoints&&innerWidth<=740)q.blur();else matches.querySelector('a')?.click();}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){closeNav();menu.focus();}
 if(e.key==='/'&&!e.target.closest('input,select,textarea')&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!document.querySelector('dialog[open]')){e.preventDefault();search();}
});
// Na papierze numer przypisu nic nie mówi, więc przed drukiem dopisujemy opisy źródeł.
addEventListener('beforeprint',()=>{
 const text=main.querySelector('.reader')||/^#(osoby|medale|sezon|dzien)\/\d|^#(medale|sezony|mecze|kalendarium|trenerzy|slowniczek)/.test(location.hash)&&main.querySelector('.sources');if(!text||main.querySelector('.printRefs'))return;
 const ids=[...new Set([...text.querySelectorAll('sup a[href^="#zrodla/"]')].filter(a=>a.checkVisibility?.()??true).map(a=>+a.hash.split('/')[1]))].sort((a,b)=>a-b);
 if(ids.length)text.insertAdjacentHTML('beforeend',`<section class="printRefs"><h2>Źródła</h2>${ids.map(n=>`<p>${n}. ${tidy(D.sources[n][0])} ${esc(D.sources[n][1])}</p>`).join('')}</section>`);
});
addEventListener('afterprint',()=>main.querySelector('.printRefs')?.remove());
route();

function game(f,i){
 const [home,away,sets,score]=f.rows[i];
 return `<span class="meta">${i===f.rows.length-1?'Wynik końcowy':'Po grze nr '+i}</span>
 <div class="score"><strong>MRKS<br>Gdańsk</strong><b>${score}</b><strong>${f.rival.map(esc).join('<br>')}</strong></div>
 <div class="rally">${esc(home)}<b>${sets}</b>${esc(away)}</div>${f.points?`<p class="game-sets">${f.points[i-1].map(esc).join(" · ")}</p>`:""}`;
}
function scoreboard(f,k){
 const last=f.rows.length-1;
 return `<section class="board" data-final="${k}" aria-labelledby="final${k}">
 <h2 id="final${k}">${tidy(f.title)}</h2><div class="step" aria-live="polite" aria-atomic="true">${game(f,last)}</div>
 <div class="steps${last>7?" long":""}" style="--n:${last}" role="group" aria-label="Wybierz grę">
 ${f.rows.slice(1).map((_,i)=>`<button type="button" data-game="${i+1}" aria-label="Gra ${i+1}" aria-pressed="${i+1===last}">${i+1}</button>`).join('')}</div></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-game]');if(!b)return;
 const board=b.closest('.board');
 board.querySelectorAll('[data-game]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 board.querySelector('.step').innerHTML=game(D.finals[board.dataset.final],+b.dataset.game);
});
