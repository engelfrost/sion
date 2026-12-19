(function () {
'use strict';
const roles=['Berättaren','Pelle','Lisa','Gabriel','Maria','Josef','Pappa','Herde 1','Herde 2','Ängeln','Änglarna'];
const key='juldrama-2026-3bca35bcc979.reader.v1';
const state={roles:[],theme:typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'};
try {const saved=JSON.parse(localStorage.getItem(key));if(saved&&typeof saved==='object'){if(Array.isArray(saved.roles))state.roles=[...new Set(saved.roles.filter(r=>roles.includes(r)))];if(['light','dark'].includes(saved.theme))state.theme=saved.theme;}}catch(_){}
let render=()=>{};
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}render();}
const api={roles,state,toggleRole(role){if(!roles.includes(role))return;state.roles=state.roles.includes(role)?state.roles.filter(r=>r!==role):[...state.roles,role];save();},clear(){state.roles=[];save();},toggleTheme(){state.theme=state.theme==='dark'?'light':'dark';save();}};
if(typeof module!=='undefined')module.exports=api;
if(typeof document==='undefined')return;
document.documentElement.dataset.theme=state.theme;
document.addEventListener('DOMContentLoaded',()=>{
const panel=document.createElement('section');panel.className='reader-controls';panel.setAttribute('aria-label','Läsinställningar');
const theme=document.createElement('button');theme.type='button';theme.onclick=api.toggleTheme;panel.append(theme);
const details=document.createElement('details'),summary=document.createElement('summary');details.append(summary);panel.append(details);
const field=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent='Markera en eller flera roller';field.append(legend);details.append(field);
const inputs=roles.map(role=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.onchange=()=>api.toggleRole(role);label.append(input,document.createTextNode(role));field.append(label);return input;});
const clear=document.createElement('button');clear.type='button';clear.textContent='Rensa rollval';clear.onclick=api.clear;details.append(clear);
const paragraphs=[...document.querySelectorAll('main p')].map(p=>{const first=p.firstElementChild;return {p,role:first&&first.tagName==='STRONG'?first.textContent.replace(/:.*/, '').trim():null};});
render=()=>{document.documentElement.dataset.theme=state.theme;theme.textContent=state.theme==='dark'?'Ljust läge':'Mörkt läge';theme.setAttribute('aria-pressed',String(state.theme==='dark'));summary.textContent='Välj roller ('+state.roles.length+' valda)';inputs.forEach((input,i)=>input.checked=state.roles.includes(roles[i]));paragraphs.forEach(({p,role})=>p.classList.toggle('selected-dialogue',state.roles.includes(role)));};
document.body.insertBefore(panel,document.querySelector('main'));render();
});
})();
