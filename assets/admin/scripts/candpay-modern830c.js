(function(){
'use strict';

document.addEventListener('click',function(event){var link=event.target.closest&&event.target.closest('[data-cp-back]');if(!link)return;event.preventDefault();var referrer;try{referrer=new URL(document.referrer)}catch(error){}if(referrer&&referrer.origin===location.origin&&referrer.href!==location.href&&history.length>1)history.back();else location.assign(link.href)});
if(document.querySelector('.cp-sales-page'))window.PrintElem=function(id){var source=document.getElementById(id);if(!source)return false;var popup=window.open('','jambSalesReceipt','height=700,width=760');if(!popup){window.alert('Please allow popups to print your receipt.');return false}var copy=source.cloneNode(true);copy.querySelectorAll('button,a.btn,script,[data-cp-back]').forEach(function(node){node.remove()});var base=document.createElement('base');base.href=document.baseURI;var printed=false;function printReceipt(){if(printed||popup.closed)return;printed=true;popup.focus();popup.print()}popup.document.open();popup.addEventListener('load',printReceipt,{once:true});popup.document.write('<!doctype html><html><head><meta charset="utf-8"><title>JAMB PIN receipt</title>'+base.outerHTML+'<style>body{font:12px Arial,sans-serif;color:#294438;margin:20px}table{width:100%;border-collapse:collapse;table-layout:fixed}td{padding:6px 8px;border-bottom:1px solid #e1eae4;overflow-wrap:anywhere;line-height:1.5}td:first-child{width:30%!important}img{max-height:42px;width:auto}ul,ol{padding-left:18px;margin:0;line-height:1.6}button,.btn,[data-cp-back]{display:none!important}@media print{body{margin:0}}</style></head><body>'+copy.innerHTML+'</body></html>');popup.document.close();if(popup.document.readyState==='complete')window.setTimeout(printReceipt,0);return false};

function enhance(){
 document.querySelectorAll('.candpay-modern button.btn,.candpay-modern a.btn').forEach(function(button){
  if(button.querySelector('.cp-icon'))return;
  var text=(button.textContent||'').toLowerCase(),path='M5 12h14m-5-5 5 5-5 5';
  if(/print/.test(text))path='M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z';
  else if(/back|previous/.test(text))path='M19 12H5m5-5-5 5 5 5';
  else if(/verify|confirm/.test(text))path='m5 12 4 4L19 6';
  else if(/pay|bank|remita|interswitch/.test(text))path='M3 5h18v14H3ZM3 10h18M6 15h4';
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','cp-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  var drawing=document.createElementNS('http://www.w3.org/2000/svg','path');drawing.setAttribute('d',path);svg.appendChild(drawing);button.insertBefore(svg,button.firstChild);button.classList.add('cp-has-icon');
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
if(window.Sys&&Sys.Application)Sys.Application.add_load(enhance);
}());