(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* Mobile nav */
var burger=$('#burger'),links=$('#navLinks');
function setMenu(o){links.classList.toggle('open',o);burger.setAttribute('aria-expanded',String(o));burger.setAttribute('aria-label',o?'Close menu':'Open menu')}
burger.addEventListener('click',function(){setMenu(!links.classList.contains('open'))});
$$('a',links).forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

/* Tabs */
var tabs=$$('.tab');
function selectTab(key,focus){
  tabs.forEach(function(t){
    var on=t.id==='tab-'+key;
    t.classList.toggle('is-active',on);t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;
    var p=document.getElementById(t.getAttribute('aria-controls'));
    p.hidden=!on;p.classList.toggle('is-active',on);
    if(on&&focus)t.focus();
  });
}
tabs.forEach(function(t,i){
  t.addEventListener('click',function(){selectTab(t.id.replace('tab-',''))});
  t.addEventListener('keydown',function(e){
    var n=null;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')n=tabs[(i+1)%tabs.length];
    if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=tabs[(i-1+tabs.length)%tabs.length];
    if(n){e.preventDefault();selectTab(n.id.replace('tab-',''),true)}
  });
});
$$('[data-tab-link]').forEach(function(a){a.addEventListener('click',function(){selectTab(a.getAttribute('data-tab-link'))})});

/* Booking modal */
var LOCS={
  pvb:{name:'Ponte Vedra Beach',addr:'330 A1A N #321, Ponte Vedra Beach, FL 32082',hours:{1:[7.5,17],2:[7.5,17],3:[7.5,17],4:[7.5,17],5:[7.5,16]},text:'Mon\u2013Thu 7:30 AM\u20135:00 PM \u00b7 Fri 7:30 AM\u20134:00 PM'},
  jax:{name:'Jacksonville (Point Meadows)',addr:'7741 Point Meadows Dr #104, Jacksonville, FL 32256',hours:{1:[7.5,17],2:[7.5,17],3:[7.5,17],4:[7.5,17],5:[7.5,17]},text:'Mon\u2013Fri 7:30 AM\u20135:00 PM'}
};
var CATS={medspa:'Med Spa & Aesthetics',vein:'Vein & Lymphedema Care'};
var modal=$('#modal'),card=$('.modal-card',modal),form=$('#bookForm'),confirmEl=$('#confirm'),dateEl=$('#date'),slotsEl=$('#slots'),errEl=$('#err'),hint=$('#hours-hint');
var chosen=null,lastFocus=null;

function pad(n){return n<10?'0'+n:''+n}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function fmt(h){var H=Math.floor(h),m=Math.round((h-H)*60),ap=H>=12?'PM':'AM',h12=H%12||12;return h12+':'+pad(m)+' '+ap}
function val(n){var r=form.querySelector('input[name="'+n+'"]:checked');return r?r.value:''}
function parseDate(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])}

function nextOpen(from){var d=new Date(from);for(var i=0;i<8;i++){var dow=d.getDay();if(dow>=1&&dow<=5)return d;d.setDate(d.getDate()+1)}return d}

function renderSlots(){
  var loc=LOCS[val('loc')];chosen=null;slotsEl.innerHTML='';errEl.hidden=true;
  hint.textContent=loc.name+' hours: '+loc.text+' \u00b7 Closed Sat\u2013Sun';
  if(!dateEl.value)return;
  var d=parseDate(dateEl.value),rng=loc.hours[d.getDay()];
  if(!rng){slotsEl.innerHTML='<p class="hint" style="margin:0">This office is closed on '+d.toLocaleDateString('en-US',{weekday:'long'})+'s. Please choose a weekday.</p>';return}
  var now=new Date(),isToday=iso(now)===dateEl.value,cur=now.getHours()+now.getMinutes()/60,count=0;
  for(var t=rng[0];t<=rng[1]-0.5;t+=0.5){
    if(isToday&&t<=cur)continue;
    var b=document.createElement('button');b.type='button';b.className='slot';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.textContent=fmt(t);b.dataset.t=t;
    b.addEventListener('click',pick);slotsEl.appendChild(b);count++;
  }
  if(!count)slotsEl.innerHTML='<p class="hint" style="margin:0">No more times today. Please choose another day.</p>';
}
function pick(e){
  $$('.slot',slotsEl).forEach(function(s){s.setAttribute('aria-checked','false')});
  e.currentTarget.setAttribute('aria-checked','true');chosen=e.currentTarget.textContent;errEl.hidden=true;
}
function openModal(opts){
  opts=opts||{};lastFocus=document.activeElement;
  form.hidden=false;confirmEl.hidden=true;form.reset();
  var today=new Date(),min=new Date(today.getFullYear(),today.getMonth(),today.getDate());
  dateEl.min=iso(min);dateEl.value=iso(nextOpen(min));
  if(opts.loc)form.querySelector('input[name="loc"][value="'+opts.loc+'"]').checked=true;
  if(opts.cat)form.querySelector('input[name="cat"][value="'+opts.cat+'"]').checked=true;
  renderSlots();
  modal.hidden=false;document.body.classList.add('lock');
  setTimeout(function(){card.focus()},30);
}
function closeModal(){modal.hidden=true;document.body.classList.remove('lock');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$$('[data-open-booking]').forEach(function(b){b.addEventListener('click',function(){openModal({loc:b.getAttribute('data-loc'),cat:b.getAttribute('data-cat')})})});
$$('[data-close]',modal).forEach(function(b){b.addEventListener('click',closeModal)});
document.addEventListener('keydown',function(e){
  if(modal.hidden)return;
  if(e.key==='Escape')closeModal();
  if(e.key==='Tab'){
    var f=$$('button:not([disabled]),input:not([disabled]),a[href]',modal).filter(function(el){return el.offsetParent!==null||el.type==='radio'});
    if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===card)){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  }
});
$$('input[name="loc"]',form).forEach(function(r){r.addEventListener('change',renderSlots)});
dateEl.addEventListener('change',renderSlots);

form.addEventListener('submit',function(e){
  e.preventDefault();
  var name=$('#name').value.trim(),phone=$('#phone').value.trim(),msg='';
  if(!dateEl.value)msg='Please choose a date.';
  else if(!chosen)msg='Please pick an available time.';
  else if(!name)msg='Please enter your name.';
  else if(phone.replace(/\D/g,'').length<10)msg='Please enter a valid phone number.';
  if(msg){errEl.textContent=msg;errEl.hidden=false;return}
  var loc=LOCS[val('loc')],d=parseDate(dateEl.value);
  var when=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' at '+chosen;
  $('#c-sum').textContent='Thank you, '+name.split(' ')[0]+'. Here is the preferred time you chose:';
  var list=$('#c-list');list.innerHTML='';
  [['Location',loc.name],['Address',loc.addr],['Service',CATS[val('cat')]],['Preferred time',when]].forEach(function(r){
    var row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=r[0];dd.textContent=r[1];row.appendChild(dt);row.appendChild(dd);list.appendChild(row);
  });
  form.hidden=true;confirmEl.hidden=false;card.scrollTop=0;card.focus();
});

/* Reveal on scroll */
var els=$$('.section-head,.tabs,.panel-grid,.split>*,.director>*,.loc,.cta-inner');
els.forEach(function(el){el.classList.add('reveal')});
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08});
  els.forEach(function(el){io.observe(el)});
}else els.forEach(function(el){el.classList.add('in')});
})();
