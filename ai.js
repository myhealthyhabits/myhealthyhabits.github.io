/* v47: AI helpers (Gemini via meal-scan Edge Function): What should I eat?, Talk or type to log, Weekly coach recap. All share the daily AI limit. */
function aiErr(r,j,what){if(!r)return'No connection. Check your signal and try again.';
 if(r.status===429)return j.error==='user_limit'?`You've used all ${j.cap||10} AI uses for today (meal scans, ideas, talk-to-log and recaps share them). They reset at midnight Pacific. 🌙 Normal search, barcode scans and manual logging still work.`:'The AI helper is extra busy today and hit its daily limit. Please try again tomorrow!';
 return r.status===503?`${what} is still being set up. Check back soon!`:'Something went wrong on our side. Please try again in a moment.'}
const aiMealPills=(mid,attr)=>`<div class="ai-mp">${visMeals().map(m=>`<button data-${attr}="${m.id}" class="${m.id===mid?'on':''}">${esc(m.name)}</button>`).join('')}</div>`;
const aiN=it=>{const n=msN(it),m=it.g/100;return{k:n.kcal*m,p:n.p*m,c:n.c*m,f:n.f*m}};
const aiSum=items=>items.reduce((t,it)=>{const n=aiN(it);t.k+=n.k;t.p+=n.p;t.c+=n.c;t.f+=n.f;return t},{k:0,p:0,c:0,f:0});
/* ---- What should I eat? ---- */
let aiIdeas=null;

const LOCAL_IDEAS=[
 {id:'chkn-rice',emoji:'🍗',title:'Chicken and rice bowl',why:'High protein and easy to pack for a shift',kcal:620,p:62,items:[
  {name:'Grilled chicken breast',grams:170,kcal:280,protein_g:53,carbs_g:0,fat_g:6,fiber_g:0},
  {name:'Cooked brown rice',grams:150,kcal:170,protein_g:4,carbs_g:36,fat_g:1,fiber_g:2},
  {name:'Steamed broccoli',grams:120,kcal:40,protein_g:3,carbs_g:8,fat_g:0,fiber_g:3}]},
 {id:'yogurt-bowl',emoji:'🍓',title:'Greek yogurt bowl',why:'Quick, high protein, no cooking',kcal:360,p:28,items:[
  {name:'Plain Greek yogurt',grams:200,kcal:130,protein_g:22,carbs_g:8,fat_g:0,fiber_g:0},
  {name:'Blueberries',grams:80,kcal:45,protein_g:1,carbs_g:11,fat_g:0,fiber_g:2},
  {name:'Almonds',grams:15,kcal:90,protein_g:3,carbs_g:3,fat_g:8,fiber_g:2}]},
 {id:'turkey-sand',emoji:'🥪',title:'Turkey sandwich',why:'Packs well and holds up mid-shift',kcal:430,p:32,items:[
  {name:'Sliced turkey breast',grams:90,kcal:100,protein_g:18,carbs_g:1,fat_g:2,fiber_g:0},
  {name:'Whole wheat bread',grams:60,kcal:160,protein_g:8,carbs_g:28,fat_g:2,fiber_g:4},
  {name:'Apple',grams:150,kcal:80,protein_g:0,carbs_g:21,fat_g:0,fiber_g:4}]},
 {id:'tuna-crack',emoji:'🐟',title:'Tuna and crackers',why:'Light, salty, and ready in a minute',kcal:340,p:28,items:[
  {name:'Canned tuna in water',grams:110,kcal:120,protein_g:26,carbs_g:0,fat_g:1,fiber_g:0},
  {name:'Whole grain crackers',grams:30,kcal:130,protein_g:3,carbs_g:22,fat_g:4,fiber_g:2},
  {name:'Baby carrots',grams:80,kcal:35,protein_g:1,carbs_g:8,fat_g:0,fiber_g:2}]},
 {id:'shake-banana',emoji:'🥤',title:'Protein shake and banana',why:'Easy on a break when you need something fast',kcal:350,p:28,items:[
  {name:'Whey protein shake',grams:300,kcal:150,protein_g:25,carbs_g:5,fat_g:2,fiber_g:0},
  {name:'Banana',grams:120,kcal:105,protein_g:1,carbs_g:27,fat_g:0,fiber_g:3}]},
 {id:'burrito-bowl',emoji:'🌯',title:'Chicken burrito bowl',why:'Filling without being too heavy',kcal:680,p:48,items:[
  {name:'Grilled chicken',grams:140,kcal:230,protein_g:42,carbs_g:0,fat_g:6,fiber_g:0},
  {name:'Cooked rice',grams:150,kcal:190,protein_g:4,carbs_g:41,fat_g:1,fiber_g:1},
  {name:'Black beans',grams:80,kcal:90,protein_g:6,carbs_g:16,fat_g:1,fiber_g:6},
  {name:'Salsa',grams:40,kcal:15,protein_g:1,carbs_g:3,fat_g:0,fiber_g:1}]},
 {id:'cottage-fruit',emoji:'🧀',title:'Cottage cheese and fruit',why:'High protein and gentle late at night',kcal:280,p:26,items:[
  {name:'Low-fat cottage cheese',grams:200,kcal:160,protein_g:24,carbs_g:8,fat_g:2,fiber_g:0},
  {name:'Pineapple',grams:120,kcal:60,protein_g:1,carbs_g:16,fat_g:0,fiber_g:2}]},
 {id:'chili',emoji:'🌶️',title:'Turkey chili',why:'Make-ahead leftover that reheats well',kcal:520,p:42,items:[
  {name:'Turkey chili',grams:350,kcal:420,protein_g:38,carbs_g:30,fat_g:14,fiber_g:8},
  {name:'Cornbread',grams:40,kcal:100,protein_g:2,carbs_g:16,fat_g:3,fiber_g:1}]},
 {id:'rotisserie-salad',emoji:'🥗',title:'Rotisserie chicken salad',why:'Buy the chicken, assemble in minutes',kcal:450,p:40,items:[
  {name:'Rotisserie chicken',grams:140,kcal:260,protein_g:35,carbs_g:0,fat_g:13,fiber_g:0},
  {name:'Mixed salad greens',grams:80,kcal:20,protein_g:2,carbs_g:4,fat_g:0,fiber_g:2},
  {name:'Olive oil vinaigrette',grams:15,kcal:90,protein_g:0,carbs_g:1,fat_g:10,fiber_g:0}]},
 {id:'oats-pb',emoji:'🥣',title:'Oatmeal with peanut butter',why:'Warm, filling, and good before bed',kcal:430,p:16,items:[
  {name:'Cooked oatmeal',grams:200,kcal:150,protein_g:5,carbs_g:27,fat_g:3,fiber_g:4},
  {name:'Peanut butter',grams:21,kcal:125,protein_g:5,carbs_g:4,fat_g:10,fiber_g:1},
  {name:'Banana',grams:90,kcal:80,protein_g:1,carbs_g:20,fat_g:0,fiber_g:2}]},
 {id:'shrimp-rice',emoji:'🦐',title:'Shrimp and rice',why:'Lighter protein that still satisfies',kcal:480,p:36,items:[
  {name:'Cooked shrimp',grams:150,kcal:150,protein_g:32,carbs_g:1,fat_g:2,fiber_g:0},
  {name:'Cooked rice',grams:150,kcal:190,protein_g:4,carbs_g:41,fat_g:1,fiber_g:1},
  {name:'Steamed vegetables',grams:120,kcal:50,protein_g:2,carbs_g:10,fat_g:0,fiber_g:3}]},
 {id:'salmon-potato',emoji:'🍣',title:'Salmon and potatoes',why:'Solid dinner protein with slow carbs',kcal:640,p:40,items:[
  {name:'Baked salmon',grams:150,kcal:310,protein_g:34,carbs_g:0,fat_g:19,fiber_g:0},
  {name:'Baked potato',grams:180,kcal:160,protein_g:4,carbs_g:37,fat_g:0,fiber_g:4},
  {name:'Green beans',grams:80,kcal:30,protein_g:2,carbs_g:7,fat_g:0,fiber_g:3}]},
 {id:'hummus-pita',emoji:'🧆',title:'Hummus, pita and veggies',why:'No reheat needed if the microwave is busy',kcal:400,p:14,items:[
  {name:'Hummus',grams:80,kcal:180,protein_g:6,carbs_g:16,fat_g:10,fiber_g:6},
  {name:'Pita bread',grams:50,kcal:140,protein_g:5,carbs_g:28,fat_g:1,fiber_g:2},
  {name:'Cucumber and peppers',grams:120,kcal:30,protein_g:1,carbs_g:7,fat_g:0,fiber_g:2}]},
 {id:'beef-veg',emoji:'🥩',title:'Beef and veggies',why:'Higher protein when you have more calories left',kcal:580,p:42,items:[
  {name:'Lean beef stir fry',grams:150,kcal:280,protein_g:36,carbs_g:4,fat_g:14,fiber_g:0},
  {name:'Stir-fried vegetables',grams:150,kcal:80,protein_g:3,carbs_g:12,fat_g:3,fiber_g:4},
  {name:'Cooked rice',grams:120,kcal:150,protein_g:3,carbs_g:33,fat_g:1,fiber_g:1}]},
 {id:'turkey-wrap',emoji:'🌮',title:'Turkey wrap',why:'Easy to eat one-handed on a break',kcal:420,p:30,items:[
  {name:'Sliced turkey',grams:90,kcal:100,protein_g:18,carbs_g:1,fat_g:2,fiber_g:0},
  {name:'Whole wheat tortilla',grams:50,kcal:150,protein_g:5,carbs_g:24,fat_g:3,fiber_g:3},
  {name:'Cheese and veggies',grams:50,kcal:90,protein_g:5,carbs_g:4,fat_g:6,fiber_g:1}]},
 {id:'chia-yogurt',emoji:'🥛',title:'Overnight oats cup',why:'Prep before a night shift and grab it later',kcal:390,p:20,items:[
  {name:'Rolled oats',grams:40,kcal:150,protein_g:5,carbs_g:27,fat_g:3,fiber_g:4},
  {name:'Greek yogurt',grams:120,kcal:80,protein_g:12,carbs_g:5,fat_g:0,fiber_g:0},
  {name:'Berries',grams:80,kcal:45,protein_g:1,carbs_g:11,fat_g:0,fiber_g:2},
  {name:'Chia seeds',grams:8,kcal:40,protein_g:2,carbs_g:4,fat_g:3,fiber_g:3}]}
,
 {id:'scramble-toast',emoji:'🍳',title:'Egg scramble and toast',why:'Fast protein — scrambled, not boiled',kcal:420,p:26,items:[
  {name:'Scrambled eggs',grams:120,kcal:180,protein_g:16,carbs_g:2,fat_g:12,fiber_g:0},
  {name:'Whole wheat toast',grams:50,kcal:140,protein_g:6,carbs_g:24,fat_g:2,fiber_g:3},
  {name:'Fruit',grams:120,kcal:70,protein_g:1,carbs_g:18,fat_g:0,fiber_g:2}]},
 {id:'chicken-quesadilla',emoji:'🌮',title:'Chicken quesadilla',why:'Crisps up quickly and packs well',kcal:560,p:38,items:[
  {name:'Grilled chicken',grams:100,kcal:165,protein_g:31,carbs_g:0,fat_g:4,fiber_g:0},
  {name:'Flour tortilla',grams:50,kcal:150,protein_g:4,carbs_g:25,fat_g:4,fiber_g:1},
  {name:'Cheddar cheese',grams:30,kcal:120,protein_g:7,carbs_g:1,fat_g:10,fiber_g:0},
  {name:'Salsa',grams:40,kcal:15,protein_g:0,carbs_g:4,fat_g:0,fiber_g:1}]},
 {id:'tofu-stirfry',emoji:'🥡',title:'Tofu stir fry',why:'A meatless option that still has protein',kcal:480,p:24,items:[
  {name:'Firm tofu',grams:150,kcal:180,protein_g:20,carbs_g:4,fat_g:10,fiber_g:2},
  {name:'Stir-fried vegetables',grams:150,kcal:80,protein_g:3,carbs_g:12,fat_g:3,fiber_g:4},
  {name:'Cooked rice',grams:120,kcal:150,protein_g:3,carbs_g:33,fat_g:1,fiber_g:1}]},
 {id:'tuna-wrap',emoji:'🥙',title:'Tuna wrap',why:'No microwave needed on a break',kcal:410,p:30,items:[
  {name:'Canned tuna in water',grams:110,kcal:120,protein_g:26,carbs_g:0,fat_g:1,fiber_g:0},
  {name:'Whole wheat tortilla',grams:50,kcal:150,protein_g:5,carbs_g:24,fat_g:3,fiber_g:3},
  {name:'Lettuce and tomato',grams:80,kcal:20,protein_g:1,carbs_g:4,fat_g:0,fiber_g:1},
  {name:'Light mayo',grams:15,kcal:50,protein_g:0,carbs_g:1,fat_g:5,fiber_g:0}]},
 {id:'smoothie-bowl',emoji:'🫐',title:'Protein smoothie bowl',why:'Easy to sip if you are not hungry for a plate',kcal:380,p:28,items:[
  {name:'Protein powder',grams:30,kcal:120,protein_g:24,carbs_g:3,fat_g:1,fiber_g:0},
  {name:'Frozen berries',grams:120,kcal:70,protein_g:1,carbs_g:17,fat_g:0,fiber_g:4},
  {name:'Banana',grams:80,kcal:70,protein_g:1,carbs_g:18,fat_g:0,fiber_g:2},
  {name:'Milk or almond milk',grams:200,kcal:80,protein_g:2,carbs_g:8,fat_g:3,fiber_g:0}]},
 {id:'sheetpan-chicken',emoji:'🍽️',title:'Sheet-pan chicken and veggies',why:'Cook once and reheat for a later meal',kcal:520,p:44,items:[
  {name:'Baked chicken thighs',grams:150,kcal:280,protein_g:38,carbs_g:0,fat_g:14,fiber_g:0},
  {name:'Roasted vegetables',grams:200,kcal:120,protein_g:4,carbs_g:18,fat_g:5,fiber_g:6},
  {name:'Roasted potatoes',grams:120,kcal:120,protein_g:3,carbs_g:26,fat_g:0,fiber_g:2}]},
 {id:'steak-salad',emoji:'🥩',title:'Steak salad',why:'Filling but not too heavy mid-shift',kcal:540,p:42,items:[
  {name:'Grilled sirloin',grams:140,kcal:250,protein_g:36,carbs_g:0,fat_g:12,fiber_g:0},
  {name:'Mixed salad greens',grams:80,kcal:20,protein_g:2,carbs_g:4,fat_g:0,fiber_g:2},
  {name:'Vinaigrette',grams:20,kcal:90,protein_g:0,carbs_g:1,fat_g:10,fiber_g:0},
  {name:'Cherry tomatoes',grams:80,kcal:20,protein_g:1,carbs_g:4,fat_g:0,fiber_g:1}]},
 {id:'baked-potato-cottage',emoji:'🥔',title:'Baked potato and cottage cheese',why:'Simple, cheap, and high protein',kcal:430,p:28,items:[
  {name:'Baked potato',grams:200,kcal:180,protein_g:4,carbs_g:41,fat_g:0,fiber_g:4},
  {name:'Low-fat cottage cheese',grams:200,kcal:160,protein_g:24,carbs_g:8,fat_g:2,fiber_g:0}]},
 {id:'chickpea-salad',emoji:'🥗',title:'Chickpea salad',why:'A meatless lunch you can pack cold',kcal:420,p:16,items:[
  {name:'Chickpeas',grams:150,kcal:180,protein_g:10,carbs_g:30,fat_g:3,fiber_g:8},
  {name:'Cucumber and tomato',grams:120,kcal:30,protein_g:1,carbs_g:7,fat_g:0,fiber_g:2},
  {name:'Olive oil and lemon',grams:15,kcal:90,protein_g:0,carbs_g:1,fat_g:10,fiber_g:0},
  {name:'Feta cheese',grams:30,kcal:80,protein_g:4,carbs_g:1,fat_g:6,fiber_g:0}]},
 {id:'turkey-meatballs',emoji:'🍝',title:'Turkey meatballs and pasta',why:'A leftover-friendly dinner',kcal:620,p:40,items:[
  {name:'Turkey meatballs',grams:150,kcal:250,protein_g:30,carbs_g:8,fat_g:12,fiber_g:1},
  {name:'Cooked pasta',grams:150,kcal:220,protein_g:8,carbs_g:43,fat_g:1,fiber_g:2},
  {name:'Marinara sauce',grams:120,kcal:70,protein_g:2,carbs_g:12,fat_g:2,fiber_g:2}]},
 {id:'chicken-noodle',emoji:'🍜',title:'Chicken noodle bowl',why:'Warm and easy when you get home from a shift',kcal:500,p:36,items:[
  {name:'Shredded chicken',grams:120,kcal:200,protein_g:32,carbs_g:0,fat_g:6,fiber_g:0},
  {name:'Noodles',grams:120,kcal:180,protein_g:6,carbs_g:36,fat_g:1,fiber_g:1},
  {name:'Broth and vegetables',grams:200,kcal:60,protein_g:3,carbs_g:8,fat_g:1,fiber_g:2}]},
 {id:'pb-toast-yogurt',emoji:'🍞',title:'Peanut butter toast and yogurt',why:'No cooking if the kitchen is closed',kcal:450,p:22,items:[
  {name:'Whole wheat toast',grams:50,kcal:140,protein_g:6,carbs_g:24,fat_g:2,fiber_g:3},
  {name:'Peanut butter',grams:21,kcal:125,protein_g:5,carbs_g:4,fat_g:10,fiber_g:1},
  {name:'Greek yogurt',grams:150,kcal:100,protein_g:16,carbs_g:6,fat_g:0,fiber_g:0}]}
];
function localIdeaOk(I,dis,eaten,avoid){
  const blob=(I.title+' '+I.items.map(x=>x.name).join(' ')).toLowerCase();
  if(dis.some(w=>w&&blob.includes(w)))return false;
  if(avoid.some(a=>a&&blob.includes(String(a).toLowerCase())))return false;
  if(eaten.some(e=>blob.includes(String(e).toLowerCase())||String(e).toLowerCase().includes(I.title.toLowerCase())))return false;
  return true;
}
function ideaFromEntries(es,title,why,emoji,src){
  const items=es.map(e=>{const u=(e.food&&e.food.units&&e.food.units[e.ui])||(e.food&&e.food.units&&e.food.units[0])||{label:'serving'};
   return{name:(typeof cleanName==='function'?cleanName(e.food):e.food.name),grams:100,kcal:+e.kcal||0,protein_g:+e.p||0,carbs_g:+e.c||0,fat_g:+e.f||0,fiber_g:+e.fb||0,amount:e.qty||1,unit:u.label||'serving'}});
  const kcal=items.reduce((s,x)=>s+x.kcal,0),p=items.reduce((s,x)=>s+x.protein_g,0);
  return{id:src+':'+title,emoji:emoji||'⭐',title,why,kcal,p,items,src,entries:es.map(e=>{const x={...e,id:uid?uid():Math.random().toString(36).slice(2)};delete x.ph;return x})};
}
function ideaFitScore(I,lo,hi,target,pl){
  let s=0;if(I.kcal>=lo&&I.kcal<=hi)s+=4;else s-=Math.min(4,Math.abs(I.kcal-target)/150);
  if(pl>15&&I.p>=Math.min(pl,25))s+=3;return s;
}
function pickLocalIdeas(mid,left,pl){
  const L=dayLog(cur)||{},eaten=[...new Set(Object.values(L).flat().map(e=>e&&e.food&&(e.food.name||'')).filter(Boolean))];
  const avoid=[...((D.aiSeen||{})[cur]||[])],dis=(D.dislikes||'').toLowerCase().split(/[,/]/).map(s=>s.trim()).filter(s=>s.length>2);
  const empty=Math.max(1,visMeals().filter(m=>!(L[m.id]||[]).length).length);
  const target=Math.max(150,Math.round(Math.max(0,left)/empty));
  const lo=target*.55,hi=Math.max(target*1.35,target+120);
  const own=[];
  (D.saved||[]).forEach(s=>{if(s&&s.items&&s.items.length)own.push(ideaFromEntries(s.items,s.name,'One of your saved meals','⭐','saved'))});
  const seen=new Set(),rec=[];
  Object.keys(D.log||{}).sort().reverse().forEach(d=>{if(d===cur)return;const es=(D.log[d]||{})[mid]||[];if(es.length<1)return;
   const k=es.map(e=>(e.food&&e.food.name)+'×'+(e.qty)+'·'+(e.ui||0)).sort().join('|');if(seen.has(k))return;seen.add(k);
   const nm=(D.meals.find(m=>m.id===mid)||{}).name||'meal';
   rec.push(ideaFromEntries(es,'Your usual '+nm,'You logged this on '+(typeof nice==='function'?nice(d):d),'🔁','recent'))});
  const freq=(Object.values(D.stats||{}).filter(x=>x&&x.food&&x.food.src!=='quick').sort((a,b)=>(b.count||0)-(a.count||0)).slice(0,8));
  freq.forEach(st=>{const e={food:st.food,ui:st.ui||0,qty:st.qty||1,kcal:0,p:0,c:0,f:0,fb:0};
   if(typeof entryFrom==='function'){const x=entryFrom(st.food,st.ui||0,st.qty||1);Object.assign(e,x)}
   else{const n=st.food.n||{};e.kcal=n.kcal||0;e.p=n.p||0;e.c=n.c||0;e.f=n.f||0;e.fb=n.fb||0}
   own.push(ideaFromEntries([e],(typeof cleanName==='function'?cleanName(st.food):st.food.name),'You log this often','📌','freq'))});
  const personal=[...own,...rec].filter(I=>I.kcal>0&&localIdeaOk(I,dis,eaten,avoid))
    .map(I=>[ideaFitScore(I,lo,hi,target,pl)+(I.src==='saved'?5:I.src==='recent'?4:2),I])
    .sort((a,b)=>b[0]-a[0]||a[1].kcal-b[1].kcal);
  const bank=LOCAL_IDEAS.filter(I=>localIdeaOk(I,dis,eaten,avoid))
    .map(I=>[ideaFitScore(I,lo,hi,target,pl)+(/shift|pack|reheat|break|before bed|late|no cook|no reheat|overnight/i.test(I.why)?1:0),I])
    .sort((a,b)=>b[0]-a[0]||a[1].kcal-b[1].kcal);
  const out=[],used=new Set();
  const take=list=>{for(const[,I] of list){
    const prot=(I.title+' '+(I.items[0]&&I.items[0].name||'')).toLowerCase().replace(/[^a-z ]/g,'');
    const key=prot.split(' ').slice(0,2).join(' ');
    if(used.has(key)||used.has(I.title.toLowerCase()))continue;
    used.add(key);used.add(I.title.toLowerCase());out.push(I);if(out.length===3)return true;
  }return false};
  take(personal);if(out.length<3)take(bank);
  return out;
}
function ideasSheet(mid){mid=mid||nextMeal();const t=dayTotal(cur),left=Math.round(budget()-t.kcal),pl=Math.max(0,Math.round(macroGoal().p-t.p));
 const local=(!aiIdeas||aiIdeas.mid!==mid||aiIdeas.day!==cur||!aiIdeas.ai)?pickLocalIdeas(mid,left,pl):(aiIdeas.list||[]);
 const showAI=aiIdeas&&aiIdeas.mid===mid&&aiIdeas.day===cur&&aiIdeas.ai;

 sheet(`<h2>🍽️ What should I eat?</h2><small class="ai-left mut" style="display:block;margin:-6px 0 8px"></small><div class="ai-left"><span>🔥 <b>${fE(Math.max(0,left))}</b> left</span><span>🥩 <b>${pl} g</b> protein to go</span></div>
 <label>Ideas for</label>${aiMealPills(mid,'im')}
 <details class="ai-pref"${D.aiSched||D.dislikes?'':' open'}><summary>⚙️ My schedule & foods I skip</summary>
 <label>My eating schedule</label><textarea id="ai_sch" rows="2" placeholder="e.g. Dinner 6pm first meal, lunch 1am on shift, breakfast 7am">${esc(D.aiSched||'')}</textarea>
 <label>Foods I don't like</label><input id="ai_dis" placeholder="e.g. boiled eggs, mushrooms" value="${esc(D.dislikes||'')}"></details>
 <label>Quick presets</label><div class="ai-presets"><button type="button" class="pill" data-sch="night">Night shift</button><button type="button" class="pill" data-sch="days">Day schedule</button></div>
 <div id="ai_res">${local.length?`<p class="mut ai-loc">${showAI?'AI ideas':'Quick ideas · works offline'}</p>`+ideaCards(local):'<p class="mut">No quick ideas fit what’s left. Try AI ideas below, or log a snack.</p>'}</div>
 <button class="btn" id="ai_go">${showAI?'✨ 3 new AI ideas':'✨ Get 3 AI ideas'}</button><p class="hint">Quick ideas are estimates from a built-in list. AI ideas use 1 of your daily AI uses.</p>`);
 const keep=()=>{D.aiSched=$('#ai_sch').value.trim().slice(0,160);D.dislikes=$('#ai_dis').value.trim().slice(0,160);save()};
 $('#ai_sch').onchange=keep;$('#ai_dis').onchange=keep;
 document.querySelectorAll('[data-sch]').forEach(b=>b.onclick=()=>{const v=b.dataset.sch==='night'?'Dinner 6pm first meal, lunch 1am on shift, breakfast 7am before bed':'Breakfast ~8am, lunch ~12pm, dinner ~6pm';$('#ai_sch').value=v;keep();toast(b.dataset.sch==='night'?'Night-shift schedule saved':'Day schedule saved')});
 if(!showAI)aiIdeas={mid,day:cur,list:local,ai:0};
 document.querySelectorAll('[data-im]').forEach(b=>b.onclick=()=>{keep();ideasSheet(b.dataset.im)});
 const bindCards=()=>document.querySelectorAll('[data-il]').forEach(b=>b.onclick=()=>{const I=aiIdeas.list[+b.dataset.il];
  if(I&&I.entries&&I.entries.length&&typeof addEntry==='function'){const ids=[];I.entries.forEach(e=>{const x={...e,id:uid()};delete x.ph;ids.push(x.id);addEntry(mid,x)});save();close();render();
   toastU('Logged '+I.title,()=>{const a=dayLog(cur)[mid]||[];dayLog(cur)[mid]=a.filter(z=>!ids.includes(z.id));save();render()});return}
  window.msPick=1;window.msThumb=null;
  msReview(mid,I.items.map(x=>msItem(x)),{title:`${esc(I.emoji||'🍽️')} ${esc(I.title)}`,src:'idea',back:m=>ideasSheet(m),backL:'← Back to ideas'})});
 bindCards();
 $('#ai_go').onclick=async()=>{keep();const b=$('#ai_go');b.disabled=true;$('#ai_res').innerHTML='<div class="ai-wait">🧑‍🍳 Cooking up ideas…</div>';
  const L=dayLog(cur),eaten=[...new Set(Object.values(L).flat().map(e=>e&&e.food&&e.food.name).filter(Boolean))].slice(0,20),
   empty=visMeals().filter(m=>!(L[m.id]||[]).length).length||1,mn=(D.meals.find(m=>m.id===mid)||{}).name,
   avoid=[...((D.aiSeen||{})[cur]||[])].slice(-12);
  const ctx={upcomingMeal:mn,mealsLeftToday:empty,remainingCalories:Math.max(0,left),targetCalories:Math.max(150,Math.round(Math.max(0,left)/empty)),remainingProtein:pl,
   schedule:D.aiSched||'',dislikes:D.dislikes||'',eatenToday:eaten,avoid,localTime:new Date().toTimeString().slice(0,5)};
  let r,j={};try{[r,j]=await msCall({mode:'ideas',ctx})}catch(e){}
  const list=r&&r.ok?(j.ideas||[]).filter(i=>i&&i.title&&(i.items||[]).some(x=>+x.grams>0)).map(i=>({...i,items:i.items.filter(x=>+x.grams>0)})):[];
  if(!list.length){b.disabled=false;$('#ai_res').innerHTML=`<div class="ai-msg">${r&&r.ok?'🤔 No ideas came back. Try again?':esc(aiErr(r,j,'Meal ideas'))}</div>`;return}
  aiIdeas={mid,day:cur,list,ai:1};D.aiSeen={[cur]:[...avoid,...list.map(i=>i.title)]};save();$('#ai_res').innerHTML=ideaCards(list);b.disabled=false;b.textContent='✨ 3 new ideas';bindCards()}}
function ideaCards(list){return list.map((I,i)=>{const s=aiSum(I.items.map(x=>msItem(x)));return`<div class="ai-idea ai-c${i}"><div class="ai-it"><span class="ai-emo">${esc(I.emoji||'🍽️')}</span><div><b>${esc(I.title)}</b><small>${esc(I.why||'')}</small></div></div>
 <div class="ms-ch"><span class="ai-k">~${fE(s.k)}</span><span class="cp">P ${r0(s.p)}g</span><span class="cc">C ${r0(s.c)}g</span><span class="cf">F ${r0(s.f)}g</span><i class="ms-tag ai">${(aiIdeas&&aiIdeas.ai)?'estimate':'idea'}</i></div>
 <small class="mut">${I.items.map(x=>esc(msCap(x.name))).join(' · ')}</small><button class="btn ai-log" data-il="${i}">✅ Log this</button></div>`}).join('')}
/* ---- Talk or type to log ---- */
function talkSheet(mid,txt=''){mid=mid||msAutoMeal();const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 sheet(`<h2>🎙️ Talk or type to log</h2><small class="ai-left mut" style="display:block;margin:-6px 0 8px"></small><p class="mut" style="margin-top:0">Say or type what you ate, like “2 eggs and toast with butter”. You can fix anything before it's logged.</p>
 <div class="ai-talk"><textarea id="tk_t" rows="3" maxlength="300" placeholder="e.g. a turkey sandwich and an apple">${esc(txt)}</textarea>${SR?'<button id="tk_mic" class="ai-mic" aria-label="Speak">🎤</button>':''}</div>
 <p class="hint" id="tk_h">${SR?'Tap 🎤 and speak, or just type.':'Voice isn’t supported in this browser, so type it instead.'}</p>
 <label>Log to</label>${aiMealPills(mid,'tm')}<button class="btn" id="tk_go">✨ Find my foods</button><div id="tk_msg"></div><p class="hint">Numbers are <b>estimates</b>. Uses 1 of your daily AI uses.</p>`);
 document.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>talkSheet(b.dataset.tm,$('#tk_t').value));
 if(SR){let rec=null;$('#tk_mic').onclick=()=>{if(rec){rec.stop();return}rec=new SR();rec.lang=navigator.language||'en-US';rec.interimResults=true;const base=$('#tk_t').value;
  $('#tk_mic').classList.add('on');$('#tk_h').textContent='Listening… tap 🎤 again to stop.';
  rec.onresult=e=>{$('#tk_t').value=(base?base+' ':'')+[...e.results].map(x=>x[0].transcript).join(' ')};
  rec.onerror=e=>{$('#tk_h').textContent=e.error==='not-allowed'?'Mic access was blocked. You can type instead.':'Didn’t catch that. Try again or type it.'};
  rec.onend=()=>{rec=null;const m=$('#tk_mic');if(m)m.classList.remove('on');const h=$('#tk_h');if(h&&/Listening/.test(h.textContent))h.textContent='Got it! Edit if needed, then tap Find my foods.'};try{rec.start()}catch(e){rec=null}}}
 $('#tk_go').onclick=async()=>{const text=$('#tk_t').value.trim();if(!text)return toast('Say or type what you ate');const b=$('#tk_go');b.disabled=true;b.textContent='🔎 Reading your meal…';
  let r,j={};try{[r,j]=await msCall({mode:'parse',text})}catch(e){}
  const items=r&&r.ok?(j.items||[]).filter(x=>x&&x.name&&+x.grams>0):[];
  if(!items.length){b.disabled=false;b.textContent='✨ Find my foods';$('#tk_msg').innerHTML=`<div class="ai-msg">${r&&r.ok?'🤔 Couldn’t find any foods in that. Try naming them, like “1 cup rice”.':esc(aiErr(r,j,'Talk to log'))}</div>`;return}
  window.msPick=1;window.msThumb=null;msReview(mid,items.map(msItem),{title:'🎙️ Here’s what you ate',src:'voice',back:m=>talkSheet(m,text),backL:'✏️ Edit what I said'})}}
/* ---- Weekly coach recap ---- */
const aiWk=d=>{const x=new Date(d+'T12:00:00'),k=(x.getDay()+6)%7;return addDays(d,-k)};
function recapData(){const t=logicalToday(),days=[...Array(7)].map((_,i)=>addDays(t,i-7)),g=macroGoal(),S=streaks();
 const per=days.map(d=>{const x=dayTotal(d);return{day:d,logged:x.kcal>0,cal:Math.round(x.kcal),budget:Math.round(budget(d)),protein:Math.round(x.p),steps:D.steps[d]||0,waterOz:(D.water||{})[d]||0,workout:!!D.gym[d]}});
 const L=per.filter(p=>p.logged);return{daysLogged:L.length,days:per,proteinGoal:g.p,stepGoal:D.stepGoal||10000,
  avgCalories:L.length?Math.round(L.reduce((s,p)=>s+p.cal,0)/L.length):0,daysWithinBudget:L.filter(p=>p.cal<=p.budget).length,
  streaks:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,{current:v.cur,best:v.best}])),snapStreak:typeof snapStreak==='function'?snapStreak().cur:0}}
async function recapGen(manual){const t=logicalToday(),R=D.aiRecap||{};if(manual&&R.day===t)return toast('You can refresh once a day · try tomorrow');
 window._rcBusy=1;paintRecap();let r,j={};try{[r,j]=await msCall({mode:'recap',ctx:recapData()})}catch(e){}window._rcBusy=0;
 if(r&&r.ok&&j.headline){D.aiRecap={wk:aiWk(t),day:t,data:{headline:j.headline,wins:(j.wins||[]).slice(0,3),tips:(j.tips||[]).slice(0,2),streak:j.streak||''}};save()}
 else{window._rcErr=aiErr(r,j,'Weekly recap');if(!manual)D.aiRecapTry=t,save()}paintRecap()}
function recapCard(){const t=logicalToday(),R=D.aiRecap,d=R&&R.data,busy=window._rcBusy;
 let body=busy?'<div class="ai-wait">🧑‍🏫 Writing your week…</div>':d?`<p class="rc-h">${esc(d.headline)}</p><div class="rc-sec"><b>🏆 Wins</b>${d.wins.slice(0,2).map(w=>`<p>${esc(w)}</p>`).join('')}</div><div class="rc-sec"><b>💡 Try this</b>${d.tips.slice(0,1).map(w=>`<p>${esc(w)}</p>`).join('')}</div><button class="rc-more" id="rc_full">See full recap ›</button>`
  :recapData().daysLogged>=2?`<p class="mut">Get a short AI recap of your last 7 days.</p><button class="btn sm" id="rc_gen">✍️ Write my weekly recap</button><small class="ai-left mut" style="display:block;margin-top:4px"></small>`:`<p class="mut">Log a couple of days and you can get a weekly recap here.</p>`;
 if(window._rcErr&&!busy)body+=`<div class="ai-msg">${esc(window._rcErr)}</div>`;
 const can=d&&R.day!==t&&!busy;
 return`<div class="card rcap" id="rcap"><div class="rc-top"><h2>🧑‍🏫 Weekly coach</h2>${d?`<button class="pill" id="rc_ref" ${can?'':'disabled'}>${R.day===t?'✓ Fresh today':'↻ Refresh · 1 AI use'}</button>`:''}</div>${body}<small class="mut">AI-written from your logs · ${d&&R.wk===aiWk(t)?'this week':'updates weekly'}</small></div>`}
function paintRecap(){const c=document.getElementById('rcap');if(!c)return;c.outerHTML=recapCard();const b=document.getElementById('rc_ref');if(b)b.onclick=()=>{window._rcErr='';recapGen(1)};const g=document.getElementById('rc_gen');if(g){g.onclick=()=>{window._rcErr='';recapGen(1)};window.aiUsage&&aiUsage().then(()=>aiPaint())}const f=document.getElementById('rc_full'),d=D.aiRecap&&D.aiRecap.data;if(f&&d)f.onclick=()=>sheet(`<h2>🧑‍🏫 Weekly coach</h2><p class="rc-h">${esc(d.headline)}</p><div class="rc-sec"><b>🏆 Wins</b>${d.wins.map(w=>`<p>${esc(w)}</p>`).join('')}</div><div class="rc-sec"><b>💡 Try this</b>${d.tips.map(w=>`<p>${esc(w)}</p>`).join('')}</div>${d.streak?`<div class="rc-st">🔥 ${esc(d.streak)}</div>`:''}<button class="btn alt" data-close="1">Done</button>`)}
function recapMaybe(){return;const t=logicalToday(),R=D.aiRecap;if(window._rcBusy||(R&&R.wk===aiWk(t))||D.aiRecapTry===t)return;if(recapData().daysLogged<2)return;recapGen(0)}
/* ---- hooks ---- */
function aiHook(){if(typeof tab==='undefined'||typeof V==='undefined')return; if(tab==='progress'&&!document.getElementById('rcap')){const sl=document.getElementById('rcSlot');sl?sl.insertAdjacentHTML('beforeend',recapCard()):V.insertAdjacentHTML('afterbegin',recapCard());paintRecap();recapMaybe()}
}
(function(){const prev=window.afterRender;window.afterRender=function(){aiHook();return prev&&prev.apply(this,arguments)};aiHook()})();
