(() => {
'use strict';
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>[...root.querySelectorAll(s)];
const icon = n=>'<svg class="ico" aria-hidden="true"><use href="#'+n+'"/></svg>';
const {prices,offer,reviews,projects}=window.KOVMET;
const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = amount=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(amount).replace(/^(\d)(\d{3})(?!\d)/,'$1 $2')+' BYN';
const price = id => id==='promo'?money(offer.price):prices[id]?'от '+money(prices[id])+({rail:' / пог. м',deck:' / м²'}[id]||''):'По запросу';
const promoDetails='Каркас на двух косоурах на один пролёт без чистовой отделки. Замер, доставка и монтаж входят в цену в Минске и Минском районе.';
const data={
 double:['На двух косоурах','stairs','Каркас на двух косоурах','Ступени опираются на две стальные балки. Их можно расположить по краям марша или сдвинуть ближе к центру. Если отделку планируете позже, закажите только каркас.','Прямая лестница с дубовыми ступенями и стальным ограждением'],
 mono:['На монокосоуре','stairs','Лестница на монокосоуре','Одна балка проходит по центру марша. Края ступеней остаются открытыми, поэтому в комнату попадает больше света. Важно заранее согласовать места, где балка соединяется с перекрытием и полом.','Открытая лестница со светлыми ступенями на одной балке'],
 canopy:['Навесы','canopy','Навес для машины или террасы','Над парковкой нужно оставить место для открытых дверей и багажника. Для террасы важно, куда будет уходить вода с кровли. Пришлите размеры площадки и фото со стороны подъезда.','Стальной навес над стоянкой у дома'],
 outdoor:['Уличные лестницы','stairs','Наружная лестница','Для отдельного входа на второй этаж подберём площадку, ступени и ограждение. Учтём направление открывания двери, отвод воды и защиту металла от коррозии.','Наружный металлический марш вдоль деревянного фасада'],
 rail:['Перила и ограждения','other','Ограждение лестницы','Для расчёта измерьте длину наклонных участков по линии поручня и добавьте горизонтальные участки на площадках. Если ограждение нужно с двух сторон, посчитайте обе.','Тёмные стальные стойки и деревянный поручень'],
 deck:['Антресольные этажи','other','Антресольный этаж','Дополнительный уровень можно использовать под рабочее место или хранение. До расчёта важно знать высоту помещения, назначение площадки и допустимые места установки опор.','Металлическая антресоль с рабочим местом'],
 tech:['Производственные лестницы','stairs','Технические лестницы','Для цеха, склада или доступа к оборудованию нужны данные о нагрузке, схеме проходов и условиях эксплуатации. Для пожарной или эвакуационной лестницы пришлите проектные требования, чтобы мы оценили возможность выполнения работ.'],
 porch:['Крыльцо','other','Крыльцо дома','Размеры площадки зависят от высоты порога и направления открывания двери. Укажите, нужны ли перила с обеих сторон, ступени и козырёк.'],
 entry:['Входные группы','other','Входная группа','Площадка перед входом, лестница, козырёк и перила могут быть выполнены в одном стиле. Обозначьте ширину прохода и пришлите фото фасада вместе с подходом к двери.'],
 other:['По своему эскизу','other','Другая конструкция','Опишите изделие, приложите эскиз или чертёж и укажите место монтажа. Уточним, можем ли взять заказ.']
};
const ids=Object.keys(data), models=ids.filter(id=>data[id][4]);
const modelName=id=>data[id]?.[2]||'Каркас по акции';
const panel=$('#panel'), body=$('#panelBody'), privacy=$('#privacy');
const title=(label,name)=>'<div class="eyebrow">'+label+'</div><h2 id="panelTitle" tabindex="-1">'+name+'</h2>';
function show(html,preview=false){
 panel.classList.toggle('preview',preview);body.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('#panelTitle')?.focus({preventScroll:true});
}
function dismiss(){
 if(panel.open) panel.close();
}
const productHash=()=>ids.includes(location.hash.slice(1));
panel.addEventListener('close',()=>{
 if(productHash())history.replaceState(null,'',location.pathname+location.search+'#catalog');
 body.replaceChildren();
});
for(const el of [panel,privacy]){
 el.addEventListener('click',e=>{
  const box=el.getBoundingClientRect();
  if(e.target.closest('[data-close]')||(e.target===el&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)))el.close();
 });
}
const burger=$('.burger'), nav=$('#navigation'),cat=$('#menuCatalog'), sub=$('#subnav');
function toggleCat(open){cat.setAttribute('aria-expanded',open);sub.hidden=!open}
function menu(open){nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);toggleCat(false)}
cat.onclick=()=>toggleCat(sub.hidden);
burger.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);hideTips()}});
window.matchMedia('(max-width:1110px)').addEventListener('change',()=>menu(false));
$('#promo').hidden=!offer.enabled;
$('[data-promo]').textContent=price('promo');
if(!offer.enabled) $('.faq details:nth-child(5) p').textContent='Способ оплаты, аванс, доставку и монтаж согласуем до запуска работ и указываем в договоре.';

const slides=[
 ['double','Лестницы на<br>металлокаркасе',$('#intro').textContent,[[75,32,'Стальные стойки'],[62,70,'Деревянные ступени']]],
 ['canopy','Навесы для авто<br>и террас','Подберём кровлю и расположение опор. Изготовим и установим навес по размерам вашей площадки.',[[73,30,'Фальцевая кровля'],[86,60,'Стальные опоры']]],
 ['mono','Лестницы на<br>монокосоуре','Оставьте больше света в интерьере. Ступени крепятся к одной опорной балке по центру марша.',[[74,42,'Стеклянное ограждение'],[64,69,'Центральная балка']]],
 ['outdoor','Уличные<br>лестницы','Для отдельного входа в дом, мастерскую или офис. Учтём высоту порога, расположение двери и площадки.',[[78,34,'Стальные перила'],[63,64,'Решётчатые ступени']]]
];
let current=0;
function hideTips(){ $$('.spot').forEach(el=>el.setAttribute('aria-expanded','false')) }
function slide(index){
 current=(index+slides.length)%slides.length;
 const [id,head,description,spots]=slides[current];
 const scene=$('.scene');
 let picture=$('img[data-id="'+id+'"]',scene);
 if(!picture){
  picture=new Image();picture.alt='';picture.dataset.id=id;picture.src='assets/'+id+'.webp';scene.append(picture);
 }
 $$('img',scene).forEach(el=>el.classList.toggle('active',el===picture));
 $('h1').innerHTML=head;$('#intro').textContent=description;
 $('#slideNumber').textContent='0'+(current+1);$('.track').style.setProperty('--slide',current*100+'%');
 $('#slideName strong').textContent=data[id][0];$('#heroView').dataset.view=id;
 $('#heroQuote').dataset.quote=id;
 $('#hotspots').innerHTML=spots.map(([x,y,label])=>'<div class="point" style="left:'+x+'%;top:'+y+'%"><button class="spot" aria-expanded="false" aria-label="'+label+'">'+icon('plus')+'</button><span class="tip">'+label+'</span></div>').join('');
}
$('.scene img').dataset.id='double';slide(0);
$('#prev').onclick=()=>slide(current-1);$('#forward').onclick=()=>slide(current+1);
$('#slideName').onclick=()=>{location.hash=slides[current][0]};
let finger;
$('.hero').addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
$('.hero').addEventListener('touchend',e=>{
 if(!finger||e.target.closest('header,button,a'))return;
 const x=e.changedTouches[0].clientX-finger.clientX,y=e.changedTouches[0].clientY-finger.clientY;
 if(Math.abs(x)>65&&Math.abs(y)<45)slide(current+(x<0?1:-1));
 finger=null;
},{passive:true});

function filterCatalog(f){
 const match=id=>f==='all'||data[id][1]===f;
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===f));
 $('#items').innerHTML=models.filter(match).map(id=>'<a class="card" href="#'+id+'"><div class="card-img"><img loading="lazy" src="assets/'+id+'.webp" alt="'+data[id][4]+'"><span class="tag3d">'+icon('cube')+'3D</span></div><div class="card-text"><div><h3>'+data[id][0]+'</h3><p>'+price(id)+'</p></div><span class="arrow">'+icon('ne')+'</span></div></a>').join('');
 $('#other-products').innerHTML=ids.filter(id=>!models.includes(id)&&match(id)).map(id=>'<a class="text-link" href="#'+id+'">'+data[id][0]+icon('ne')+'</a>').join('');
}
filterCatalog('all');
function details(id){
 const item=data[id],hasModel=models.includes(id);
 const image=hasModel?'<button class="modal-photo" aria-label="Изменить размер визуализации"><img alt="'+item[4]+'" src="assets/'+id+'.webp">'+icon('expand')+'</button>':'';
 show(image+'<div class="inset">'+title(hasModel?'Визуализация':'Каталог',item[2])+'<div class="modal-price">'+price(id)+'</div><p>'+item[3]+'</p>'+
 (id==='double'&&offer.enabled?'<div class="estimate"><strong>Акция · '+price('promo')+'</strong><p>'+promoDetails+'</p><button class="text-link" data-quote="promo">Выбрать акцию '+icon('ne')+'</button></div>':'')+
 '<div class="actions"><button data-quote="'+id+'" class="btn primary">Рассчитать стоимость '+icon('ne')+'</button>'+(hasModel?'<a class="btn dark" href="#constructor" data-view="'+id+'">'+icon('cube')+'Настроить в 3D</a>':'')+'</div></div>',hasModel);
}
function route(){
 menu(false);
 if(productHash())details(location.hash.slice(1));
 else{dismiss();if(location.hash==='#other-products'||location.hash==='#catalog')filterCatalog('all')}
}
window.addEventListener('hashchange',route);
$('#priceList').innerHTML=[...(offer.enabled?['promo']:[]),'double','mono','rail','deck','outdoor','canopy'].map(id=>'<button data-quote="'+id+'" class="price-row"><span>'+(id==='promo'?'По акции · один пролёт':modelName(id))+'</span><span>'+price(id)+'</span>'+icon('ne')+'</button>').join('');
const frameColors={'Графит':'#303336','Чёрный':'#18181a','Светло-серый':'#b4b6b3','Белый':'#f1f0e9','Бронза':'#795143'};
const woodColors={'Дуб':'#bc844e','Ясень':'#d6b88b','Орех':'#865632','Венге':'#533627'};
let frame='Графит',wood='Дуб';
const kind=$('#kind'), rails=$('#rails');
kind.innerHTML=models.map(id=>'<option value="'+id+'">'+data[id][0]+'</option>').join('');
let viewer;
function viewOptions(){
 return {model:kind.value,frame:frameColors[frame],wood:woodColors[wood],railing:kind.value==='rail'||rails.checked,...Object.fromEntries($$('#sizes input').map(el=>[el.name,+el.value]))}
}
function update(){
 const opts=viewOptions();
 if(!viewer)viewer=window.createStairView($('#model'),opts);else viewer.update(opts)
}
function palette(id,label,colors,selected){
 $('#'+id+'Colors').innerHTML='<div class="colorpicker"><div class="label">'+label+'<span>'+selected+'</span></div><div role="group" aria-label="'+label+'">'+Object.entries(colors).map(([name,color])=>'<button class="swatch" style="--paint:'+color+'" data-color="'+id+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(name===selected)+'"></button>').join('')+'</div></div>';
}
function palettes(){
 palette('frame','Цвет металла',frameColors,frame);
 palette('wood','Оттенок дерева',woodColors,wood);
}
function studio(id){
 kind.value=id;
 const canopy=id==='canopy',isRail=id==='rail';
 const ranges=canopy?[['width','Ширина',250,750,360],['length','Длина',250,950,550],['height','Высота',200,400,260]]:[[ 'width','Ширина марша',65,180,90],...isRail?[]:[['height','Высота подъёма',180,450,290]]];
 $('#sizes').innerHTML=ranges.map(([key,label,min,max,num])=>'<label class="range">'+label+'<output>'+num+' см</output><input type="range" name="'+key+'" min="'+min+'" max="'+max+'" step="5" value="'+num+'"></label>').join('');
 $('#railOption').hidden=isRail||canopy;$('#woodColors').hidden=canopy||id==='outdoor';
 rails.checked=true;
 update();viewer.reset();
}
palettes();studio('double');
kind.onchange=()=>studio(kind.value);rails.onchange=update;
$('#sizes').oninput=e=>{e.target.previousElementSibling.value=e.target.value+' см';update()};
$('#turnLeft').onclick=()=>viewer.rotate(-24);$('#turnRight').onclick=()=>viewer.rotate(24);$('#resetView').onclick=()=>viewer.reset();
$('#model').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();viewer.rotate(e.key==='ArrowLeft'?-15:15)}};
// Параметры расчёта и файлы живут только в диалоге до отправки.
const staircaseIds=['double','mono','outdoor','tech'];
const choices=[...(offer.enabled?['promo']:[]),...ids];
const fieldNames={handrail:'Поручень',height:'Высота подъёма, см',width:'Ширина марша, см',length:'Длина проёма, см',shape:'Форма',steps:'Ступени',coating:'Покрытие',frame:'Цвет каркаса',rails:'Перила',meters:'Длина перил, м',area:'Площадь, м²',roof:'Кровля',usage:'Назначение',location:'Город или посёлок',type:'Тип объекта'};
let quoteId='double', draft={}, contact={}, photo=null, flow='quote';
const unitPrice=id=>id==='rail'?'пог. м':id==='deck'?'м²':'';
function initial(id,mode='quote',values={}){
 quoteId=id;draft=values;flow=mode;contact={};photo=null;
 if(mode==='quote')selector();else formPage();
}
function input(key,label,placeholder,step=1){
 return '<label class="field">'+label+'<input name="'+key+'" type="number" inputmode="'+(step===1?'numeric':'decimal')+'" min="'+step+'" step="'+step+'" max="100000" placeholder="'+placeholder+'" value="'+esc(draft[key]||'')+'"></label>';
}
function dropdown(key,label,list){
 const opts=['Уточнить позже',...list];
 return '<label class="field">'+label+'<select name="'+key+'">'+opts.map(item=>'<option'+(draft[key]===item?' selected':'')+'>'+item+'</option>').join('')+'</select></label>';
}
function productSelect(id){
 return '<label class="field">Изделие<select id="product">'+choices.map(v=>'<option value="'+v+'"'+(v===id?' selected':'')+'>'+(v==='promo'?'Акция · один пролёт за '+price(v):modelName(v))+'</option>').join('')+'</select></label>';
}
function measureLabels(id){
 return id==='canopy'?{...fieldNames,width:'Ширина, см',height:'Высота проезда, см',length:'Длина, см'}:id==='deck'?{...fieldNames,height:'Высота площадки, см'}:fieldNames;
}
function configFields(id){
 const size=measureLabels(id);
 const dimensions=(names,examples)=>'<div class="fields three">'+names.map((k,i)=>input(k,size[k],examples[i])).join('')+'</div>';
 const finish=dropdown('coating','Покрытие',['Грунт','Окраска','Порошковая окраска'])+dropdown('frame','Цвет металла',[...Object.keys(frameColors),'Другой']);
 const railsField=dropdown('rails','Ограждение',['С перилами','Без перил']);
 const extra='<div class="fields">'+finish+'</div>';
 let fields='';
 if(staircaseIds.includes(id)||id==='promo'){
  fields=dimensions(['height','width','length'],[290,90,360]);
  if(id!=='promo'){
   fields+='<div class="fields">'+dropdown('shape','Форма лестницы',['Прямая','С поворотом на 90°','С поворотом на 180°','Другая'])+railsField+dropdown('steps','Ступени',['Только каркас','Дуб','Ясень','Орех','Венге','Сосна','Металл','Другой материал'])+dropdown('frame','Цвет металла',[...Object.keys(frameColors),'Другой'])+dropdown('coating','Покрытие',['Грунт','Окраска','Порошковая окраска'])+'</div>';
  }
 }else if(id==='canopy'){
  fields=dimensions(['width','length','height'],[360,550,260])+'<div class="fields">'+dropdown('usage','Для чего нужен навес',['Для машины','Для двух машин','Над террасой','Над входом','Над площадкой'])+dropdown('roof','Кровля',['Поликарбонат','Профлист','Фальцевая','Металлочерепица','Другая'])+finish+'</div>';
 }else if(id==='rail'){
  fields=input('meters',size.meters,'Например, 6,5',.01)+'<div class="fields">'+input('width',size.width,'90')+dropdown('handrail','Поручень',['Дуб','Ясень','Орех','Венге','Металл'])+finish+'</div>';
 }else if(id==='deck'){
  fields='<div class="fields">'+input('area',size.area,'25',.01)+input('height',size.height,'290')+input('width',size.width,'90')+railsField+dropdown('steps','Ступени',['Дуб','Ясень','Орех','Венге','Металл','Только каркас'])+dropdown('frame','Цвет металла',[...Object.keys(frameColors),'Другой'])+'</div>';
 }else if(id!=='other'){fields=dimensions(['height','width'],[65,140])+extra}
 return fields;
}
function selection(){
 return Object.fromEntries([...new FormData($('#config')).entries()].filter(([,v])=>v&&v.trim()&&v!=='Уточнить позже'))
}
function estimate(id,v){
 const rate=prices[id],u=unitPrice(id),amount=Number(v.meters||v.area);
 if(id==='promo')return [price(id)+' по акции',promoDetails];
 if(id==='canopy'&&v.length&&v.width)return ['Площадь в плане — '+new Intl.NumberFormat('ru-RU',{maximumFractionDigits:3}).format(v.length*v.width/10000)+' м²','Стоимость зависит от опор, кровли и основания. Подготовим смету по вашим размерам.'];
 if(u&&rate&&amount>0)return ['от '+money(rate*amount),amount.toLocaleString('ru-RU')+' '+u+' × '+money(rate)+'. Предварительная оценка. Монтаж и отделку уточним по проекту.'];
 return [price(id),id==='double'||id==='mono'?'Стоимость каркаса. Отделка, монтаж и доставка зависят от комплектации и адреса.':u?'Введите '+(id==='rail'?'длину':'площадь')+', чтобы узнать ориентировочную сумму.':'Уточним комплектацию и подготовим индивидуальный расчёт.'];
}
function selector(){
 show('<div class="inset">'+title('Шаг 1 из 2','Расчёт стоимости')+'<p>Укажите известные размеры. Остальное можно обсудить с мастером.</p><form id="config">'+productSelect(quoteId)+'<button type="button" id="photoQuick" class="text-link">'+icon('clip')+'Приложить фото без замеров</button><div id="configFields"></div><label class="field">Город или посёлок<input type="text" name="location" maxlength="120" value="'+esc(draft.location||'')+'" placeholder="Куда доставить заказ"></label><div class="estimate" aria-live="polite"></div><button type="submit" class="btn primary">Перейти к заявке '+icon('next')+'</button></form></div>');
 const config=$('#config');
 function calc(){const [name,info]=estimate(quoteId,selection());$('.estimate',config).innerHTML='<strong>'+name+'</strong><p>'+info+'</p>'}
 function refresh(){
  $('#configFields').innerHTML=configFields(quoteId);calc()
 }
 refresh();
 $('#product').onchange=e=>{quoteId=e.target.value;draft={};refresh()};
 config.oninput=calc;
 config.onsubmit=e=>{e.preventDefault();draft=selection();formPage()};
 $('#photoQuick').onclick=()=>{draft={location:config.elements.location.value};formPage()};
}
function selectedDetails(){
 if(flow==='call')return 'Заказ обратного звонка';
 if(flow==='review')return 'Отзыв о работе';
 const fields=measureLabels(quoteId);
 return [modelName(quoteId),...Object.entries(draft).filter(([,v])=>v).map(([key,val])=>fields[key]+' — '+val),estimate(quoteId,draft)[0]].join('\n');
}
function formPage(){
 const call=flow==='call',review=flow==='review',direct=flow==='photo';
 const caption=call?'Заказать звонок':review?'Оставить отзыв':direct?'Расчёт по фото':'Заявка на расчёт';

 const back=flow==='quote'?'<button class="back-step">'+icon('next')+'Изменить параметры</button>':'';
 const intro=call?'Оставьте телефон, чтобы мастер мог с вами связаться.':review?'Расскажите, что мы изготовили и как прошла установка. Ваш отзыв увидит мастер.':direct?'Покажите место установки или приложите чертёж. Если знаете размеры, добавьте их в комментарии.':'';
 const uploader=call||review?'':'<div class="upload-row"><label class="upload">'+icon('clip')+'<span>Прикрепить фото или чертёж</span><input id="file" class="visually-hidden" type="file" accept=".jpg,.jpeg,.webp,.png,.pdf"></label><button type="button" class="circle" id="unfile" hidden aria-label="Убрать файл">'+icon('close')+'</button></div><p class="note">Один файл JPG, PNG, WebP или PDF до 8 МБ</p>';
 show('<div class="inset">'+back+title(flow==='quote'?'Шаг 2 из 2':'Ковмет',caption)+(intro?'<p>'+intro+'</p>':'')+(flow==='quote'?'<div class="summary">'+esc(selectedDetails())+'</div>':'')+
 '<form id="lead">'+(direct?productSelect(quoteId):'')+'<div class="fields"><label class="field">Имя<input name="name" placeholder="Как к вам обращаться" maxlength="100" autocomplete="name" value="'+esc(contact.name||'')+'"></label><label class="field">Телефон *<input name="phone" type="tel" placeholder="+375 (__) ___-__-__" autocomplete="tel" required maxlength="35" value="'+esc(contact.phone||'')+'"></label></div>'+
 (call?'':'<label class="field">'+(review?'Ваш отзыв *':'Комментарий')+'<textarea name="notes" maxlength="3000" '+(review?'required':'')+' placeholder="'+(review?'Что вам понравилось или что можно улучшить?':'Размеры, пожелания, удобное время для звонка')+'">'+esc(contact.notes||'')+'</textarea></label>')+uploader+
 '<p class="note">Сформируйте сообщение и отправьте его мастеру на номер <a href="tel:+375296017646">+375 (29) 601-76-46</a>. Отправку вы подтвердите в своём приложении.</p>'+
 '<div class="error" role="alert"></div><button class="btn primary" type="submit">Подготовить сообщение</button></form></div>');
 const f=$('#lead'),error=$('.error',f);
 if(direct)$('#product').onchange=e=>{quoteId=e.target.value};
 if(back)$('.back-step').onclick=()=>{contact=Object.fromEntries(new FormData(f));selector()};
 const file=$('#file');
 if(file){
  function fileName(){$('.upload span').textContent=photo?photo.name:'Прикрепить фото или чертёж';$('#unfile').hidden=!photo}
  fileName();
  file.onchange=()=>{
   const next=file.files[0];if(!next)return;
   error.textContent='';photo=null;
   if(next.size>8388608||!next.size)error.textContent='Нужен непустой файл размером до 8 МБ.';
   else if(!/\.(png|jpe?g|webp|pdf)$/i.test(next.name))error.textContent='Подойдут JPG, PNG, WebP или PDF.';
   else photo=next;
   file.value='';fileName()
  };
  $('#unfile').onclick=()=>{photo=null;file.value='';fileName();error.textContent=''};
 }
 f.onsubmit=async e=>{
  e.preventDefault();error.textContent='';
  const values=new FormData(f),phone=values.get('phone').trim();
  if(!/^[+0-9()\s.-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))){error.textContent='Проверьте номер телефона. Укажите от 7 до 15 цифр.';f.elements.phone.focus();return}
  const message=(values.get('notes')||'').trim();
  if(review&&!message){error.textContent='Добавьте текст отзыва.';return}
  values.delete('notes');
  const text=selectedDetails()+(message?'\n\n'+message:'');
  contact=Object.fromEntries(values);
  const content=['Ковмет',text,values.get('name').trim(),phone].filter(Boolean).join('\n');
  const canShare=!!navigator.share&&(!photo||!!navigator.canShare?.({files:[photo]}));
  const photoHelp=photo?' Для SMS или при копировании прикрепите файл отдельно.':'';
  show('<div class="inset"><button class="back-step">Изменить данные</button>'+title('Ковмет','Сообщение готово')+'<p>Отправьте его мастеру на номер <a href="tel:+375296017646">+375 (29) 601-76-46</a>.'+photoHelp+'</p><div class="summary" id="letter">'+esc(content)+'</div>'+(photo?'<p class="note">'+esc(photo.name)+'</p>':'')+'<div class="actions">'+(canShare?'<button class="btn primary" id="share">Поделиться</button>':'')+'<a class="btn dark" id="sms">Открыть SMS</a><button class="text-link" id="copy">Скопировать текст</button></div><p class="note" role="status"></p></div>');
  $('.back-step').onclick=formPage;
  const status=$('[role=status]',body);
  $('#sms').href='sms:+375296017646'+(/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(content);
  $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(content);status.textContent='Текст скопирован.'}catch{const range=document.createRange();range.selectNodeContents($('#letter'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent='Скопируйте выделенный текст.'}};
  if(canShare)$('#share').onclick=async()=>{try{await navigator.share({text:content,...(photo?{files:[photo]}:{})})}catch(e){if(e.name!=='AbortError')status.textContent='Скопируйте сообщение и отправьте его мастеру.'}};
 };
}
$('#sendModel').onclick=()=>{
 const o=viewOptions(),v={width:o.width,frame};
 if(o.model!=='rail')v.height=o.height;else v.handrail=wood;
 if(o.model==='canopy')v.length=o.length;
 else if(o.model!=='rail'){v.rails=o.railing?'С перилами':'Без перил';v.steps=o.model==='outdoor'?'Металл':wood;if(o.model!=='deck')v.shape='Прямая'}
 initial(o.model,'quote',v);
};
const guides=[
 ['mono','Как выбрать лестницу для узкого проёма',[
 ['Начните с двух этажей','Измерьте проём по узкой и длинной сторонам. Затем отметьте расстояние от чистого пола внизу до чистого пола наверху. Высота до потолка здесь не подходит, поскольку не учитывает толщину перекрытия.'],
 ['Проверьте начало и конец марша','На плане нижнего этажа покажите, где проходят люди и в какую сторону открываются двери. На верхнем отметьте, куда выходит последний шаг. Снимите проём снизу и со второго этажа.'],
 ['Сравните варианты поворота','Для вытянутого помещения рассмотрите прямой марш, для угла — поворот на 90°. Два встречных марша с площадкой помогают использовать широкий, но короткий проём. На чертеже нужно проверить высоту прохода над каждой частью подъёма.']]],
 ['rail','Что обсудить со столяром до сварки каркаса',[
 ['Толщина отделки','Согласуйте толщину ступени, способ крепления и выступ её передней кромки. Мастеру нужна и толщина чистого пола на обоих этажах. Если покрытия разные, отметьте их отдельно.'],
 ['Вид снизу','У открытого марша снизу видны пластины, отверстия и крепёж. Решите, какие части останутся на виду, а какие закроет обшивка. Согласуйте образцы дерева и покрытия металла при дневном свете.'],
 ['Установка перил','Передайте мастеру схему стоек и согласуйте, где проходит поручень. Крепления к стали и к ступеням требуют разной подготовки. Это лучше решить до покраски.']]],
 ['canopy','Как подобрать размеры навеса для машины',[
 ['Отметьте реальные границы','Поставьте автомобиль на площадку. Откройте двери и багажник. Отметьте крайние точки на земле и добавьте место, чтобы можно было пройти с покупками или поставить коляску.'],
 ['Проверьте въезд','Сфотографируйте парковку от ворот. Отметьте на фото, где проходят створки и как машина поворачивает. Укажите высоту с багажным боксом, если он бывает на крыше.'],
 ['Посмотрите на водостоки','Отметьте, куда уходит вода с крыши дома и где расположен проход к двери. Сделайте общий снимок участка, чтобы при подборе уклона кровли учесть соседние строения и пешеходные дорожки.']]]
];
$('#articles').innerHTML=guides.map(([id,name],i)=>'<button class="read" data-read="'+i+'"><img src="assets/'+id+'.webp" alt="" loading="lazy"><div><h3>'+name+'</h3>'+icon('ne')+'</div></button>').join('');
$('#portfolio').hidden=$('a[href="#portfolio"]').hidden=!projects.length;
$('#built').innerHTML=projects.map((item,i)=>'<button type="button" data-built="'+i+'" class="read"><img loading="lazy" src="assets/'+esc(item.file)+'" alt=""><div><h3>'+esc(item.title)+'</h3>'+icon('ne')+'</div></button>').join('');
$('#reviews').hidden=$('a[href="#reviews"]').hidden=!reviews.length;
$('#comments').innerHTML=reviews.map(r=>'<article><h3>'+esc(r.name)+'</h3><p>'+esc(r.text)+'</p></article>').join('');
document.addEventListener('click',e=>{
 const btn=e.target.closest('a,button');
 const wasOpen=btn?.getAttribute('aria-expanded')==='true';
 if(!e.target.closest('.point'))hideTips();
 if(!e.target.closest('.dropdown'))toggleCat(false);
 if(!e.target.closest('nav,.burger')||btn?.matches('nav a'))menu(false);
 if(!btn)return;
 const d=btn.dataset;
 if(btn.matches('.spot')){hideTips();btn.setAttribute('aria-expanded',!wasOpen);return}
 if(btn.matches('.modal-photo')){btn.classList.toggle('enlarged');return}
 if(d.filter)filterCatalog(d.filter);
 if(d.view){studio(d.view);dismiss()}
 if(d.color){
  const val=btn.getAttribute('aria-label');
  if(d.color==='frame')frame=val;else wood=val;
  palettes();$('.swatch[data-color="'+d.color+'"][aria-pressed=true]').focus({preventScroll:true});update();
 }
 if(d.quote)initial(d.quote);
 if('photo' in d)initial('other','photo');
 if('call' in d)initial('other','call');
 if('feedback' in d)initial('other','review');
 if('policy' in d)privacy.showModal();
 if('built' in d){
  const item=projects[Number(d.built)],id=ids.includes(item.kind)?item.kind:'other';
  show('<button class="modal-photo" aria-label="Изменить размер фотографии"><img alt="'+esc(item.title)+'" src="assets/'+esc(item.file)+'">'+icon('expand')+'</button><div class="inset">'+title('Выполненный заказ',esc(item.title))+'<p>'+esc(item.text)+'</p><div class="actions"><button class="btn primary" data-similar="'+d.built+'" data-quote="'+id+'">Хочу похожий вариант '+icon('ne')+'</button></div></div>',true)
 }
 if('similar' in d)contact.notes='По примеру «'+projects[Number(d.similar)].title+'». ';
 if('read' in d){
  const [id,name,groups]=guides[Number(d.read)];
  show('<div class="inset">'+title('Памятка',name)+groups.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')+'<div class="actions"><button class="btn primary" data-quote="'+id+'">Запросить расчёт '+icon('ne')+'</button></div></div>')
 }
 if(btn.hash&&btn.hash===location.hash)route();
});
route();
})();
