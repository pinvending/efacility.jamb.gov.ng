(function(){
'use strict';
function initialize(){
 document.querySelectorAll('.account-modern a.btn,.account-modern button.btn').forEach(function(button){
  if(button.querySelector('.am-icon'))return;
  var text=(button.textContent||'').toLowerCase(),path='M5 12h14m-5-5 5 5-5 5';
  if(/password|reset/.test(text))path='M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3';
  else if(/search|check|query/.test(text))path='M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0';
  else if(/download/.test(text))path='M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5';
  else if(/print/.test(text))path='M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z';
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','am-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  var p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',path);svg.appendChild(p);button.insertBefore(svg,button.firstChild);button.classList.add('am-has-icon');
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);else initialize();
if(window.Sys&&Sys.Application)Sys.Application.add_load(initialize);
}());