/* `room` puts works on the same sheet. `place` is [left, top, width, height] in % of the sheet, phone then wide; no `place` means it fills the sheet.
   `closer` is the two details shown up close, [x, y, zoom] on the artwork. */
/* One entry = one invitation. Count, order, index, scenes and the last page are all made from this list.
   how   : which hand movement opens it (see OPEN in seven.js)
   at    : [x, y, zoom] the point of the artwork kept in the middle, phone then wide
   seam  : where the cover parts, as a fraction of the artwork */
/* the cover as one picture. Habí and Piedra are kept in layers for opening, so their untouched original is used here */
export const pic=(d,small)=>`art/${d.id}${d.whole?'-whole':''}${small?'-s':''}.webp`;
export const INVITATIONS=[
{id:'habi',air:['#101522','#292f3e','#F5F0E6'],room:1,closer:[[.5,.17,2.1],[.3,.62,3]],order:1,published:true,name:'Habí',verb:'Pull',past:'Pulled.',object:'the cord.',help:'Drag sideways',do:'Pull it for me',how:'pull',material:'Handwoven cloth',line:'Pull a thread and watch two names take shape, one weave at a time.',url:'https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3',tone:'#101a33',ink:'#F5F0E6',size:[1817,2272],at:[[.5,.5,1.25],[.5,.5,1]],inside:[0,0],seam:.535,veil:'linear-gradient(0deg,#0a1124ee 3%,#0a112400 24%)',whole:true,cord:[.37984,.68970],nav:'page',sample:true,rsvp:'Connected, not re-tested'},
{id:'hamog',air:['#dbe1e3','#92a3a6','#111110'],insideWide:'f',room:2,place:[[0,0,84,37],[0,0,57,73]],closer:[[.62,.2,2.4],[.3,.78,2.6]],order:2,published:true,name:'Hamog',verb:'Wipe',past:'Wiped.',object:'the mist.',help:'Use your finger',do:'Wipe it for me',how:'wipe',material:'Glass and morning fog',line:'Wipe the morning mist away. Somewhere beneath it, a lake is waiting.',url:'https://hamog-gstudio.vercel.app/',tone:'#c3d0d4',ink:'#111110',size:[2336,1752],foot:'#F5F0E6',at:[[.5,.4,1],[.5,.4,1]],inside:[0,50],nav:'page',sample:true,rsvp:'Demo, saved on the phone only'},
{id:'escolta',air:['#0c150f','#3d4f41','#e7c490'],insideWide:'m',room:2,place:[[41,46,59,47],[51.5,15,34,85]],closer:[[.62,.36,3.4],[.2,.2,2.4]],order:3,published:true,name:'Escolta Nocturne',verb:'Turn',past:'Turned.',object:'the dial.',help:'Turn it, either way',do:'Turn it for me',how:'turn',material:'Brass and lacquer',line:'Turn the brass dial and step into an evening in old Manila.',url:'https://escolta-nocturne-dial.vercel.app/',tone:'#0a2018',ink:'#F3DFB4',size:[1752,2336],at:[[.5,.5,1],[.5,.5,1]],inside:[50,20],seam:.5,dial:[.5,.5,.24],nav:'page',sample:true,rsvp:'Connected, not re-tested'},
{id:'amalfi',air:['#db4823','#d53e18','#111110'],room:3,closer:[[.75,.3,2.6],[.36,.5,2.4]],order:4,published:true,name:'The Amalfi Beach Club',verb:'Roll',past:'Rolled.',object:'the film.',help:'Press and hold',do:'Roll it for me',how:'hold',material:'Sun and hard shadow',line:'A wedding weekend by the sea, told like the opening of a film.',url:'https://amalfi-beach-club.vercel.app/?demo=clean',tone:'#d93a14',ink:'#111110',size:[2336,1752],at:[[.68,.5,1],[.5,.5,1]],inside:[30,100],nav:'page',sample:true,rsvp:'Connected, not re-tested'},
{id:'hardin',air:['#080705','#2c2015','#F5F0E6'],insideWide:'f',room:4,place:[[0,0,100,57],[0,0,64,100]],closer:[[.24,.2,3.2],[.3,.62,2.6]],order:5,published:true,name:'Hardin',verb:'Part',past:'Parted.',object:'the garden.',help:'Drag sideways',do:'Part it for me',how:'part',material:'Orchid, jade vine, magnolia',line:'Watch a garden come to life. Then become the photographer.',url:'https://hardin-gstudio.vercel.app/',tone:'#050505',ink:'#F5F0E6',size:[1752,2336],veil:'linear-gradient(25deg,#000d 8%,#0000 52%)',at:[[.5,.3,1],[.5,.36,1]],inside:[36,30],seam:.527,nav:'page',sample:true,rsvp:'Not connected'},
{id:'intramuros',air:['#210f0b','#50332a','#edd7bb'],insideWide:'m',room:4,place:[[6,49,49,45],[57,16,29,74]],closer:[[.25,.3,3],[.506,.55,3.4]],order:6,published:true,name:'Casa Intramuros',verb:'Push',past:'Pushed.',object:'the doors.',help:'Drag them apart',do:'Push them for me',how:'push',material:'Narra and capiz',line:'Open a pair of capiz doors and discover what awaits inside.',url:'https://casa-intramuros-gstudio.vercel.app/',tone:'#1c0d08',ink:'#F5F0E6',size:[1752,2336],veil:'linear-gradient(20deg,#1c0d08cc,#1c0d0800 45%)',at:[[.506,.4,1],[.506,.5,1]],inside:[100,70],seam:.5065,nav:'page',sample:true,rsvp:'Needs a personal link'},
{id:'piedra',air:['#433e38','#221f1b','#F5F0E6'],room:5,closer:[[.5,.66,3.8],[.62,.3,2.8]],order:7,published:true,name:'Casa de Piedra',verb:'Break',past:'Broken.',object:'the seal.',help:'Three taps on the wax',do:'Break it for me',how:'break',material:'Wax, twine, cotton paper',line:'Break the wax seal and open a folio held in your name.',url:'https://casa-de-piedra-nine.vercel.app/?guest=Tita%20Cora&seats=2',tone:'#3b3a39',ink:'#F5F0E6',inkWide:'#111110',foot:'#F5F0E6',size:[1752,2336],at:[[.5,.75,1.35],[.5,.63,1]],inside:[0,20],seam:.5,whole:true,seal:[.408105,.59375,.182648,.141267],nav:'page',sample:true,rsvp:'Connected, not re-tested'}
].filter(i=>i.published).sort((a,b)=>a.order-b.order);

/* the ground each sheet lies on, and the colour of the words printed on it */
export const ROOMS={2:{ground:'#ece5d8',ink:'#111110'},4:{ground:'#050505',ink:'#F5F0E6'}};

/* what to say when one of these is next. Never an order to follow */
export const NEXT={habi:'There’s a cord waiting to be pulled.',hamog:'Now try clearing the mist.',escolta:'Some doors open differently.',amalfi:'Shall we go somewhere warmer?',hardin:'There’s a garden to walk into.',intramuros:'There’s someone behind those doors.',piedra:'This one came sealed.',yours:'And how would yours open?'};
/* matched cuts. out and in are [x, y, size] on each artwork, size being the matched shape's radius as a part of its width */
export const CUTS={
'habi>hamog':{out:[.30,.60,.11],in:[.42,.80,.095],kind:'soft'},
'hamog>escolta':{out:[.80,.30,.10],in:[.5,.5,.24],kind:'circle'},
'escolta>amalfi':{out:[.5,.5,.24],in:[.743,.355,.205],kind:'circle'},
'amalfi>hardin':{out:[.50,.55,.13],in:[.715,.625,.16],kind:'circle',say:'From the coast, into the garden.'},
'hardin>intramuros':{out:[.5,.55,.20],in:[.5063,.55,.20],kind:'line'},
'intramuros>piedra':{out:[.75,.75,.13],in:[.62,.78,.13],kind:'soft'},
'piedra>yours':{out:[.34,.76,.16],in:[.5,.5,.2],kind:'soft'}};
