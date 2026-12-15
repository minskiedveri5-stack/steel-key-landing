const $=s=>document.querySelector(s);
const projects=[
 [27,'Крыльцо с навесом и коваными перилами',1],
 [25,'Ограждение лестницы на второй этаж',2],
 [7,'Наружная лестница на опорах',1],
 [14,'Кованые перила вдоль марша',2],
 [24,'Входная группа с двумя маршами',1],
 [34,'Ограждение с деревянным поручнем',2]
];
let index=0;
function slide(direction){
 index=(index+direction+3)%3;
 const [photo,caption]=projects[index];
 $('#cover').src='photo/'+photo+'.jpg';
 $('#cover').alt=caption;
 $('#position').textContent='0'+(index+1)+' / 03';
}
$('#prev').onclick=()=>slide(-1);
$('#next').onclick=()=>slide(1);
const menu=$('.menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
$('#nav').onclick=()=>{menu.setAttribute('aria-expanded','false');$('#nav').classList.remove('open')};
for(const id of ['#lead','#bottom','#modal']){
 const form=$('#callback').content.firstElementChild.cloneNode(true);
 $(id).append(form);
 const phone=form.elements.phone;
 phone.oninput=()=>phone.setCustomValidity('');
 form.onsubmit=e=>{
  const v=phone.value.trim();
  if(!/^[+]?[0-9 ()-]+$/.test(v)||!/^([0-9]{9,15})$/.test(v.replace(/\D/g,''))){
   e.preventDefault();phone.setCustomValidity('Проверьте номер телефона с кодом оператора');phone.reportValidity();
  }
 };
}
const dialog=$('dialog');
function show(title,photo){
 $('#large').hidden=!photo;
 if(photo){$('#large').src='photo/'+photo+'.jpg';$('#large').alt=title}
 $('#choice').textContent=title;
 $('#modal form').elements.comments.value='Прошу перезвонить для расчёта. Интересует: '+title;
 dialog.showModal();
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&e.target.getBoundingClientRect().left>e.clientX)dialog.close()};
for(const button of document.querySelectorAll('[data-product]')){
 button.insertAdjacentHTML('beforeend','<svg><use href="#right"/></svg>');
 button.onclick=()=>show(button.dataset.product);
}
for(const [photo,title,filter] of projects){
 const btn=document.createElement('button');
 btn.dataset.type=filter;
 btn.innerHTML='<img loading="lazy" alt="" src="photo/'+photo+'.jpg">'+title;
 btn.onclick=()=>show(title,photo);
 $('.gallery').append(btn);
}
const filters=document.querySelectorAll('.filters button');
filters.forEach((button,i)=>button.onclick=()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',b===button));
 document.querySelectorAll('.gallery button').forEach(b=>b.hidden=!!i&&Number(b.dataset.type)!==i);
});
