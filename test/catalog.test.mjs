import test from 'node:test';import assert from 'node:assert/strict';import {getResults,distanceKm,CITIES,DEFAULT_ARTISTS,norm} from '../public/catalog.js';import {parsePage,robotsAllows,discover,mergeEvents} from '../lib/parser.mjs';import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('../public/seed.json',import.meta.url))).events;
const state=(over={})=>({tab:"all",query:"",quick:"any",filters:{region:"",radius:"",from:"",to:"",price:"",genre:"",festivalType:"",source:"",soldout:false,unknown:false},artists:DEFAULT_ARTISTS,saved:[],origin:CITIES["כפר יונה"],sort:"recommended",...over});
const find=over=>getResults(data,state(over),"2026-12-28");
test('catalog has verified sources and no fictional prices',()=>{assert(data.length>=47);for(const ev of data){assert(ev.url.startsWith("https://"));assert(/^20\d\d-\d\d-\d\d$/.test(ev.date));assert(ev.price===null||ev.price>=0)}});
test('free excludes unknown; cheap excludes unknown',()=>{assert(find({quick:"free"}).length>0);assert(find({quick:"free"}).every(e=>e.price===0));assert(find({quick:"cheap"}).every(e=>e.price!==null&&e.price<=100))});
test('festival tab, favorites, soldout and matching',()=>{assert(find({tab:"festival"}).every(e=>e.type==="festival"));assert(find({tab:"festival"}).length>=4);assert(find({query:"ג'ימבו ג'יי"}).length>=3);assert(!find({}).some(e=>e.status==="soldout"));const id=data[0].id;assert(find({tab:"saved",saved:[id]})[0].id===id)});
test('nearby radius and sort behave',()=>{assert(distanceKm(CITIES["כפר יונה"],CITIES["כפר יונה"])===0);const res=find({quick:"near",sort:"distance"});assert(res.length>0&&res.every(e=>e.distance<=40));assert(res.every((e,i)=>!i||res[i-1].distance<=e.distance))});
test('date overlap for multi-day festival',()=>{const res=find({tab:"festival",filters:{...state().filters,from:"2027-02-19",to:"2027-02-19"}});assert(res.some(e=>e.artist==="פסטיבל החורף"))});
test('JSON-LD parser recognizes free, cancellation, and future event',()=>{const json={"@type":"MusicEvent",name:"גידי גוב",startDate:"2028-01-11T21:00:00+02:00",location:{name:"זאפה",address:{addressLocality:"הרצליה"}},offers:{price:0,priceCurrency:"ILS"}};const source={name:"test"};const html='<script type="application/ld+json">'+JSON.stringify(json)+'</script>';const ev=parsePage(html,source,"https://example.com/event/1")[0];assert.equal(ev.price,0);assert.equal(ev.artist,"גידי גוב");assert.equal(ev.time,"21:00");assert.equal(parsePage(html.replace('"MusicEvent"','"MusicEvent","eventStatus":"EventCancelled"'),source,"https://example.com").length,0)});
test('robots, domain restriction, deduplication',()=>{assert(!robotsAllows("User-agent: *\nDisallow: /event/", "https://example.com/event/2"));assert(robotsAllows("User-agent: *\nDisallow: /event/\nAllow: /event/yes","https://example.com/event/yes"));assert.deepEqual(discover('<a href="/event/2">x</a><a href="https://evil.test/event/2">x</a>','https://example.com',/^\/event\//),["https://example.com/event/2"]);const a=data[0];assert.equal(mergeEvents([a],[{...a,id:"new"}],"2026-12-28").length,1)});

import {parseMakore} from '../lib/makore.mjs';
import {localDateTime,parsePartyCalendar} from '../lib/parser.mjs';
test('UTC event times display in Israel including next calendar day',()=>{
 assert.deepEqual(localDateTime('2027-01-08T23:30:00Z'),{date:'2027-01-09',time:'01:30'});
 assert.deepEqual(localDateTime('2027-07-08T20:30:00Z'),{date:'2027-07-08',time:'23:30'});
});
test('listing JSON-LD preserves per-event detail URL and unknown town',()=>{
 const mk=(name,id)=>({"@type":"MusicEvent",name,startDate:"2027-02-02T20:00:00+02:00",url:"https://example.com/events/"+id,location:{name:"בית התרבות",address:{addressLocality:"יישוב חדש"}}});
 const html='<script type="application/ld+json">'+JSON.stringify([mk('גידי גוב','one'),mk('קרן פלס','two')])+'</script>';
 const found=parsePage(html,{name:'example',listingOnly:true},'https://example.com/');
 assert.equal(found.length,2);assert.equal(mergeEvents([],found).length,2);assert.notEqual(found[0].url,found[1].url);
});
test('party tab isolates parties and region-only locations have no invented distance',()=>{
 const res=find({tab:"party"});assert(res.length>=5&&res.every(e=>e.type==="party"));
 assert.equal(res.find(e=>e.id==='butterfly-2027').distance,null);
 assert(!find({tab:"all"}).some(e=>e.type==="party"));
});
test('documented API correctly handles unknown and zero prices, rejects classical and children',()=>{
 const base={id:"a".repeat(64),detailUrl:"https://www.makore.co.il/event/"+"a".repeat(64),title:"קרן פלס",startDate:"2027-02-02T20:00:00Z",city:"יפעת",district:"צפון",location:"בית התרבות",categories:["הופעות חיות"]};
 assert.equal(parseMakore(base).price,null);assert.equal(parseMakore({...base,isFree:true}).price,0);assert.equal(parseMakore({...base,title:"הפילהרמונית הישראלית"}),null);assert.equal(parseMakore({...base,categories:["ילדים ומשפחה","הופעות חיות"]}),null);
});
test('party calendar excludes foreign parties and conventional clubs',()=>{
 const mk=(name,venue,country='IL')=>({"@type":"Event",name,startDate:"2027-02-02T20:00:00+00:00",url:"https://example.com/"+encodeURIComponent(name),location:{name:venue,address:{addressCountry:country}},offers:{price:"100 – 200",priceCurrency:"ILS"}});
 const html='<script type="application/ld+json">'+JSON.stringify([mk('מסיבה בטבע','טבע בצפון'),mk('מסיבה בהאומן 17','האומן 17'),mk('פסטיבל בטבע','Goa','India')])+'</script>';
 const found=parsePartyCalendar(html,{name:'party'},'https://example.com');assert.equal(found.length,1);assert.equal(found[0].price,100);assert.equal(found[0].type,'party');
});

test('artist boundaries and event image priority',async()=>{
 const {containsArtist,displayPerformer,photoForEvent}=await import('../public/catalog.js');
 assert.equal(containsArtist('מופע אקוסטי','אקו'),false);
 assert.equal(containsArtist('דן פלד','פלד'),false);
 assert.equal(containsArtist('רונה קינן-מופע','רונה קינן'),true);
 assert.equal(containsArtist('דקלון','דקל'),false);
 const pics={'רונה קינן':{subject:'רונה קינן',url:'https://upload.wikimedia.org/example.jpg'}};
 const ev=displayPerformer({id:'1',type:'concert',origin:'automatic',artist:'דואו אקוסטי',title:'רונה קינן וערן ויץ'});
 assert.equal(ev.artist,'רונה קינן');
 assert.equal(photoForEvent(ev,pics).subject,'רונה קינן');
 assert.equal(photoForEvent({...ev,artist:'מחווה לרונה קינן',title:'מופע מחווה'},pics),null);
 const poster={url:'/event-posters/test.jpg',author:'Organizer',license:'Permission granted',source:'https://example.org/permission'};
 assert.equal(photoForEvent({...ev,type:'party'},pics,{'1':poster}).kind,'event');
 assert.equal(photoForEvent({...ev,type:'party',artist:'מסיבה',title:'מסיבה'},pics),null);
});
