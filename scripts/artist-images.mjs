import {readFile,writeFile} from 'node:fs/promises';
import {KNOWN_ARTISTS,norm} from '../public/catalog.js';
const file=new URL('../public/artist-images.json',import.meta.url);
const old=await readFile(file,'utf8').then(JSON.parse).catch(()=>({}));
const aliases={"טונה":"טונה (ראפר)","רוקפור":"רוקפור (להקה)","יושי":"יושי (זמר)","נועם קליינשטיין":"נועם קלינשטיין","אטר מיינר":"עטר מיינר","ג׳ימבו ג׳יי":"ג'ימבו ג'יי","הג׳ירפות":"ג'ירפות (להקה)","ג׳ירפות":"ג'ירפות (להקה)","ג׳יין בורדו":"ג'יין בורדו","מארינה מקסימיליאן":"מארינה מקסימיליאן בלומין","ילד.":"עומר יפת","קרולינה":"קרולינה (זמרת)","פלד":"פלד (ראפר)","שקל":"שקל (מוזיקאי)","אקו":"אקו (ראפרית)","דויד ברוזה":"דוד ברוזה","מרגי":"יהונתן מרגי","משינה":"משינה","מופע הארנבות של ד״ר קספר":"מופע הארנבות של ד'ר קספר"};
const names=[...new Set(KNOWN_ARTISTS.map(x=>aliases[x]||x))].filter(x=>!["דקל","DEKEL","PETTRA","פטרה","יושי (זמר)"].includes(x));
const agent="YeshHagiga/2.0 (+https://yesh-hagiga.vercel.app/)";
const clean=x=>String(x||"").replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim();
async function api(host,params){const u=new URL("https://"+host+"/w/api.php");for(const [k,v] of Object.entries({...params,format:"json",formatversion:"2"}))u.searchParams.set(k,v);const r=await fetch(u,{headers:{"User-Agent":agent,Accept:"application/json"},signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error("HTTP "+r.status+" "+host);return r.json()}
const pictures={...old};
const badImages=/ספר_יגל_יעקב|Moshe_Dayan,_David_Elazar|Subliminal_star_of_david|CarolinaLogo|לחזור_הביתה|album.cover|single.cover|logo|סמליל/i;
for(const [k,p] of Object.entries(pictures))if(badImages.test(decodeURIComponent(p.source||"")))delete pictures[k];
for(const [a,b] of Object.entries(aliases))if(pictures[norm(b)])pictures[norm(a)]=pictures[norm(b)];
for(let i=0;i<names.length;i+=20){const batch=names.slice(i,i+20).filter(n=>!pictures[norm(n)]);if(!batch.length)continue;try{
 const w=await api("he.wikipedia.org",{action:"query",titles:batch.join("|"),prop:"pageimages|pageprops",piprop:"name|thumbnail",pithumbsize:"640",pilicense:"any",redirects:"1"});const pages=(w.query?.pages||[]).filter(p=>p.pageimage&&p.thumbnail&&!p.pageprops?.disambiguation);
 if(!pages.length)continue;const files=await api("commons.wikimedia.org",{action:"query",titles:pages.map(p=>"File:"+p.pageimage).join("|"),prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"640"});
 const byFile=new Map((files.query?.pages||[]).map(p=>[p.title.replace(/^File:/,"").replaceAll("_"," "),p.imageinfo?.[0]]));
 for(const p of pages){if(badImages.test(p.pageimage))continue;const f=byFile.get(p.pageimage.replaceAll("_"," "));if(!f)continue;const m=f.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=m.LicenseUrl?.value||"";
 if(!/^(CC BY(-SA)? [1-4]\.\d|CC0|Public domain)$/i.test(license)||!author||!/^(https:\/\/)?(creativecommons\.org|www\.creativecommons\.org)\//.test(licenseUrl)&&!/^Public domain$/i.test(license))continue;
 const url=(f.thumburl||f.url||"").split("?")[0].replace("https://thumb.wikimedia.org/wikipedia/commons/thumb/","https://upload.wikimedia.org/wikipedia/commons/thumb/");if(!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(url)||!/^https:\/\/commons\.wikimedia\.org\//.test(f.descriptionurl))continue;
 const redirects=(w.query?.redirects||[]).filter(x=>x.to===p.title).map(x=>x.from);
 const matches=batch.filter(n=>norm(n)===norm(p.title)||redirects.some(x=>norm(x)===norm(n)));
 for(const name of matches){const pic={url,author,license,licenseUrl:licenseUrl.replace(/^http:/,"https:"),source:f.descriptionurl,subject:name};pictures[norm(name)]=pic;for(const [a,b] of Object.entries(aliases))if(b===name)pictures[norm(a)]=pic}
 }
 }catch(err){console.warn("Artist image batch:",err.message);break}
}
const verifiedFiles={
 "אריק ברמן":"Berman.jpg","גיא מזיג":"Guy Mazig.jpg","ניר כנען":"ניר כנען בטרקלין פרדס חנה.jpg","עלמה גוב":"גוב בהופעה בהוד השרון 22.5.25.jpg","הדג נחש":"Hadag Nahash 2011 Beersheba 325.jpg","הבילויים":"The Biluim.jpg","קרולינה":"Karolina percussion.jpg","גיל שוחט":"Gil Shohat 2.JPG","חיים משה":"Haim Moshe.JPG","יובל מנדלסון":"יובל ומטרייה.jpg","שירי מימון":"Shiri Maimon 1.jpg","דני סנדרסון":"Danny Sanderson.jpg","רד בנד":"Redband2010.jpg","דורית ראובני":"Dorit Reuveni (2).jpg","דיקלה":"DIKLA2013.jpg","שלומי שבת":"Shlomi Shabbat.jpg","עקיבא":"Akiva Turgeman 1.jpg","נועם בנאי":"נועם בנאי 26 לנוב 2026 פתח תקווה.jpg"
};
try {
 const batch=Object.entries(verifiedFiles).filter(([key])=>!pictures[norm(key)]);
 if(batch.length){
 const fs=await api("commons.wikimedia.org",{action:"query",titles:batch.map(([,file])=>"File:"+file).join("|"),prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"640"});
 const info=new Map((fs.query?.pages||[]).map(p=>[p.title.replace(/^File:/,"").replaceAll("_"," "),p.imageinfo?.[0]]));
 for(const [subject,file] of batch){
   const f=info.get(file.replaceAll("_"," "));if(!f)continue;const m=f.extmetadata||{},license=clean(m.LicenseShortName?.value),author=clean(m.Artist?.value),licenseUrl=m.LicenseUrl?.value||"";
   if(!/^(CC BY(-SA)? [1-4]\.\d|CC0|Public domain)$/i.test(license)||!author||(!/^https?:\/\/(www\.)?creativecommons\.org\//.test(licenseUrl)&&!/^Public domain$/i.test(license)))continue;
   const url=f.thumburl||f.url;if(!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(url)||!/^https:\/\/commons\.wikimedia\.org\//.test(f.descriptionurl))continue;
   pictures[norm(subject)]={url,author,license,licenseUrl:licenseUrl.replace(/^http:/,"https:"),source:f.descriptionurl,subject};
 }
 }
}catch(err){console.warn("Verified image batch:",err.message)}
for(const p of Object.values(pictures))p.url=p.url.split("?")[0].replace("https://thumb.wikimedia.org/wikipedia/commons/thumb/","https://upload.wikimedia.org/wikipedia/commons/thumb/");
await writeFile(file,JSON.stringify(pictures,null,2)+"\n");console.log("Licensed artist photos:",Object.keys(pictures).length);
