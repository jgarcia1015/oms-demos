(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* mobile menu */
  var toggle=$('#menuToggle'), links=$('#navLinks');
  toggle.addEventListener('click',function(){var o=links.classList.toggle('open');toggle.setAttribute('aria-expanded',o)});
  $$('a',links).forEach(function(a){a.addEventListener('click',function(){links.classList.remove('open');toggle.setAttribute('aria-expanded','false')})});

  /* tabs */
  var tabs=$$('[role=tab]');
  function selectTab(t){
    tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){selectTab(t)});
    t.addEventListener('keydown',function(e){
      var n=null;
      if(e.key==='ArrowRight')n=tabs[(i+1)%tabs.length];
      if(e.key==='ArrowLeft')n=tabs[(i+tabs.length-1)%tabs.length];
      if(e.key==='Home')n=tabs[0]; if(e.key==='End')n=tabs[tabs.length-1];
      if(n){e.preventDefault();selectTab(n);n.focus()}
    });
  });

  /* highlight today's hours */
  var today=new Date().getDay();
  var row=$('.hours tr[data-day="'+today+'"]'); if(row)row.classList.add('today');

  /* hours: [openHour, closeHour] 24h, by JS day index */
  var HOURS={1:[9,17],2:[9,17],3:[9,17],4:[9,17],5:[10,18],6:[10,15]};
  var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  var selT=$('#bkTreatment'), selD=$('#bkDay'), selH=$('#bkTime');
  var seen={};
  var groups=[];
  tabs.forEach(function(t,i){
    var g=document.createElement('optgroup');g.label=t.textContent.replace(/^\d+/,'').trim();
    $$('.svc-book',$('#panel-'+i)).forEach(function(b){
      var o=document.createElement('option');o.value=o.textContent=b.getAttribute('data-treatment').replace(/&amp;/g,'&');g.appendChild(o);
    });
    selT.appendChild(g);
  });
  var gen=document.createElement('option');gen.textContent='Not sure yet: general consultation';gen.value=gen.textContent;selT.insertBefore(gen,selT.firstChild);

  function fmt(h){var s=h%12||12;return s+':00 '+(h<12?'AM':'PM')}
  var dayList=[];
  (function(){
    var d=new Date();d.setHours(0,0,0,0);
    var now=new Date();
    for(var i=0;dayList.length<14&&i<30;i++){
      var c=new Date(d);c.setDate(d.getDate()+i);
      var h=HOURS[c.getDay()]; if(!h)continue;
      if(i===0&&now.getHours()>=h[1]-1)continue; // too late today
      dayList.push(c);
    }
    dayList.forEach(function(c,idx){
      var o=document.createElement('option');o.value=idx;
      o.textContent=DAYS[c.getDay()]+', '+MONTHS[c.getMonth()]+' '+c.getDate();selD.appendChild(o);
    });
  })();
  function fillTimes(){
    var c=dayList[+selD.value],h=HOURS[c.getDay()];selH.innerHTML='';
    var now=new Date(),sameDay=c.toDateString()===now.toDateString();
    for(var t=h[0];t<h[1];t++){
      if(sameDay&&t<=now.getHours())continue;
      var o=document.createElement('option');o.value=o.textContent=fmt(t);selH.appendChild(o);
    }
  }
  selD.addEventListener('change',fillTimes);fillTimes();

  /* modal */
  var modal=$('#bookingModal'), form=$('#bookingForm'), conf=$('#bkConfirm'), err=$('#bkError'), lastFocus=null;
  function open(treatment){
    lastFocus=document.activeElement;
    form.hidden=false;conf.hidden=true;err.hidden=true;
    if(treatment){treatment=treatment.replace(/&amp;/g,'&');$$('option',selT).forEach(function(o){if(o.value===treatment)selT.value=o.value})}
    modal.hidden=false;document.body.classList.add('modal-open');
    setTimeout(function(){selT.focus()},30);
  }
  function close(){modal.hidden=true;document.body.classList.remove('modal-open');if(lastFocus)lastFocus.focus()}
  $$('[data-open-booking]').forEach(function(b){b.addEventListener('click',function(){open(b.getAttribute('data-treatment'))})});
  $$('[data-close]',modal).forEach(function(b){b.addEventListener('click',close)});
  document.addEventListener('keydown',function(e){
    if(modal.hidden)return;
    if(e.key==='Escape')close();
    if(e.key==='Tab'){
      var f=$$('button,select,input,a[href]',modal).filter(function(x){return !x.closest('[hidden]')&&!x.disabled});
      if(!f.length)return;var a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
      else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
    }
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('#bkName').value.trim(),phone=$('#bkPhone').value.trim();
    if(!name||phone.replace(/\D/g,'').length<10){err.hidden=false;(name?$('#bkPhone'):$('#bkName')).focus();return}
    err.hidden=true;
    var c=dayList[+selD.value];
    $('#bkSummary').textContent='Thank you, '+name.split(' ')[0]+'. We have you down for '+selT.value+' on '+DAYS[c.getDay()]+', '+MONTHS[c.getMonth()]+' '+c.getDate()+' at '+selH.value+'. A team member will confirm by phone at '+phone+'.';
    form.hidden=true;conf.hidden=false;form.reset();selD.selectedIndex=0;fillTimes();
  });
})();
