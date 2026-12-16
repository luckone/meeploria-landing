const $=s=>document.querySelector(s)
const strings={
 games:['Games','Ігри'],how:['How it works','Як це працює'],faq:['FAQ','Запитання'],join:['Join waitlist','Записатися'],
 soon:['Coming soon','Незабаром'],title:['Game night,','Вечір ігор'],accent:['anywhere.','де завгодно.'],
 lead:['Play board games online with friends. Pick a game, gather your crew, and share a table from anywhere.','Грайте в настільні ігри онлайн із друзями. Збирайте компанію за одним столом, навіть якщо ви в різних містах.'],
 watch:['Watch trailer','Дивитися трейлер'],explore:['Explore the games','Наші ігри'],questions:['Frequently asked questions','Поширені запитання'],ready:['Ready for game night?','Готові до вечора ігор?'],privacy:['Privacy','Приватність'],
 prev:['Previous games','Попередні ігри'],next:['Next games','Наступні ігри'],menu:['Menu','Меню'],close:['Close','Закрити'],select:['Language','Мова'],
 players:['players','гравці'],min:['min','хв'],access:['Get early access','Ранній доступ'],info:['Leave your email to join the Meeploria beta waitlist. We’ll use it for your invitation.','Залиште електронну адресу, щоб отримати запрошення на бета-тестування Meeploria.'],
 email:['Email address','Електронна адреса'],notice:['We’ll email you when your invitation is ready.','Напишемо вам, коли запрошення буде готове.'],
 invalid:['Enter a valid email address.','Введіть коректну електронну адресу.'],retry:['Couldn’t save your email. Please try again.','Не вдалося зберегти адресу. Спробуйте ще раз.'],
 saved:['You’re on the list!','Ви у списку!'],done:['Done','Готово'],saving:['Saving…','Зберігаємо…'],
 policy:['The waitlist stores your email, chosen language and signup time in Cloudflare D1 for beta invitations. We count visits, game previews, trailer plays and waitlist activity by language. These counts include no email addresses, cookies, chat content or visitor IDs. Cloudflare hosts this site and processes requests for security and rate limiting.','Список очікування зберігає адресу, мову й час реєстрації у Cloudflare D1 для запрошень на бета-тестування. Ми рахуємо відвідування, перегляди ігор і трейлера та реєстрації за мовою. У статистиці немає адрес, файлів cookie, повідомлень чи ідентифікаторів користувачів. Cloudflare розміщує сайт і обробляє запити для захисту від зловживань.'],
 trailer:['Meeploria trailer · Ukrainian audio','Трейлер Meeploria українською']
}
const games=[
 ['Tidebound','10–15','Race rival captains to 40 gold. Bank your haul or risk it all on one more roll.','Зберіть 40 золотих раніше за інших капітанів. Заберіть здобич або ризикніть і киньте кубик ще раз.'],
 ['Foxglade','15–25','Surround your rival’s pieces to turn them to your side and take control of the woodland.','Оточуйте фішки суперника, щоб перетягнути їх на свій бік і захопити ліс.'],
 ['Sands of Ra','5–10','Take gems from a single row each turn. Can you leave yourself the last jewel?','Щоходу беріть самоцвіти з одного ряду. Чи вдасться вам забрати останній?'],
 ['Orbit Shift','5–10','Drop your fleet into formation. Line up four ships before your rival does.','Вишикуйте чотири кораблі в ряд раніше за суперника.'],
 ['Hanami','10–20','Find space in a quiet garden to connect five stones in a row.','Знайдіть у тихому саду місце для п’яти каменів у ряд.'],
 ['Frostheim','10–15','Lead your clan across the ice. Capture enemy pieces or reach the far edge to win.','Проведіть свій клан крізь кригу. Захопіть фішки суперника або дістаньтеся протилежного краю.'],
 ['Glowcap','1–5','Light up three mushrooms in a row before your opponent blocks the path.','Засвітіть три гриби в ряд, перш ніж суперник перекриє шлях.']
]
const questions=[
 ['When can I play?','Коли можна буде грати?','Meeploria is in development. Join the waitlist for the first round of invitations. The games above are previews.','Ми ще розробляємо Meeploria. Долучайтеся до списку очікування на перші запрошення. Наразі ігри доступні для ознайомлення.'],
 ['How much will it cost?','Скільки коштуватиме гра?','Each player gets two free hours a week. Unlimited play will cost $4.99 a month per player. Only time in a lobby or game counts. Spectating is always free.','Кожен гравець матиме дві безкоштовні години на тиждень. Безліміт коштуватиме 4,99 долара на місяць за гравця. Рахується лише час у лобі або грі. Спостерігати завжди можна безкоштовно.'],
 ['Do I need to install anything?','Чи потрібно щось встановлювати?','Meeploria runs in a web browser. You and your friends can join from separate devices.','Meeploria працює в браузері. Ви з друзями зможете приєднатися з різних пристроїв.'],
 ['Can we plan a game night in advance?','Чи можна запланувати гру заздалегідь?','Yes. Choose a game and a time, invite friends and see who’s coming. Each friend sees the event in their local time.','Так. Оберіть гру й час, запросіть друзів і подивіться, хто прийде. Кожен бачить час події у своєму часовому поясі.']
]
const steps=[
 ['Invite your friends','Запросіть друзів','Start a party and chat while you browse the games.','Створіть компанію й спілкуйтеся в чаті, поки переглядаєте ігри.','M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 7v6m-3-3h6'],
 ['Vote on a game','Оберіть гру разом','Suggest a game from its card. Everyone can vote right in the party chat.','Запропонуйте гру з її картки. Усі зможуть проголосувати прямо в чаті.','M4 20V10M12 20V3M20 20v-6'],
 ['Meet at the table','Зустріньтеся за столом','Open a private table now or pick a time and send everyone a game night invite.','Відкрийте приватний стіл або оберіть час і запросіть усіх на вечір ігор.','M3 5h18v16H3ZM7 3v5M17 3v5M3 10h18m-12 5 2 2 4-4']
]
let lang=localStorage.getItem('landing-locale')==='uk'?'uk':'en'
let index=0
const t=k=>strings[k][index]
const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
const post=(route,fields)=>fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang,...fields}),keepalive:true})
function count(event,detail=''){
 if(navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl)post('count',{event,detail}).catch(()=>{})
}
const rail=$('.rail'),dialog=$('dialog'),content=$('#content')
function meta(i){
 return '<div class="meta">'+svg('M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7m1 4q4 1 4 6')+(i?'2':'2–4')+' '+t('players')+svg('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2')+games[i][1]+' '+t('min')+'</div>'
}
function render(){
 index=Number(lang==='uk')
 document.documentElement.lang=lang
 document.title='Meeploria — '+t('title')+' '+t('accent')
 $('select').value=lang
 $('#locale').textContent=index?'UA':'EN'
 document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i))
 for(const k of ['#prev','#next','.menu','.close','select'])$(k).setAttribute('aria-label',t(k.replace(/^[.#]/,'')))
 rail.innerHTML=[0,1,4,3,2,5,6].map(i=>`<button class="card" data-game="${i}"><img class="${i?'':'ship'}" src="/${i}.jpg" alt=""><strong>${games[i][0]}</strong>${meta(i)}</button>`).join('')
 $('.steps').innerHTML=steps.map(s=>`<article>${svg(s[4])}<h3>${s[index]}</h3><p>${s[index+2]}</p></article>`).join('')
 $('#answers').innerHTML=questions.map(q=>`<details><summary>${q[index]}</summary><p>${q[index+2]}</p></details>`).join('')
 document.querySelectorAll('details').forEach(el=>el.ontoggle=()=>{if(el.open)count('faq_open')})
 arrows()
}
function arrows(){
 $('#prev').disabled=rail.scrollLeft<2
 $('#next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2
}
function move(dir){
 const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft
 rail.scrollBy({left:step*dir,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
rail.onscroll=arrows
new ResizeObserver(arrows).observe(rail)
function show(title,html,film=false){
 dialog.setAttribute('aria-label',title)
 dialog.classList.toggle('film',film)
 content.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>content.replaceChildren()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function join(){
 count('waitlist_open')
 show(t('access'),`<div class="panel"><img src="logo.svg" alt=""><h2>${t('access')}</h2><p>${t('info')}</p>
 <form novalidate><label>${t('email')}<input type="email" required maxlength="254" autocomplete="email" placeholder="you@example.com" autofocus></label>
 <p class="error" role="alert"></p><button class="lime">${t('join')}</button></form><small>${t('notice')}</small></div>`)
 const input=$('input')
 input.focus()
 $('form').onsubmit=async e=>{
  e.preventDefault()
  const btn=$('form button'),error=$('.error')
  if(!input.validity.valid){error.textContent=t('invalid');input.focus();return}
  btn.disabled=true;btn.textContent=t('saving');error.textContent=''
  try{
   const res=await post('waitlist',{email:input.value})
   if(!input.isConnected)return
   if(!res.ok || (await res.json()).ok!==true){error.textContent=t(res.status===400?'invalid':'retry');input.focus();return}
   show(t('saved'),`<div class="panel"><img src="logo.svg" alt=""><h2>${t('saved')}</h2><p>${t('notice')}</p><button class="lime">${t('done')}</button></div>`)
   const done=$('.panel button');done.onclick=()=>dialog.close();done.focus()
  }catch{error.textContent=t('retry')}
  finally{btn.disabled=false;btn.textContent=t('join')}
 }
}
document.querySelectorAll('[data-join]').forEach(b=>b.onclick=join)
rail.onclick=e=>{
 const card=e.target.closest('.card')
 if(!card)return
 const i=Number(card.dataset.game),g=games[i]
 count('game_preview',i)
 show(g[0],`<img class="cover ${i?'':'ship'}" src="/${i}.jpg" alt=""><div class="panel"><h2>${g[0]}</h2>${meta(i)}<p>${g[2+index]}</p><button class="lime">${t('join')}</button></div>`)
 $('.panel button').onclick=join
}
$('#privacy').onclick=()=>show(t('privacy'),`<div class="panel"><h2>${t('privacy')}</h2><p>${t('policy')}</p></div>`)
$('.watch').onclick=()=>{
 show(t('trailer'),`<video controls playsinline preload="metadata" aria-label="${t('trailer')}" src="promo.mp4"><track kind="subtitles" src="en.vtt" label="English" srclang="en" ${index?'':'default'}><track kind="captions" src="uk.vtt" label="Українська" srclang="uk"></video>`,true)
 const video=$('video')
 video.addEventListener('playing',()=>count('play'),{once:true})
 video.addEventListener('ended',()=>count('complete'),{once:true})
 video.play().catch(()=>{})
}
$('select').onchange=e=>{lang=e.target.value;localStorage.setItem('landing-locale',lang);render();count('language_change')}
function menu(open){$('nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open)}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
render()
count('view')
