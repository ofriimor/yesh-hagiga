import {readFile,writeFile} from 'node:fs/promises';
import {DEFAULT_ARTISTS,norm} from '../public/catalog.js';
const file=new URL('../public/artist-images.json',import.meta.url);
const old=await readFile(file,'utf8').then(JSON.parse).catch(()=>({}));
const aliases={"טונה":"טונה (ראפר)","רוקפור":"רוקפור (להקה)","סאבלימינל":"סאבלימינל (ראפר)","יושי":"יושי (זמר)","נועם קלינשטיין":"נועם קליינשטיין","אטר מיינר":"עטר מיינר","ג׳ימבו ג׳יי":"ג'ימבו ג'יי","רותם שפאן":"רותם שפאן","הג׳ירפות":"ג'ירפות","ג׳ירפות":"ג'ירפות","ג׳יין בורדו":"ג'יין בורדו","שי 360":"שי 360","מארינה מקסימיליאן":"מארינה מקסימיליאן בלומין","ילד.":"עומר יפת","DEKEL":"דקל (די ג'יי)","PETTRA":"יונתן שרייבר","פטרה":"יונתן שרייבר"};
const names=[...new Set(DEFAULT_ARTISTS.map(x=>aliases[x]||x))].filter(x=>!["סאבלימינל (ראפר)","יונתן שרייבר"].includes(x));
const agent="YeshHagiga/2.0 (+https://yesh-hagiga.vercel.app/)";
const clean=x=>String(x||"").replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim();
async function api(host,params){const u=new URL("https://"+host+"/w/api.php");for(const [k,v] of Object.entries({...params,format:"json",formatversion:"2"}))u.searchParams.set(k,v);const r=await fetch(u,{headers:{"User-Agent":agent,Accept:"application/json"},signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error("HTTP "+r.status+" "+host);return r.json()}
const pictures={...old};
for(let i=0;i<names.length;i+=20){const batch=names.slice(i,i+20).filter(n=>!pictures[norm(n)]);if(!batch.length)continue;try{
 const w=await api("he.wikipedia.org",{action:"query",titles:batch.join("|"),prop:"pageimages|pageprops",piprop:"name|thumbnail",pithumbsize:"640",pilicense:"free",redirects:"1"});const pages=(w.query?.pages||[]).filter(p=>p.pageimage&&p.thumbnail&&!p.pageprops?.disambiguation);
 if(!pages.length)continue;const files=await api("commons.wikimedia.org",{action:"query",titles:pages.map(p=>"File:"+p.pageimage).join("|"),prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"640"});
 const byFile=new Map((files.query?.pages||[]).map(p=>[p.title.replace(/^File:/,"").replaceAll("_"," "),p.imageinfo?.[0]]));
 for(const p of pages){const f=byFile.get(p.pageimage.replaceAll("_"," "));if(!f)continue;const m=f.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=m.LicenseUrl?.value||"";
 if(!/^(CC BY(-SA)? [1-4]\.\d|CC0|Public domain)$/i.test(license)||!author||!/^(https:\/\/)?(creativecommons\.org|www\.creativecommons\.org)\//.test(licenseUrl)&&!/^Public domain$/i.test(license))continue;
 const url=f.thumburl||f.url;if(!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(url)||!/^https:\/\/commons\.wikimedia\.org\//.test(f.descriptionurl))continue;
 const redirects=(w.query?.redirects||[]).filter(x=>x.to===p.title).map(x=>x.from);
 const matches=batch.filter(n=>norm(n)===norm(p.title)||redirects.some(x=>norm(x)===norm(n)));
 for(const name of matches){const pic={url,author,license,licenseUrl:licenseUrl.replace(/^http:/,"https:"),source:f.descriptionurl,subject:name};pictures[norm(name)]=pic;for(const [a,b] of Object.entries(aliases))if(b===name)pictures[norm(a)]=pic}
 }
 }catch(err){console.warn("Artist image batch:",err.message);break}
}
await writeFile(file,JSON.stringify(pictures,null,2)+"\n");console.log("Licensed artist photos:",Object.keys(pictures).length);
