import {build,localDateTime,isParty} from './parser.mjs';
import {todayISO,plusDays,norm,DEFAULT_ARTISTS} from '../public/catalog.js';
const NAME="מה קורה?";
const API="https://api.makore.co.il/v1/events";
const AGENT="YeshHagiga/2.0 (+https://yesh-hagiga.vercel.app/)";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const regions={"גוש דן":"מרכז","צפון":"צפון","שרון":"שרון","דרום":"דרום","ירושלים והסביבה":"ירושלים והסביבה","שפלה":"שפלה","מישור החוף הדרומי":"דרום"};
export function parseMakore(x){
 if(!x?.title||!x.detailUrl||!/^https:\/\/www\.makore\.co\.il\/event\/[a-f0-9]{64}$/.test(x.detailUrl)||x.availabilityStatus==="cancelled"||x.availabilityStatus==="postponed")return null;
 const cats=x.categories||[],t=norm(x.title),context=norm(x.title+" "+(x.description||"").slice(0,1400)+" "+(x.location||""));
 if(cats.includes("ילדים ומשפחה")||cats.includes("מופעי סטנדאפ")||cats.includes("מופעי מחול")||/לילדים|ילדים בגיל|פעוטות|גאז|jazz|רסיטל|קלאסית|קלאסי|מועדון לילה|סטנדאפ|מחזמר לילדים/.test(t))return null;
 const fest=/פסטיבל|festival|יריד יין|חגיגת היין|חגיגת בירה|חגיגות הקיץ|חגיגות חורף/.test(t)&&!/הצגות|סרטים|ילדים|מחול|קולנוע|אוכל בלבד|קולינריה בלבד/.test(t);
 const party=!fest&&isParty(context)&&/מסיב|party|rave|טראנס|psytrance|open air|openair|די גיי|dj|טכנו/.test(context)&&!/גימי הו|jimmy who|art club|מועדון לילה|האומן 17|alphabet|מועדון הבלוק/.test(context);
 if(!fest&&!party&&!cats.includes("הופעות חיות"))return null;
 const favorite=DEFAULT_ARTISTS.some(a=>norm(a).length>=4&&t.includes(norm(a)));
 if(fest&&!favorite&&/קאמרי|קאמרית|זובין מהטה|מרתה ארגריך|פסטיבל ה90|בארוק|גאז|jazz|פילהרמונ|קלאסי/.test(t))return null;
 if(!party&&!favorite&&/classical|קלאסי|פילהרמונית|סימפונ|סימפונט|רסיטל|אורטוריה|מיסה|אנסמבל|קאמרית|קאמרי|שוברט|מוצרט|מהלר|בטהובן|ויואלדי|קולטריין|גאז|jazz|בלוז|תזמורת|קונצרט|קונסרבטוריון|אופרה|קונצרטנטי|ספרותי|השקת ספר|jam session|מוסיקה קלאסית/.test(context))return null;
 if(!fest&&!party&&cats.includes("אירועי חיי לילה")&&!/מופע חי|הופעה חיה|להקה/.test(context))return null;
 const when=localDateTime(x.startDate),end=localDateTime(x.endDate);
 const p=x.pricing||{},price=x.isFree===true?0:p.currency==="ILS"&&["fixed","range","from"].includes(p.kind)?Number(p.amount??p.min):null;
 const city=x.city||({צפון:"אזור צפון",דרום:"אזור דרום","גוש דן":"אזור מרכז",שרון:"אזור השרון"}[x.district])||"מיקום יפורסם";
 const d=build({title:x.title,date:when.date,time:when.time,endDate:end.date,city,venue:x.location||city,price,region:regions[x.district]||"",kind:cats.includes("הופעות חיות")?"MusicEvent":"Event",type:fest?"festival":party?"party":"concert",status:x.availabilityStatus==="sold_out"?"soldout":"unknown"},{name:NAME},x.detailUrl);
 return d?{...d,id:"makore-"+x.id.slice(0,24),providerId:x.id}:null;
}
export async function refreshMakore({maxPages=170}={}){
 const today=todayISO(),events=[],seen=new Set(),checks=[];let used=0,stop=false;
 // Explicitly bounded, sequential, below the documented 30 calls/minute, no scraping.
 const plans=[{query:"פסטיבל",days:180,pages:18},{query:"מסיבת טבע",days:90,pages:5},{query:"סוף מסלול",days:90,pages:3},{query:"תוצרת הארץ",days:90,pages:3},{category:"הופעות חיות",district:"צפון",days:90,pages:23},{category:"הופעות חיות",days:180,pages:120}];
 for(const plan of plans){let planCount=0,planPages=0;for(let offset=0;offset<plan.days&&planPages<plan.pages&&!stop&&used<maxPages;offset+=30){let cursor=null;let pageInWindow=0;do{
  if(used>=maxPages||planPages>=plan.pages||stop)break;
  const url=new URL(API);for(const [k,v] of Object.entries({category:plan.category,query:plan.query,district:plan.district,dateFrom:plusDays(today,offset),dateTo:plusDays(today,Math.min(offset+29,plan.days-1)),limit:20,cursor}))if(v)url.searchParams.set(k,v);
  try{const res=await fetch(url,{headers:{"User-Agent":AGENT,Accept:"application/json"},signal:AbortSignal.timeout(20000)});used++;planPages++;pageInWindow++;if(!res.ok){checks.push("HTTP "+res.status);if(res.status!==400)stop=true;break}const data=await res.json();if(!Array.isArray(data.events))throw Error("invalid response");for(const x of data.events){const d=parseMakore(x);if(d&&!seen.has(d.providerId)){seen.add(d.providerId);events.push(d);planCount++}}cursor=data.nextCursor||null;await sleep(2200);
  }catch(e){checks.push(String(e.message).slice(0,120));stop=true;break}
 }while(cursor&&pageInWindow<(plan.category==="הופעות חיות"&&!plan.district?24:7))}
 console.log(NAME,plan.category||plan.query,plan.district||"כל הארץ",planPages,planCount)}
 return {events,check:{source:NAME,status:events.length?(stop?"partial":"ok"):stop?"error":"no-data",count:events.length,pages:used,reason:checks.join("; ")||undefined},complete:!stop};
}
