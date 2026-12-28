// Public listing feeds. Only factual event metadata is stored; no artwork or descriptions.
// Automated collection is permitted only when robots.txt permits the requested paths.
// Providers may require additional commercial permission; disable sources as needed.
export const SOURCES=[
 {name:"MesibaTube",base:"https://mesibatube.com",lists:["https://mesibatube.com/events/"],detail:/^\/events\/[^/]+\/?$/,parser:"party-calendar",listingOnly:true},
 {name:"Tickchak Live",base:"https://live.tickchak.co.il",lists:["https://live.tickchak.co.il/"],detail:/^\/(shows|concerts)\/event\/[^/]+/,parser:"jsonld",listingOnly:true},
 {name:"Bonire",base:"https://bonire.live",lists:["https://bonire.live/he/venue/pitriya-pub"],detail:/^\/(he\/)?event\/[^/]+/,parser:"jsonld"},
 {name:"בארבי",base:"https://barby.co.il",lists:["https://barby.co.il/"],detail:/^\/show\/\d+\/?$/,parser:"barby",city:"תל אביב",venue:"בארבי, נמל יפו"},
 {name:"זאפה",base:"https://www.zappa-club.co.il",lists:["https://www.zappa-club.co.il/events/הופעות-חיות-51/"],detail:/^\/event\/[^/]+\/?$/,parser:"zappa"},
 {name:"Eventim",base:"https://www.eventim.co.il",lists:["https://www.eventim.co.il/"],detail:/^\/event\/[^/]+\/?$/,parser:"zappa"},
 {name:"הצוללת הצהובה",base:"https://yellowsubmarine.org.il",lists:["https://yellowsubmarine.org.il/"],detail:/^\/event\/[^/]+\/?$/,parser:"jsonld",city:"ירושלים",venue:"הצוללת הצהובה"},
 {name:"Ticketmaster",base:"https://www.ticketmaster.co.il",lists:["https://www.ticketmaster.co.il/"],detail:/^\/(event|performance)\/[^/]+\/.*\/iw\/?$/,parser:"jsonld"},
 {name:"עיריית חיפה",base:"https://www.haifa.muni.il",lists:["https://www.haifa.muni.il/"],detail:/^\/event\/[^/]+\/?$/,parser:"municipal",city:"חיפה"},
 {name:"עיריית רעננה",base:"https://tickets.raanana.muni.il",lists:["https://tickets.raanana.muni.il/"],detail:/^\/[^/]+$/,parser:"raanana",city:"רעננה"},
 {name:"היכל התרבות",base:"https://www.hatarbut.co.il",lists:["https://www.hatarbut.co.il/"],detail:/^\/(event|events)\/[^/]+\/?$/,parser:"jsonld",city:"תל אביב"},
 {name:"הספרייה הלאומית",base:"https://tarbut.nli.org.il",lists:["https://tarbut.nli.org.il/program"],detail:/^\/(event|show)\/[^/]+\/?$/,parser:"jsonld",city:"ירושלים"},
 {name:"קופת תל אביב",base:"https://www.kupat.co.il",lists:["https://www.kupat.co.il/"],detail:/^\/[a-z0-9_]+$/,parser:"jsonld"},
 {name:"Popco",base:"https://popco.music",lists:["https://popco.music/events"],detail:/^\/event[s]?\/[^/]+\/?$/,parser:"jsonld"}
];