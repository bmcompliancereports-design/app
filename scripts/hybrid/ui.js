const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1800,height:3500}});await p.goto('file://'+__dirname+'/ui.html');await p.evaluate(()=>document.fonts.ready.then(()=>1));
const v=(m,l)=>p.evaluate(([m,l])=>{document.querySelector('#m').style.visibility=m?'':'hidden';document.querySelector('#l').style.visibility=l?'':'hidden'},[m,l]);
await v(0,0);await p.locator('#s').screenshot({path:'ui0.png'});await v(1,1);await p.locator('#s').screenshot({path:'ui1.png'});
console.log(JSON.stringify(await p.evaluate(()=>['#m','#l','#k'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return[r.x,r.y,r.width,r.height]}))));
await p.locator('#c').screenshot({path:'conf.png'});await p.evaluate(()=>document.querySelector('#k').style.visibility='hidden');await p.locator('#c').screenshot({path:'conf0.png'});await b.close()})()
