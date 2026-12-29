(() => {
'use strict';
const $=id=>document.getElementById(id), zone='America/New_York';
const cats=['Restaurants','Festivals & markets','Music & theater','Movies','Outdoors & nature','Classes & workshops','Social & games','Museums & culture','Sports & recreation','Unusual finds'];
const storageKey='erics-place:fun-finder:v1';
let memory={saved:[],dismissed:[]};
try {const v=JSON.parse(localStorage.getItem(storageKey)||'{}'); for(const k of Object.keys(memory))if(Array.isArray(v[k]))memory[k]=v[k].filter(x=>typeof x==='string');}catch{}
const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify(memory));}catch{}};
let rows=[],limit=12,quick='all',expanded=new Set(),loaded=false;
const dateFmt=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',weekday:'short',timeZone:'UTC'});
const monFmt=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});
const weekdayFmt=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'UTC'});
const isoDate=d=>d.toISOString().slice(0,10);
const dayDate=s=>new Date(s+'T12:00:00Z');
function addDays(s,n){const d=dayDate(s);d.setUTCDate(d.getUTCDate()+n);return isoDate(d)}
function clock(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute}}
function weekend(today){const wd=dayDate(today).getUTCDay();const sat=addDays(today,wd===0?-1:(6-wd));return [sat,addDays(sat,1)]}
function endDate(e){return e.endDate||e.startDate}
function endTime(e,d){return e.dateEndTimes?.[d]||e.weeklyEndTimes?.[dayDate(d).getUTCDay()]||e.endTime}
function active(e,today){return e.status==='active'&&(!e.startDate||endDate(e)>=today)}
function overlaps(e,from,to){return !!e.startDate&&e.startDate<=to&&endDate(e)>=from}
function happening(e,n){const end=endTime(e,n.date);return active(e,n.date)&&overlaps(e,n.date,n.date)&&!!e.startTime&&!!end&&n.time>=e.startTime&&n.time<end}
function nextDate(e,today){return e.startDate&&e.startDate<today&&endDate(e)>=today?today:e.startDate}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function safeUrl(value){try{const url=new URL(value);return url.protocol==='https:'?url.href:''}catch{return ''}}
function timeLabel(t){if(!t)return '';let [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+' '+(h>=12?'PM':'AM')}
function dateLabel(s){return dateFmt.format(dayDate(s))}
function reset(){ $('search').value='';$('category').value='';$('when').value='all';$('distance').value='';$('cost').value='';$('collection').value='active';$('sort').value='date';quick='all';limit=12}
function priceValue(e){return Number.isFinite(e.price)&&e.priceUnit==='person'?e.price:Infinity}
function score(e){
 const text=[e.title,e.category,e.description].join(' ');
 const weekend=e.startDate && [0,6].includes(dayDate(e.startDate).getUTCDay());
 return (e.distanceMiles!=null && e.distanceMiles<=15?25:0)+(priceValue(e)===0?20:0)
   +(weekend?10:0)+(/mineral|rockhound|lapidary|gem show|murder mystery/i.test(text)?25:0)
   +(/gardening|seed swap|sowing|woodwork|pottery|craft|board games?|interactive|workshop|unusual|hiking|hike/i.test(text)?20:0);
}
function matching(e,n){
 if(e.status==='duplicate')return false;
 const col=$('collection').value, saved=memory.saved.includes(e.id), hidden=memory.dismissed.includes(e.id), current=active(e,n.date);
 if(col==='active'&&(!current||hidden)||col==='saved'&&!saved||col==='dismissed'&&!hidden||col==='archive'&&current)return false;
 if($('category').value&&e.category!==$('category').value)return false;
 if($('distance').value&&(!Number.isFinite(e.distanceMiles)||e.distanceMiles>Number($('distance').value)))return false;
 if($('cost').value&&priceValue(e)>Number($('cost').value))return false;
 const when=$('when').value,[sat,sun]=weekend(n.date);
 if(when==='new'&&e.addedOn!==n.date || when==='week'&&(!e.addedOn||e.addedOn<addDays(n.date,-6)) || when==='changes'&&(!e.changedOn||e.changedOn<addDays(n.date,-6)))return false;
 if(when==='now'&&!happening(e,n)||when==='today'&&!overlaps(e,n.date,n.date)||when==='weekend'&&!overlaps(e,sat,sun)||when==='month'&&!overlaps(e,n.date,addDays(n.date,30))||when==='ongoing'&&!!e.startDate)return false;
 const term=$('search').value.trim().toLowerCase();return !term||[e.title,e.category,e.town,e.venue,e.description,e.notes].join(' ').toLowerCase().includes(term);
}
function dateBlock(e,n){const date=nextDate(e,n.date);if(!date)return '<div class="event-date"><span>Any day</span><b>∞</b><small>Ongoing</small></div>';const d=dayDate(date);return '<div class="event-date"><span>'+monFmt.format(d)+'</span><b>'+d.getUTCDate()+'</b><small>'+weekdayFmt.format(d)+'</small></div>'}
function details(e){const url=safeUrl(e.sourceUrl);const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.address||e.venue+' '+e.town);return '<div class="event-details"><p><b>'+esc(e.venue)+'</b> · '+esc(e.address||e.town)+'</p>'+(e.notes?'<p>'+esc(e.notes)+'</p>':'')+'<p class="source-date">Source checked '+esc(e.verifiedOn||'Unknown')+'</p>'+(url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Official website / details ↗</a>':'')+'<a target="_blank" rel="noopener noreferrer" href="'+esc(maps)+'">Directions ↗</a><button data-dismiss="'+esc(e.id)+'">'+(memory.dismissed.includes(e.id)?'Restore listing':'Not interested')+'</button></div>'}
function row(e,n){
 const date=nextDate(e,n.date),end=date&&endTime(e,date);
 const when=date?dateLabel(date)+(e.endDate&&e.endDate!==date?' – '+dateLabel(e.endDate):'')+(e.startTime?' · '+timeLabel(e.startTime)+(end?'–'+timeLabel(end):''):' · Check time'):'Ongoing · Check hours';
 const dist=Number.isFinite(e.distanceMiles)?(e.distanceMiles===0?'Milford local':'~'+e.distanceMiles+' mi'):'Distance unknown';
 const open=expanded.has(e.id),saved=memory.saved.includes(e.id),url=safeUrl(e.sourceUrl);
 return '<article class="event-entry">'+dateBlock(e,n)+'<div><h3>'+(url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(e.title)+'</a>':esc(e.title))+'</h3><p class="event-meta">'+esc(when)+' · '+esc(e.town)+' · '+esc(dist)+'</p><p class="event-description">'+esc(e.description)+'</p><div class="event-tags"><span class="event-tag">'+esc(e.category)+'</span><span class="event-tag event-price">'+esc(e.priceLabel||'See organizer')+'</span>'+(happening(e,n)?'<span class="event-tag">Scheduled now</span>':'')+(e.addedOn===n.date?'<span class="event-tag">New today</span>':'')+(e.status==='cancelled'?'<span class="event-tag">Cancelled</span>':!active(e,n.date)?'<span class="event-tag">Past / archived</span>':'')+'</div></div><div class="event-actions"><button data-save="'+esc(e.id)+'" aria-pressed="'+saved+'" aria-label="'+(saved?'Unsave ':'Save ')+esc(e.title)+'">'+(saved?'♥ Saved':'♡ Save')+'</button><button class="details-button" data-details="'+esc(e.id)+'" aria-expanded="'+open+'">'+(open?'Hide details':'Details ›')+'</button></div>'+(open?details(e):'')+'</article>';
}
function render(){
 if(!loaded)return;
 const n=clock(),category=$('category').value,col=$('collection').value;
 document.querySelectorAll('[data-quick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quick===quick)));
 $('category-buttons').innerHTML=['',...cats].map(c=>{
 const count=rows.filter(e=>(!c||e.category===c)&&active(e,n.date)&&!memory.dismissed.includes(e.id)).length;
 return '<button data-category="'+esc(c)+'" aria-pressed="'+(category===c)+'">'+esc(c||'All categories')+' <small>'+count+'</small></button>';
 }).join('');
 let result=rows.filter(e=>matching(e,n));const sort=$('sort').value;
 result.sort((a,b)=>{const date=(nextDate(a,n.date)||'9999').localeCompare(nextDate(b,n.date)||'9999')||(a.startTime||'').localeCompare(b.startTime||'');return (sort==='score'?score(b)-score(a):sort==='distance'?(a.distanceMiles??Infinity)-(b.distanceMiles??Infinity):sort==='cost'?priceValue(a)-priceValue(b):sort==='name'?a.title.localeCompare(b.title):sort==='verified'?(b.verifiedOn||'').localeCompare(a.verifiedOn||''):date)||date||a.title.localeCompare(b.title)});
 $('result-count').textContent=result.length+' '+(result.length===1?'listing':'listings');
 $('saved-info').textContent=memory.saved.length+' saved in this browser. Use the Saved button to view them.';
 $('listing-results').innerHTML=result.length?result.slice(0,limit).map(e=>row(e,n)).join(''):'<div class="event-empty">'+(col==='saved'?'No saved listings match your filters.':col==='dismissed'?'No dismissed listings match your filters.':col==='archive'?'No past listings match your filters.':'No listings match these filters.')+'<br>Try changing the filters or broadening your search.</div>';
 $('pagination').hidden=result.length<=limit;
}
function changed(){quick='';limit=12;render()}
function refocus(key,id){const btn=[...document.querySelectorAll('[data-'+key+']')].find(b=>b.dataset[key]===id);if(btn)btn.focus()}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-quick')){reset();quick=b.dataset.quick;
 if(quick==='recommended')$('sort').value='score';
 if(['new','week','changes'].includes(quick))$('when').value=quick;
 if(quick==='unique')$('category').value='Unusual finds';
 if(quick==='archive')$('collection').value='archive';
 if(quick==='near')$('distance').value='15';if(quick==='free')$('cost').value='0';if(quick==='food')$('category').value='Restaurants';if(quick==='saved')$('collection').value='saved';if(quick==='now'||quick==='weekend')$('when').value=quick;render()}
 else if(b.hasAttribute('data-category')){$('category').value=b.dataset.category;changed();refocus('category',b.dataset.category)}
 else if(b.dataset.save){const id=b.dataset.save;memory.saved=memory.saved.includes(id)?memory.saved.filter(x=>x!==id):[...memory.saved,id];persist();render();refocus('save',id)}
 else if(b.dataset.details){const id=b.dataset.details;expanded.has(id)?expanded.delete(id):expanded.add(id);render();refocus('details',id)}
 else if(b.dataset.dismiss){const id=b.dataset.dismiss;memory.dismissed=memory.dismissed.includes(id)?memory.dismissed.filter(x=>x!==id):[...memory.dismissed,id];persist();render()}
 else if(b.id==='clear-filters'){reset();render()}
 else if(b.id==='show-more'){limit+=12;render()}
});
for(const id of ['category','when','distance','cost','collection','sort'])$(id).addEventListener('change',changed);
$('search').addEventListener('input',changed);
$('category').innerHTML='<option value="">All categories</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join('');
async function load(){try{
 // Scheduled token commits do not trigger a Pages rebuild. Read the latest database directly.
 let r,backup=false;
 try{
   r=await fetch('https://raw.githubusercontent.com/EricBozoian/Erics-Place/main/events-data.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!r.ok)throw Error('GitHub unavailable');
   const data=await r.clone().json();
   if(data.schemaVersion!==1||!data.records?.length)throw Error('No records');
 }catch{
   backup=true;
   r=await fetch('events-data.json',{cache:'no-cache'});
 }
 if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();if(d.schemaVersion!==1||!Array.isArray(d.records))throw new Error('Invalid database');
 const seen=new Set();rows=d.records.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&!seen.has(x.id)&&seen.add(x.id));
 $('updated').textContent='Listings changed '+(d.updatedOn||'unknown');
 const scan=d.scan;
 const fmt=v=>v?new Date(v).toLocaleString('en-US',{timeZone:zone,dateStyle:'medium',timeStyle:'short'})+' ET':'No successful scan yet';
 $('scan-time').textContent=(backup?'Using the published backup. ':'')+(scan?
   (scan.ok?'Last successful check · '+fmt(scan.at):'Scan failed · '+fmt(scan.at)+' · Last success · '+fmt(scan.lastSuccess))+
   (Date.now()-Date.parse(scan.at)>36*3600000?' · Overdue':''):'Daily check scheduled for 4 a.m. Eastern · Awaiting results');
 if(scan){
   $('scan-counts').textContent=scan.ok+' of '+scan.sources.length+' calendars readable · '+scan.added+' added · '+scan.changed+' changed (including '+scan.cancelled+' cancelled) · '+scan.archived+' archived';
   $('source-list').replaceChildren(...scan.sources.map(s=>{
     const li=document.createElement('li');
     li.textContent=s.source+' — '+(s.state==='ok'?s.found+' in range':s.state)+(s.rejected?' · '+s.rejected+' skipped':'');
     return li;
   }));
 }
 loaded=true;render();
 }catch(e){$('updated').textContent='Database unavailable';$('result-count').textContent='Unable to load';$('listing-results').textContent='The event database could not be loaded. Please refresh the page to try again.';console.error(e)}}
load();setInterval(render,60000);
setInterval(()=>{if(!document.hidden)load()},30*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
})();
