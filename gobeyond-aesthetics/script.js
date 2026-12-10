(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var burger=$('#burger'),links=$('#nav-links');
  burger.addEventListener('click',function(){var o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
  $$('#nav-links a').forEach(function(a){a.addEventListener('click',function(){links.classList.remove('open');burger.setAttribute('aria-expanded','false')})});

  // service filter tabs
  var tabs=$$('.tab'),cards=$$('#cards .card');
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.classList.remove('active');x.setAttribute('aria-selected','false')});
    t.classList.add('active');t.setAttribute('aria-selected','true');
    var f=t.dataset.filter;
    cards.forEach(function(c){var cats=c.dataset.cat.split(' ');c.classList.toggle('hide',!(f==='all'?c.tagName!=='FIGURE'||true:cats.indexOf(f)>-1))});
  })});

  // next 7 days for preferred day
  var day=$('#f-day'),d=new Date(),names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],mo=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],n=0;
  for(var i=1;n<7;i++){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);if(x.getDay()===0)continue;var o=document.createElement('option');o.textContent=names[x.getDay()]+', '+mo[x.getMonth()]+' '+x.getDate();day.appendChild(o);n++}

  // modals
  var last=null;
  function open(id,service){
    var m=$('#modal-'+id);if(!m)return;last=document.activeElement;
    if(id==='book'){
      $('#book-form-wrap').hidden=false;$('#book-done').hidden=true;$('#form-err').hidden=true;
      if(service){var s=$('#f-service');for(var i=0;i<s.options.length;i++){if(s.options[i].text===service||s.options[i].value===service){s.selectedIndex=i;break}}}
    }
    m.hidden=false;document.body.style.overflow='hidden';
    var f=m.querySelector('input,select,button.btn');if(f)setTimeout(function(){f.focus()},30);
  }
  function close(){$$('.modal').forEach(function(m){m.hidden=true});document.body.style.overflow='';if(last&&last.focus)last.focus()}
  document.addEventListener('click',function(e){
    var o=e.target.closest('[data-open]');if(o){e.preventDefault();open(o.dataset.open,o.dataset.service);return}
    if(e.target.closest('[data-close]'))close();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});

  $('#book-form').addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('#f-name'),ph=$('#f-phone'),em=$('#f-email');
    var okN=name.value.trim().length>1,okP=ph.value.replace(/\D/g,'').length>=10,okE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim());
    name.classList.toggle('bad',!okN);ph.classList.toggle('bad',!okP);em.classList.toggle('bad',!okE);
    if(!(okN&&okP&&okE)){$('#form-err').hidden=false;return}
    $('#done-text').textContent='Thanks, '+name.value.trim().split(' ')[0]+'. We would reach out to '+ph.value.trim()+' about "'+$('#f-service').value+'" for '+day.value+' ('+$('#f-time').value.toLowerCase()+').';
    $('#book-form-wrap').hidden=true;$('#book-done').hidden=false;e.target.reset();
  });
})();
