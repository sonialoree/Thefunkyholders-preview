/* ---- limbi: română (originalul), engleză, italiană ---- */
var I18N_D=__DICT__,I18N_R=__RULES__,I18N_F=__FRAGS__;
function trf(v){var li=LANG==='en'?1:2;I18N_F.forEach(function(f){v=v.split(f[0]).join(f[li])});return v}
var LANG=(function(){try{var l=localStorage.getItem('fh-lang');return l==='en'||l==='it'?l:'ro'}catch(e){return 'ro'}})();
var LOC={ro:'ro-RO',en:'en-GB',it:'it-IT'}[LANG];
var I18N_MAP=null,I18N_RE=null;
function i18nInit(){I18N_MAP={};I18N_D.forEach(function(r){I18N_MAP[r[0]]=r});I18N_RE=I18N_R.map(function(r){return [new RegExp(r[0]),r[1],r[2]]})}
function tr(t,depth){if(LANG==='ro'||t==null)return t;if(!I18N_MAP)i18nInit();var s=String(t),k=s.replace(/\s+/g,' ').trim();if(!k)return s;
  var li=LANG==='en'?1:2,lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],hit=I18N_MAP[k];if(hit)return lead+hit[li]+trail;
  if((depth||0)>3)return s;
  for(var i=0;i<I18N_RE.length;i++){var m=k.match(I18N_RE[i][0]);if(m){var out=I18N_RE[i][li].replace(/\{([tf]?)(\d+)\}/g,function(_,t2,n){var v=m[+n]==null?'':m[+n];return t2==='t'?tr(v,(depth||0)+1):t2==='f'?trf(v):v});return lead+out+trail}}
  return s}
var I18N_SKIP='script,style,textarea,#lcanvas,[contenteditable],.answer,.msg,.calcap,[data-noi18n]';
function i18nText(n){var pe=n.parentElement;if(!pe||pe.closest(I18N_SKIP))return;var v=n.nodeValue;
  if(n.__tr!==undefined&&v===n.__tr)return;n.__ro=v;var t=tr(v);n.__tr=t;if(t!==v)n.nodeValue=t}
var I18N_ATTR=['placeholder','aria-label','title','alt'];
function i18nEl(el){if(el.closest&&el.closest('#lcanvas,[data-noi18n]'))return;I18N_ATTR.forEach(function(a){if(!el.hasAttribute||!el.hasAttribute(a))return;var v=el.getAttribute(a),k='__ro_'+a,kt='__tr_'+a;
  if(el[kt]!==undefined&&v===el[kt])return;el[k]=v;var t=tr(v);el[kt]=t;if(t!==v)el.setAttribute(a,t)})}
function i18nTree(root){if(!root)return;if(root.nodeType===3){i18nText(root);return}if(root.nodeType!==1)return;
  i18nEl(root);var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;while(n=w.nextNode()){if(n.nodeType===3)i18nText(n);else i18nEl(n)}}
function i18nRestoreAll(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;
  while(n=w.nextNode()){if(n.nodeType===3){if(n.__ro!==undefined){n.nodeValue=n.__ro;n.__tr=undefined}}else I18N_ATTR.forEach(function(a){if(n['__ro_'+a]!==undefined){n.setAttribute(a,n['__ro_'+a]);n['__tr_'+a]=undefined}})}}
var i18nObs=new MutationObserver(function(recs){if(LANG==='ro')return;recs.forEach(function(r){if(r.type==='characterData')i18nText(r.target);else if(r.type==='attributes')i18nEl(r.target);else r.addedNodes.forEach(i18nTree)})});
function i18nStart(){i18nObs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});document.documentElement.lang=LANG;if(LANG!=='ro')i18nTree(document.body);langUI()}
function setLang(l){if(l===LANG)return;i18nRestoreAll();LANG=l;LOC={ro:'ro-RO',en:'en-GB',it:'it-IT'}[l];try{localStorage.setItem('fh-lang',l)}catch(e){}document.documentElement.lang=l;
  try{render(true)}catch(e){}if(LANG!=='ro')i18nTree(document.body);langUI()}
function langUI(){var b=document.getElementById('langsel');if(!b)return;Array.prototype.forEach.call(b.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(x.dataset.l===LANG))})}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#langsel button');if(b)setLang(b.dataset.l)});
