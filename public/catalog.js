export const CITIES = {
 "פרדס חנה כרכור":[32.474,34.973,"צפון"],"שדרות":[31.525,34.596,"דרום"],"קרית חיים":[32.823,35.062,"צפון"],"נווה ירק":[32.136,34.923,"שרון"],"גן שמואל":[32.455,34.95,"שרון"],"כפר יונה":[32.316,34.935,"שרון"],"נתניה":[32.322,34.853,"שרון"],"רעננה":[32.184,34.872,"שרון"],"הרצליה":[32.166,34.843,"שרון"],"הוד השרון":[32.15,34.89,"שרון"],"כפר סבא":[32.18,34.91,"שרון"],"רמת השרון":[32.146,34.838,"שרון"],"תל אביב":[32.076,34.78,"מרכז"],"תל אביב יפו":[32.076,34.78,"מרכז"],"תל אביב-יפו":[32.076,34.78,"מרכז"],"יפו":[32.053,34.756,"מרכז"],"חולון":[32.015,34.787,"מרכז"],"גבעת שמואל":[32.07,34.85,"מרכז"],"רמת גן":[32.08,34.82,"מרכז"],"פתח תקווה":[32.09,34.89,"מרכז"],"יהוד":[32.03,34.89,"מרכז"],"ראשון לציון":[31.97,34.79,"שפלה"],"גבעת ברנר":[31.864,34.799,"שפלה"],"רחובות":[31.89,34.81,"שפלה"],"מודיעין":[31.9,35.01,"שפלה"],"חיפה":[32.794,34.99,"צפון"],"מגידו":[32.578,35.18,"צפון"],"לב החולה":[33.10,35.61,"צפון"],"כפר בלום":[33.17,35.61,"צפון"],"הזורע":[32.645,35.119,"צפון"],"יקנעם":[32.659,35.11,"צפון"],"קיסריה":[32.50,34.90,"צפון"],"בנימינה":[32.52,34.94,"צפון"],"זכרון יעקב":[32.57,34.95,"צפון"],"קרית מוצקין":[32.84,35.08,"צפון"],"ירושלים":[31.768,35.21,"ירושלים והסביבה"],"באר שבע":[31.252,34.79,"דרום"],"מצפה רמון":[30.61,34.8,"דרום"],"אשדוד":[31.80,34.65,"שפלה"],"אשקלון":[31.67,34.57,"דרום"],"אילת":[29.557,34.95,"דרום"],"טבריה":[32.79,35.53,"צפון"],"עפולה":[32.61,35.29,"צפון"]
};
export const DEFAULT_ARTISTS = ["יושי","ניר כנען","לי בירן","נועם קלינשטיין","נועם קליינשטיין","מירי מסיקה","אריק ברמן","אטר מיינר","יהודה פוליקר","קרולינה","רותם שפאן","שלומי שבן","רותם שפי","ברי סחרוף","מארינה מקסימיליאן","קרן פלס","עלמה גוב","אלון עדר","גידי גוב","יוני רכטר","מתי כספי","יהודית רביץ","שלום חנוך","ג׳ימבו ג׳יי","אושר כהן","אגם בוחבוט","עדן בן זקן","אביתר בנאי","אהוד בנאי","מאיר בנאי","נועם בנאי","יובל בנאי","שלמה ארצי","מרסדס בנד","מוניקה סקס","היהודים","טונה","רביד פלוטניק","שי צברי","שי 360","מאור כהן","גיא מזיג","דודו טסה","אביב גפן","ריטה","עידן רייכל","ארקדי דוכין","רונה קינן","החברים של נטאשה","התקווה 6","איפה הילד","הדג נחש","נורית גלרון","אריאל זילבר","רמי פורטיס","שולי רנד","אסף אמדורסקי"];
export const MAIN_GENRES = ["ישראלי","רוק","ים תיכוני","ראפ","פופ"];
export const norm = s=>String(s||"").normalize("NFKC").replace(/[׳״'"`־\-–—]/g,"").replace(/\s+/g," ").trim().toLowerCase();
export function matchesArtist(e,artists){const n=norm(e.artist+" "+e.title);return artists.some(a=>norm(a).length>1&&n.includes(norm(a)))}
export function distanceKm(a,b){if(!a||!b)return null;const r=Math.PI/180;const h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return Math.round(6371*2*Math.asin(Math.sqrt(Math.min(h,1))))}
export function cityInfo(s){return CITIES[s]||Object.entries(CITIES).sort((a,b)=>b[0].length-a[0].length).find(([k])=>norm(s).includes(norm(k)))?.[1]}
export function todayISO(now=new Date()){return new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Jerusalem",year:"numeric",month:"2-digit",day:"2-digit"}).format(now)}
export function plusDays(d,days){const n=new Date(d+"T12:00:00Z");n.setUTCDate(n.getUTCDate()+days);return n.toISOString().slice(0,10)}
export function dateLabel(e){const format=new Intl.DateTimeFormat("he-IL",{weekday:"short",day:"numeric",month:"long",timeZone:"UTC"});const a=format.format(new Date(e.date+"T12:00:00Z"));return e.endDate&&e.endDate!==e.date?a+" – "+format.format(new Date(e.endDate+"T12:00:00Z")):a+(e.time?" · "+e.time:"")}
export function getResults(events,state,today=todayISO()){
 const {tab,query,quick,filters,artists,saved,origin,sort}=state;
 let range=null;
 if(quick==="week")range=[today,plusDays(today,6)];
 if(quick==="weekend"){const day=new Date(today+"T12:00Z").getUTCDay();const friday=day===6?plusDays(today,-1):plusDays(today,(5-day+7)%7);range=[friday,plusDays(friday,1)]}
 const q=norm(query);const source=events.filter(e=>e.date&& (e.endDate||e.date)>=today).map(e=>({...e,distance:distanceKm(origin,cityInfo(e.city)),favorite:matchesArtist(e,artists),region:cityInfo(e.city)?.[2]||""}));
 const filtered=source.filter(e=>{
 if(tab==="saved"){if(!saved.includes(e.id))return false}
 else if(tab==="festival"){if(e.type!=="festival")return false}
 else if(e.type!=="concert"&&!["free","cheap"].includes(quick))return false;
 if(tab==="for-you"&&!q&&!filters.genre&&!["free","cheap"].includes(quick)&&!e.favorite&&!MAIN_GENRES.includes(e.genre))return false;
 if(tab!=="saved"&&!filters.soldout&&e.status==="soldout")return false;
 if(q&&!norm([e.artist,e.title,e.city,e.venue,e.genre,e.source].join(" ")).includes(q))return false;
 if(range&&(e.date>range[1]||(e.endDate||e.date)<range[0]))return false;
 if(quick==="free"&&e.price!==0)return false;if(quick==="cheap"&&(e.price==null||e.price>100))return false;if(quick==="near"&&(e.distance==null||e.distance>40))return false;
 if(filters.region&&e.region!==filters.region)return false;
 if(filters.radius!==""&&filters.radius!=null&&(e.distance==null||e.distance>Number(filters.radius)))return false;
 if(filters.from&&(e.endDate||e.date)<filters.from)return false;if(filters.to&&e.date>filters.to)return false;
 if(filters.price!==""&&filters.price!=null&&(e.price==null?!filters.unknown:Number(filters.price)===0?e.price!==0:e.price>Number(filters.price)))return false;
 if(filters.genre&&e.genre!==filters.genre)return false;if(filters.festivalType&&e.festivalType!==filters.festivalType)return false;if(filters.source&&e.source!==filters.source)return false;
 return true;
 });
 return filtered.sort((a,b)=>{
 if(sort==="distance")return (a.distance??Infinity)-(b.distance??Infinity)||a.date.localeCompare(b.date);
 if(sort==="price")return (a.price??Infinity)-(b.price??Infinity)||a.date.localeCompare(b.date);
 if(sort==="date")return a.date.localeCompare(b.date)||(a.time||"").localeCompare(b.time||"");
 return Number(b.favorite)-Number(a.favorite) || Number(a.status==="soldout")-Number(b.status==="soldout")||a.date.localeCompare(b.date)||(a.distance??Infinity)-(b.distance??Infinity);
 });
}
