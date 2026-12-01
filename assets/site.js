document.documentElement.classList.add("js");
(function(){
  var nav=document.querySelector("nav"),b=nav&&nav.querySelector(".menubtn");
  if(!b)return;
  function set(open){nav.classList.toggle("open",open);b.setAttribute("aria-expanded",open?"true":"false");b.textContent=open?"✕":"☰"}
  b.addEventListener("click",function(){set(!nav.classList.contains("open"))});
  nav.addEventListener("click",function(e){var a=e.target.closest("#menu a");if(a)set(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
})();
(function(){
  var tabs=[].slice.call(document.querySelectorAll(".tab")),panels=[].slice.call(document.querySelectorAll(".tabpanel"));
  if(!tabs.length)return;
  function show(name){
    tabs.forEach(function(t){t.classList.toggle("on",t.getAttribute("data-tab")===name)});
    panels.forEach(function(p){p.classList.toggle("on",p.id==="tab-"+name)});
    if(history.replaceState)history.replaceState(null,"",name==="server"?"#server":location.pathname);
  }
  tabs.forEach(function(t){t.addEventListener("click",function(){show(t.getAttribute("data-tab"))})});
  [].slice.call(document.querySelectorAll("a[data-tab]")).forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();show(a.getAttribute("data-tab"));window.scrollTo({top:0,behavior:"smooth"})})});
  if(location.hash==="#server")show("server");
})();
(function(){
  var car=document.getElementById("car");
  if(!car)return;
  var track=car.querySelector(".track"),slides=[].slice.call(car.querySelectorAll(".slide")),dots=[].slice.call(car.querySelectorAll(".dot"));
  var i=0;
  function go(n){i=(n+slides.length)%slides.length;track.scrollTo({left:slides[i].offsetLeft-track.offsetLeft,behavior:"smooth"});mark();}
  function mark(){dots.forEach(function(d,k){d.classList.toggle("on",k===i);});}
  document.getElementById("prev").onclick=function(){go(i-1)};
  document.getElementById("next").onclick=function(){go(i+1)};
  dots.forEach(function(d,k){d.onclick=function(){go(k)}});
  track.addEventListener("scroll",function(){var w=track.clientWidth;var n=Math.round(track.scrollLeft/w);if(n!==i&&n>=0&&n<slides.length){i=n;mark();}},{passive:true});
  mark();
})();
(function(){
  var f=document.getElementById("orgform");
  if(!f)return;
  // la copia en GitHub Pages no tiene servidor: se completa en el sitio
  if(/github\.io$/.test(location.hostname)){location.replace("https://ensemble.dafonet.com/contact.html");return;}
  // el servidor vuelve a comprobarlo, con la lista completa
  var personal=/^(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|rocketmail|icloud|aol|proton|protonmail|gmx|yandex|tutanota|tuta|fastmail|yopmail)(\.[a-z]{2,3}){1,2}$|^(me\.com|mac\.com|mail\.com|zoho\.com|qq\.com|163\.com|126\.com|pm\.me|hey\.com|mail\.ru|web\.de)$/;
  var button=f.querySelector("button"),status=f.querySelector(".formstatus"),el=f.elements;
  function say(text,good){status.textContent=text;status.className="formstatus "+(good?"good":"bad");}
  button.disabled=false;
  f.addEventListener("submit",function(e){
    e.preventDefault();
    if(!f.reportValidity())return;
    var email=el.email.value.trim().toLowerCase();
    if(personal.test(email.split("@").pop()))return say("Use your work email: personal addresses are not accepted.");
    if(el.role.value.trim().length<2&&!el.field.value)return say("Tell us your role or your engineering field.");
    var body={};
    ["name","company","email","phone","size","role","field","message","website"].forEach(function(n){body[n]=el[n].value});
    body.consent=el.consent.checked;
    button.disabled=true;say("Sending…",true);
    fetch("/api/contact/organization",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){
      return r.json().catch(function(){return {}}).then(function(data){
        if(r.ok&&data.ok){f.reset();say(data.message,true);return;}
        button.disabled=false;
        var why=data.error||"we could not send your details";
        say(why.charAt(0).toUpperCase()+why.slice(1)+".");
      });
    }).catch(function(){button.disabled=false;say("Could not send. Please try again, or write to hello@dafo.ai.");});
  });
})();
