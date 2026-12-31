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
const tidy = s => esc(s).replace(/(\s)([aiouwzAIOUWZ]) /g,'$1$2\u00a0')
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
  ${[['medale',D.medals.length,'1979–2026','Medale i tytuły'],['sezony',D.seasons.length,'1965–2026','Sezon po sezonie'],['kalendarium',D.calendar.length,'1953–2026','Kalendarium'],['osoby',D.people.length,'od A do Z','Indeks osób'],['pytania',D.questions.length,'Pomóż w kwerendzie','Czego jeszcze nie wiemy'],['nowosci',D.news.length,'Zmiany z '+D.news[0][0],'Co nowego w kronice']]
   .map(([k,n,t,h])=>`<a href="#${k}"><b>${n}</b><span>${t}</span><h2>${h}</h2>${arrow}</a>`).join('')}
 </div></section>
 <aside class="call"><div class="wrap"><div><div class="meta">Kwerenda prasowa &nbsp; / &nbsp; 1953–1965</div><h2>137 numerów gazet i biuletynów</h2></div><a class="btn" href="#roczniki">Zobacz wykaz numerów ${arrow}</a></div></aside>`;
}
const key=path=>path.split('/')[0];
const viewCard=v=>`<a href="#zdjecia/${v.n}" class="feature"><div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div><span class="meta">${esc(v.stamp)}</span><h3>${esc(v.title)} ${arrow}</h3></a>`;
function feature(path,cat,title,date,pic,alt,free,tag='h3'){
 const v=!shown(pic)&&free&&view(free);
 return `<a href="#${path}" class="feature">${v?`<div class="tile${v.top?' top':''}"><img loading="lazy" src="${esc(v.src)}" alt="${esc(v.alt)}"></div>`:tile(pic,alt,date)}<span class="meta">${v&&key(path)==='ludzie'?'Fotografia / '+v.stamp:cat}</span><${tag}>${title} ${arrow}</${tag}></a>`;
}
function tile(pic,alt,date){
 return shown(pic) ? `<div class="tile"><img loading="lazy" src="${esc(file(pic))}" alt="${esc(alt)}"></div>`:
  `<div class="tile print" aria-hidden="true"><span>${date}</span></div>`;
}
function chapters(){
 return `<section class="wrap content">${section('15 rozdziałów','Kronika',D.intro)}
 <div class="list">${D.chapters.map(({date,title},i)=>`<a href="#kronika/${i+1}"><b>${pad(i+1)}</b><span>${date}</span><h2>${esc(title)}</h2>${arrow}</a>`).join('')}</div>
 <div class="cta"><a class="btn" href="#kalendarium">Zobacz kalendarium ${arrow}</a><a class="dl" href="#sezony">Sezon po sezonie</a><a class="dl" href="#sale">Gdzie grała sekcja</a><a class="dl" href="#poczatki">Kiedy powstała sekcja?</a>${local?download:''}</div></section>`;
}
function table(data,cap,refs,kind=''){
 return `<div class="table ${kind}" tabindex="0"><table><caption>${cite(cap+refs)}</caption><thead><tr>${data[0].map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${data.slice(1).map(row=>'<tr>'+row.map(t=>`<td>${cite(t)}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
}
const address=$('meta[property="og:url"]').content;
const quote=(path,title)=>`<details class="quote"><summary>Zacytuj ten rozdział</summary><p>„${esc(title)}”, w: „Od Motławy do MRKS. Kronika sekcji tenisa stołowego”, ${esc(address+'#'+path)}, dostęp ${new Date().toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'})}.</p></details>`;
function chapter(n){
 const c=num(D.chapters,n);
 const related=D.photos.map((ph,i)=>ph.chapter===n+2?`<a class="related" href="#ludzie/${i+1}"><span class="meta">Ludzie</span>${esc(ph.head)} ${arrow}</a>`:'').join('');
 const paths={1:['poczatki','Kiedy powstała sekcja?'],2:['prasa/5','Koszalin, potem Gdańsk'],3:['prasa/6','Weisbrodt w wynikach'],4:['sale','Gdzie grała sekcja'],5:['sale','Gdzie grała sekcja'],6:['sezony','Sezon po sezonie'],8:['sezony','Sezon po sezonie'],9:['medale','Medale i tytuły'],12:['medale','Medale i tytuły'],13:['medale','Medale i tytuły'],14:['sezony','Sezon po sezonie']};
 return `<article class="reader"><div class="crumb">${part('kronika',n,D.chapters.length,'Kronika')}</div>
 ${section(c.date,c.title)}
 <div class="prose initial">${c.body.map((t,i)=>para(t)+views.filter(v=>v.at[0]===n&&v.at[1]===i+1).map(figure).join('')).join('')}</div>
 ${clubLinks(n)}
 ${D.finals.map((f,i)=>f.chapter===n?scoreboard(f,i)+table(f.rows,f.caption,f.refs):'').join('')}
 ${n===9?table(D.rank,'Młodzieżowa klasyfikacja klubów PZTS w Polsce','[22]'):''}
 ${n===14?table(D.league,'Drużyna kobiet MRKS w ekstraklasie i I lidze • mecze: zwycięstwa, remisy, porażki','','seasons'):''}
 ${quote('kronika/'+n,c.title)}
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
 <div class="cards album">${D.photos.map((ph,i)=>feature('ludzie/'+(i+1),ph.stamp,names[i],initials[i],ph.pic,ph.alt,ph.free,'h2')).join('')}</div>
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
const transcript=pic=>`<details><summary>Przeczytaj treść wycinka</summary><p>${tidy(D.transcripts[pic]).replace(/\n/g,'<br>')}</p></details>`;
function paper(n){
 const p=num(D.papers,n);
 return `<article class="reader"><div class="crumb">${part('prasa',n,D.papers.length,'Wycinki')}</div>${section(p.date,p.title,p.lead)}
 <div class="prose press">${p.parts.map(([title,text,images])=>`<h2>${esc(title)}</h2>${para(text)}${images.map(([pic,alt,i])=>`<figure>${imageButton(pic,alt,D.pressCap[i])}<figcaption>${tidy(alt)}${link(D.sources[i][1],D.pressCap[i])}</figcaption>${transcript(pic)}</figure>`).join('')}`).join('')}
 ${p.foot?`<h2>${esc(p.foot[0])}</h2>${para(p.foot[1])}`:''}</div>
 <a class="related" href="#roczniki">Sprawdź roczniki 1953–1965 ${arrow}</a>${pager('prasa',n,D.papers,'Wycinki')}</article>`;
}
// Gdzie w kronice stoi przypis do danego źródła.
const usedIn=new Map();
function uses(path,...texts){
 for(const m of texts.join(' ').matchAll(/\[([\d,]+)\]/g))for(const n of m[1].split(',')){
  if(!usedIn.has(+n))usedIn.set(+n,new Set());
  usedIn.get(+n).add(path);
 }
}
D.chapters.forEach((c,i)=>uses('kronika/'+(i+1),...c.body,...D.finals.filter(f=>f.chapter===i+1).map(f=>f.refs),i===8?'[22]':i===13?D.league.flat().join(' '):''));
uses('poczatki',D.originLead,...D.origins.flat(),...D.notes);
D.papers.forEach((p,i)=>uses('prasa/'+(i+1),p.lead,...p.parts.flatMap(([,b,pics])=>[b,...pics.map(c=>`[${c[2]}]`)]),...(p.foot||[])));
D.photos.forEach((p,i)=>uses('ludzie/'+(i+1),p.story));
views.forEach(v=>uses('zdjecia/'+v.n,v.caption));
uses('medale',D.medalLead,...D.medalNotes,...D.medals.map(m=>`[${m[7]}]`));
uses('kalendarium',...D.calendar.map(c=>c[1]));
uses('sezony',D.seasonNote,...D.seasons.flatMap(s=>[s[1],s[2]]));
uses('sale',...D.halls.map(h=>h[2]));
uses('pytania',...D.questions.map(q=>q[1]));
// grupa wynika z początku opisu bibliograficznego
const shelves=[['','Wszystkie',/./],['gazety','Gazety',/„(Dziennik Bałtycki|Głos Słupski|Wieczór Wybrzeża|Gazeta Gdańska|Przegląd Sportowy)”/],['archiwa','Biuletyny i archiwa',/^(WKKF|AP w|Archiwum)/],['pzts','PZTS',/^PZTS/],['pingpong','Pingpong.com.pl',/^Pingpong/],['trojmiasto','Trojmiasto.pl',/^Trojmiasto/],['klub','Klub',/^MRKS/],['inne','Pozostałe',/^/]];
const shelf=label=>shelves.slice(1).find(([,,re])=>re.test(label))[0];
function sources(n){
 return `<section class="wrap content sources">${section('Bibliografia • pozycje 1–'+(D.sources.length-1),'Źródła','Artykuły, kroniki, protokoły i inwentarze archiwalne. Numeracja odpowiada przypisom w portalu. Linki do materiałów zewnętrznych otwierają się w nowej karcie.')}
 <a class="related" href="#roczniki">Prasa z lat 1953–1965 • wykaz 137 numerów ${arrow}</a>
 <div class="filters" role="group" aria-label="Rodzaj źródła">${shelves.map(([k,t])=>`<button type="button" data-shelf="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">Źródła • ${D.sources.length-1}</p>
 <div class="sourceList">${D.sources.slice(1).map(([label,url],i)=>`<div tabindex="-1" id="s${i+1}" data-kind="${shelf(label)}" class="${i+1===n?'selected':''}"><b>${pad(i+1)}</b><div>${link(url,label)}${i===38?link(D.extra39[1],D.extra39[0]):''}${usedIn.has(i+1)?`<p class="used"><span class="meta">Przypis w</span>${mentions([...usedIn.get(i+1)])}</p>`:''}</div></div>`).join('')}</div></section>`;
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
 ${section('Kwerenda prasowa • 1953–1965','Sprawdzone numery','To wybór z roczników. Przeszukano tekst rozpoznany ze skanów, a kluczowe wzmianki sprawdzono na obrazie stron. Błędy odczytu mogły utrudnić znalezienie nazwisk. Każdy numer otwiera skan w bibliotece cyfrowej.')}
 ${sets.map(([id,title,count])=>{
 const files=D.issues.filter(row=>row[0]===id);
 return `<div class="issues"><h2>${title} <small>(${count})</small></h2>${[...new Set(files.map(r=>r[1]))].map(y=>
 `<div><b>${y}</b><div>${files.filter(r=>r[1]===y).map(([k,year,no,u])=>link(u,no+(u.includes('27475-')?'¹':u.includes('27481-')?'²':''))).join('')}</div></div>`).join('')}</div>`;
 }).join('')}
 <p class="note">¹ Skan nr 271 z 1965 roku zaczyna się stroną z nr 270. Od drugiej strony zawiera wydanie z 14–15 listopada.<br>² Na pierwszej stronie wydania z 21–22 listopada 1965 widnieje 272. Na s. 2 wydrukowano 277 (6652).</p>
 <div class="issues ranges"><h2>Późniejsze lata</h2>
 <p>Te numery przeszukaliśmy automatycznie. Program szukał w tekście ze skanów nazw Motława i MRKS oraz nazwisk znanych z kroniki. Wiadomości, które trafiły do rozdziałów, sprawdziliśmy na obrazie strony. Części numerów nie udało się pobrać. Brak trafienia nie znaczy, że gazeta milczała, bo na słabych skanach program myli litery.</p>
 <h2>Czego jeszcze nie sprawdziliśmy</h2>
 <p>„Głos Wybrzeża” też drukował wyniki tenisa stołowego. Skany z lat 1947–2005 ma ${link('https://pbc.gda.pl/','Pomorska Biblioteka Cyfrowa')}. Numery z czasów Motławy i MRKS udostępnia tylko w sieci Uniwersytetu Gdańskiego. Przejrzeliśmy otwarte wydania poniedziałkowe i wtorkowe z lat 1953–1955. Jest w nich mecz bokserów Kolejarza-Ostrowa, ale o tenisie stołowym na Ostrowiu nic nie znaleźliśmy. Jeśli z niej korzystasz, ${`<a href="#pytania">zobacz, czego szukamy</a>`}.</p></div>
 ${D.scanned.map(([title,years])=>`<div class="issues ranges"><h2>${title} <small>(${years.reduce((s,r)=>s+r[1],0)})</small></h2>
 ${years.map(([y,n,list])=>`<div><b>${y}</b><div>nr ${esc(list).replace(/–/g,'\u2060–\u2060')}</div></div>`).join('')}</div>`).join('')}</section>`;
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
    const i=holder.get(p);return i&&i!==own?`<a href="#medale/${i}">${esc(p)}</a>`:esc(p);}).join(', ')}${r[6]?`<small>${tidy(r[6])}</small>`:''}</span></li>`).join('')}</ul>`;
  }).join('')}</div></section>`;}).join('');
}
const levels=[['','Wszystkie'],['m','Międzynarodowe'],['s','Seniorskie'],['j','Młodzieżowe']];
const spans=[['','Wszystkie lata'],['2020','2020–2026'],['2010','2010–2019'],['2000','2000–2009'],['1970','1979–1999']];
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
 <div class="filters" role="group" aria-label="Lata">${spans.map(([k,t])=>`<button type="button" data-span="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
 <p class="meta" id="count" role="status">Miejsca na podium • ${D.medals.length}</p>
 <div class="medals">${medalList(D.medals)}</div>
 <h2 class="gap">Czego brakuje w zestawieniu?</h2>${D.medalNotes.map(t=>`<p class="note">${cite(t)}</p>`).join('')}</section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-level],[data-span]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const on=k=>main.querySelector(`[data-${k}][aria-pressed="true"]`).dataset[k];
 const level=on('level'),from=+on('span'),to=from===1970?1999:from+9;
 const rows=D.medals.filter(m=>(!level||m[2]===level)&&(!from||+m[0]>=from&&+m[0]<=to));
 main.querySelector('.medals').innerHTML=medalList(rows)||'<p class="note">W tych latach nie mamy takich miejsc na podium.</p>';
 $('#count').textContent='Miejsca na podium • '+rows.length;
});
const kinds={sezony:'Sezony',sale:'Sale',medale:'Medale',kalendarium:'Kalendarium',pytania:'Pytania',kronika:'Rozdział',ludzie:'Portret',zdjecia:'Fotografia',prasa:'Wycinki',poczatki:'Początki'};
const titleOf=path=>{const [k,n]=path.split('/');return k==='kronika'?D.chapters[n-1].title:k==='ludzie'?names[n-1]:k==='zdjecia'?D.gallery[n-1].title:k==='prasa'?D.papers[n-1].title:({sezony:'Sezon po sezonie',sale:'Gdzie grała sekcja',medale:'Medale i tytuły',kalendarium:'Kalendarium',pytania:'Czego jeszcze nie wiemy'})[k]||'Kiedy powstała sekcja?';};
const mentions=paths=>paths.map(p=>{const [k,n]=p.split('/');return `<a href="#${p}" title="${esc(titleOf(p))}">${kinds[k]}${n?' '+n:''}</a>`;}).join('');
function calendar(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>${section('1953–2026','Kalendarium')}
 <ol class="calendar">${D.calendar.map(([when,what,path])=>`<li><b>${when}</b><p>${cite(what)}</p><a href="#${path}" title="${esc(titleOf(path))}">${kinds[path.split('/')[0]]} ${path.split('/')[1]||''} ${arrow}</a></li>`).join('')}</ol></section>`;
}
// Lata bez danych też pokazujemy. Lukę liczymy z kolejnych sezonów.
const seasonName=y=>y+'/'+(y===1999?'2000':pad((y+1)%100));
function seasonRows(){
 const known=new Map(D.seasons.map(s=>[+s[0].slice(0,4),s])),rows=[];
 const first=+D.seasons[0][0].slice(0,4),last=+D.seasons.at(-1)[0].slice(0,4);
 for(let y=first,gap=y;y<=last;y++){
  if(known.has(y)){rows.push(known.get(y));gap=y+1;}
  else if(known.has(y+1))rows.push([gap===y?seasonName(y):seasonName(gap)+'–'+seasonName(y)]);
 }
 return rows;
}
const team=(cell,who)=>{
 const [league,text]=cell.split('|');
 return `<td data-team="${who}">${cell?`${league?`<b class="tier ${league==='ekstraklasa'?'top':''}">${tidy(league)}</b>`:''}<span${text[0]==='['?' class="only"':''}>${cite(text)}</span>`:'<span class="none">brak danych</span>'}</td>`;
};
function seasons(){
 return `<section class="wrap content sources"><a class="back" href="#kronika">← Kronika</a>
 ${section(D.seasons[0][0]+' – '+D.seasons.at(-1)[0],'Sezon po sezonie','W jakiej lidze grały pierwsze drużyny kobiet i mężczyzn i które miejsce zajęły. Wpisujemy tylko to, co potwierdza źródło. Puste miejsca też zostawiamy, bo pokazują, czego jeszcze szukamy.')}
 <div class="table years"><table><thead><tr><th scope="col">Sezon</th><th scope="col">Kobiety</th><th scope="col">Mężczyźni</th></tr></thead><tbody>
 ${seasonRows().map(([s,w,m,n])=>n?`<tr><th scope="row"><a href="#kronika/${n}" title="${esc(titleOf('kronika/'+n))}">${s}</a></th>${team(w,'Kobiety')}${team(m,'Mężczyźni')}</tr>`
  :`<tr class="gapRow"><th scope="row">${s.replace('–','–<wbr>')}</th><td colspan="2">Nie znamy ligi ani miejsca</td></tr>`).join('')}
 </tbody></table></div>
 <p class="note">Bilans meczów kobiet od sezonu 2013/14 podajemy w <a class="more" href="#kronika/14">rozdziale 14</a>.</p>
 <p class="note">${cite(D.seasonNote)}</p>
 <a class="related" href="#pytania"><span class="meta">Kwerenda</span>Masz tabelę, dyplom albo protokół z brakujących lat? ${arrow}</a></section>`;
}
function halls(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Miejsca','Gdzie grała sekcja','Od stoczniowej sali na Ostrowiu przez szkoły do hali na Zaspie. Zebraliśmy to, co o miejscach gry mówią gazety, klub i radiowe wspomnienie.')}
 <div class="prose">${D.halls.map(([when,name,text,pic])=>`<h2>${esc(name)}</h2><span class="meta">${esc(when)}</span>${text.split('\n').map(para).join('')}${pic?figure(view(pic)):''}`).join('')}</div>
 <a class="related" href="#pytania"><span class="meta">Kwerenda</span>Masz zdjęcie sali albo drużyny z tamtych lat? ${arrow}</a>
 <a class="related" href="#zdjecia"><span class="meta">Fotografie</span>Miejsca i ludzie ${arrow}</a></article>`;
}
const personRow=p=>`<li><strong>${esc(p.n)}</strong><span class="mentions">${mentions(p.paths)}${p.m?`<a class="won" href="#medale/${p.i}">Medale • ${p.m}</a>`:''}</span></li>`;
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
 <div class="people">${personList()}</div></section>`;
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-order]');if(!b)return;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 $('#order').hidden=!b.dataset.order;
 main.querySelector('.people').innerHTML=personList(b.dataset.order);
});
function appeal(){
 const a=D.appeal;
 return `<article class="reader"><div class="crumb"><a href="#pytania">← Czego jeszcze nie wiemy</a></div>
 ${section('Sezon 1965/66 • apel',a.title)}
 <div class="prose">${a.body.map(para).join('')}<h2>Jak możesz pomóc</h2><ol>${a.steps.map(t=>`<li>${tidy(t)}</li>`).join('')}</ol></div>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div>
 <a class="related" href="#kronika/2"><span class="meta">Kronika</span>${esc(D.chapters[1].title)} ${arrow}</a></article>`;
}
function news(){
 return `<section class="wrap content sources"><a class="back" href="#start">← Strona główna</a>
 ${section('Uzupełnienia i poprawki','Co nowego w kronice','Zapisujemy, co się zmieniło, i podajemy źródła.')}
 <ol class="calendar news">${D.news.map(([when,title,what,path])=>`<li><b>${esc(when)}</b><div><h2>${esc(title)}</h2>${para(what)}</div><a href="#${path}">${kinds[key(path)]} ${path.split('/')[1]||''} ${arrow}</a></li>`).join('')}</ol></section>`;
}
function questions(){
 return `<article class="reader"><div class="crumb"><a href="#kronika">← Kronika</a></div>
 ${section('Kwerenda trwa','Czego jeszcze nie wiemy','Na te pytania nie odpowiedziały dotąd ani gazety, ani archiwum klubu. Może pomóc rodzinny album, legitymacja albo czyjaś pamięć.')}
 <div class="prose">${D.questions.map(([q,a,path])=>`<h2>${esc(q)}</h2>${para(a)}<p><a class="more" href="#${path}">${path==='medale'?'Zobacz zestawienie medali':path==='apel'?'Zobacz, czego szukamy':path==='poczatki'?'Sprawdź, co już ustalono':path==='sale'?'Zobacz, gdzie grała sekcja':'Przeczytaj rozdział '+path.split('/')[1]} ${arrow}</a></p>`).join('')}
 <h2>Masz zdjęcie lub dokument?</h2><p>Zgłoś się do klubu. Przy fotografii zapisz nazwiska, przybliżoną datę i autora. Dodaj, czy zgadzasz się na publikację. Oryginał zachowaj. Na początek wystarczy skan albo zdjęcie zrobione telefonem.</p></div>
 <div class="cta">${link('https://www.mrks.pl/kontakt/','Skontaktuj się z klubem','btn')}</div></article>`;
}
const routes = {
 medale:[medals,medals,D.people.length],kalendarium:[calendar],sezony:[seasons],sale:[halls],osoby:[persons],pytania:[questions],apel:[appeal],nowosci:[news],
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
  const active=({poczatki:'kronika',kalendarium:'kronika',sezony:'kronika',sale:'kronika',pytania:'kronika',apel:'kronika',osoby:'ludzie',roczniki:'zrodla'})[k]||k;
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
// Przy bardzo szybkim przewijaniu Safari i Firefox odmawiają zapisu. Wtedy zostaje poprzednia pozycja.
const keepPlace=()=>{try{history.replaceState({y:window.scrollY},'');}catch{}};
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
D.chapters.forEach((c,i)=>entry('kronika/'+(i+1),'Kronika • '+c.date,c.title,[...c.body,...D.finals.filter(f=>f.chapter===i+1).flatMap(f=>[f.caption,...f.rows.slice(1).map(r=>r.join(' '))])]));
D.photos.forEach((p,i)=>entry('ludzie/'+(i+1),'Ludzie • '+p.stamp,names[i],[p.story,p.caption,p.credit,p.head]));
views.forEach(v=>entry('zdjecia/'+v.n,'Fotografia • '+v.stamp,v.title,[v.caption,v.alt,v.author]));
D.papers.forEach((p,i)=>entry('prasa/'+(i+1),'Prasa • '+p.date,p.title,[p.lead,...p.parts.flatMap(([t,b,pics])=>[t,b,...pics.flatMap(([pic,a,n])=>[a,D.pressCap[n],D.transcripts[pic]])]),...(p.foot||[])]));
D.people.forEach(([n],i)=>{const own=medalsOf(i+1);if(own.length)entry('medale/'+(i+1),'Medale • '+own.length,fullName(n),own.map(m=>`${m[0]}, ${m[1]}, ${m[3]}, ${place(m)}`));});
entry('kalendarium','Kronika','Kalendarium',D.calendar.map(([a,b])=>a+' '+b));
entry('sezony','Kronika','Sezon po sezonie',D.seasons.flatMap(([s,w,m])=>[w&&`${s}, kobiety: ${w.replace('|',' ')}`,m&&`${s}, mężczyźni: ${m.replace('|',' ')}`].filter(Boolean)));
entry('sale','Kronika','Gdzie grała sekcja',D.halls.map(([a,b,c])=>`${b}, ${a}. ${c}`));
entry('pytania','Kwerenda','Czego jeszcze nie wiemy',D.questions.flatMap(([a,b])=>[a,b]));
entry('apel','Kwerenda',D.appeal.title,[...D.appeal.body,...D.appeal.steps]);
entry('nowosci','Kronika','Co nowego w kronice',D.news.flatMap(([a,b,c])=>[a+' '+b,c]));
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

function game(f,i){
 const [home,away,sets,score]=f.rows[i];
 return `<span class="meta">${i===f.rows.length-1?'Wynik końcowy':'Po grze nr '+i}</span>
 <div class="score"><strong>MRKS<br>Gdańsk</strong><b>${score}</b><strong>${f.rival.map(esc).join('<br>')}</strong></div>
 <div class="rally">${esc(home)}<b>${sets}</b>${esc(away)}</div>`;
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
