import{l as i,P as g,u as k}from"./fields-B00p-abe.js";import{d as f,e as Ce,R as W,L as re}from"./vendor-Cf5faVKY.js";import{I as R,a6 as we,aD as A,af as q,m as K,y as je,aN as ke,aM as Ee,an as Oe,am as Se,aq as Le,ab as Ne,ad as ie,a1 as oe,B as ne,a0 as _e,o as Te,aG as Re}from"./index-wED7_Spc.js";let Ae={data:""},De=e=>{if(typeof window=="object"){let t=(e?e.querySelector("#_goober"):window._goober)||Object.assign(document.createElement("style"),{innerHTML:" ",id:"_goober"});return t.nonce=window.__nonce__,t.parentNode||(e||document.head).appendChild(t),t.firstChild}return e||Ae},$e=/(?:([\u0080-\uFFFF\w-%@]+) *:? *([^{;]+?);|([^;}{]*?) *{)|(}\s*)/g,Ie=/\/\*[^]*?\*\/|  +/g,te=/\n+/g,L=(e,t)=>{let s="",a="",o="";for(let n in e){let r=e[n];n[0]=="@"?n[1]=="i"?s=n+" "+r+";":a+=n[1]=="f"?L(r,n):n+"{"+L(r,n[1]=="k"?"":t)+"}":typeof r=="object"?a+=L(r,t?t.replace(/([^,])+/g,l=>n.replace(/([^,]*:\S+\([^)]*\))|([^,])+/g,u=>/&/.test(u)?u.replace(/&/g,l):l?l+" "+u:u)):n):r!=null&&(n=n[1]=="-"?n:n.replace(/[A-Z]/g,"-$&").toLowerCase(),o+=L.p?L.p(n,r):n+":"+r+";")}return s+(t&&o?t+"{"+o+"}":o)+a},S={},le=e=>{if(typeof e=="object"){let t="";for(let s in e)t+=s+le(e[s]);return t}return e},Me=(e,t,s,a,o)=>{let n=le(e),r=S[n]||(S[n]=(u=>{let h=0,m=11;for(;h<u.length;)m=101*m+u.charCodeAt(h++)>>>0;return"go"+m})(n));if(!S[r]){let u=n!==e?e:(h=>{let m,c,v=[{}];for(;m=$e.exec(h.replace(Ie,""));)m[4]?v.shift():m[3]?(c=m[3].replace(te," ").trim(),v.unshift(v[0][c]=v[0][c]||{})):v[0][m[1]]=m[2].replace(te," ").trim();return v[0]})(e);S[r]=L(o?{["@keyframes "+r]:u}:u,s?"":"."+r)}let l=s&&S.g;return s&&(S.g=S[r]),((u,h,m,c)=>{c?h.data=h.data.replace(c,u):h.data.indexOf(u)===-1&&(h.data=m?u+h.data:h.data+u)})(S[r],t,a,l),r},He=(e,t,s)=>e.reduce((a,o,n)=>{let r=t[n];if(r&&r.call){let l=r(s),u=l&&l.props&&l.props.className||/^go/.test(l)&&l;r=u?"."+u:l&&typeof l=="object"?l.props?"":L(l,""):l===!1?"":l}return a+o+(r??"")},"");function V(e){let t=this||{},s=e.call?e(t.p):e;return Me(s.unshift?s.raw?He(s,[].slice.call(arguments,1),t.p):s.reduce((a,o)=>Object.assign(a,o&&o.call?o(t.p):o),{}):s,De(t.target),t.g,t.o,t.k)}let ce,Y,J;V.bind({g:1});let O=V.bind({k:1});function Pe(e,t,s,a){L.p=t,ce=e,Y=s,J=a}function _(e,t){let s=this||{};return function(){let a=arguments;function o(n,r){let l=Object.assign({},n),u=l.className||o.className;s.p=Object.assign({theme:Y&&Y()},l),s.o=/go\d/.test(u),l.className=V.apply(s,a)+(u?" "+u:"");let h=e;return e[0]&&(h=l.as||e,delete l.as),J&&h[0]&&J(l),ce(h,l)}return t?t(o):o}}var Ue=e=>typeof e=="function",z=(e,t)=>Ue(e)?e(t):e,ze=(()=>{let e=0;return()=>(++e).toString()})(),de=(()=>{let e;return()=>{if(e===void 0&&typeof window<"u"){let t=matchMedia("(prefers-reduced-motion: reduce)");e=!t||t.matches}return e}})(),Ve=20,Q="default",ue=(e,t)=>{let{toastLimit:s}=e.settings;switch(t.type){case 0:return{...e,toasts:[t.toast,...e.toasts].slice(0,s)};case 1:return{...e,toasts:e.toasts.map(r=>r.id===t.toast.id?{...r,...t.toast}:r)};case 2:let{toast:a}=t;return ue(e,{type:e.toasts.find(r=>r.id===a.id)?1:0,toast:a});case 3:let{toastId:o}=t;return{...e,toasts:e.toasts.map(r=>r.id===o||o===void 0?{...r,dismissed:!0,visible:!1}:r)};case 4:return t.toastId===void 0?{...e,toasts:[]}:{...e,toasts:e.toasts.filter(r=>r.id!==t.toastId)};case 5:return{...e,pausedAt:t.time};case 6:let n=t.time-(e.pausedAt||0);return{...e,pausedAt:void 0,toasts:e.toasts.map(r=>({...r,pauseDuration:r.pauseDuration+n}))}}},P=[],pe={toasts:[],pausedAt:void 0,settings:{toastLimit:Ve}},E={},fe=(e,t=Q)=>{E[t]=ue(E[t]||pe,e),P.forEach(([s,a])=>{s===t&&a(E[t])})},he=e=>Object.keys(E).forEach(t=>fe(e,t)),Ze=e=>Object.keys(E).find(t=>E[t].toasts.some(s=>s.id===e)),Z=(e=Q)=>t=>{fe(t,e)},Be={blank:4e3,error:4e3,success:2e3,loading:1/0,custom:4e3},Fe=(e={},t=Q)=>{let[s,a]=f.useState(E[t]||pe),o=f.useRef(E[t]);f.useEffect(()=>(o.current!==E[t]&&a(E[t]),P.push([t,a]),()=>{let r=P.findIndex(([l])=>l===t);r>-1&&P.splice(r,1)}),[t]);let n=s.toasts.map(r=>{var l,u,h;return{...e,...e[r.type],...r,removeDelay:r.removeDelay||((l=e[r.type])==null?void 0:l.removeDelay)||(e==null?void 0:e.removeDelay),duration:r.duration||((u=e[r.type])==null?void 0:u.duration)||(e==null?void 0:e.duration)||Be[r.type],style:{...e.style,...(h=e[r.type])==null?void 0:h.style,...r.style}}});return{...s,toasts:n}},qe=(e,t="blank",s)=>({createdAt:Date.now(),visible:!0,dismissed:!1,type:t,ariaProps:{role:"status","aria-live":"polite"},message:e,pauseDuration:0,...s,id:(s==null?void 0:s.id)||ze()}),D=e=>(t,s)=>{let a=qe(t,e,s);return Z(a.toasterId||Ze(a.id))({type:2,toast:a}),a.id},x=(e,t)=>D("blank")(e,t);x.error=D("error");x.success=D("success");x.loading=D("loading");x.custom=D("custom");x.dismiss=(e,t)=>{let s={type:3,toastId:e};t?Z(t)(s):he(s)};x.dismissAll=e=>x.dismiss(void 0,e);x.remove=(e,t)=>{let s={type:4,toastId:e};t?Z(t)(s):he(s)};x.removeAll=e=>x.remove(void 0,e);x.promise=(e,t,s)=>{let a=x.loading(t.loading,{...s,...s==null?void 0:s.loading});return typeof e=="function"&&(e=e()),e.then(o=>{let n=t.success?z(t.success,o):void 0;return n?x.success(n,{id:a,...s,...s==null?void 0:s.success}):x.dismiss(a),o}).catch(o=>{let n=t.error?z(t.error,o):void 0;n?x.error(n,{id:a,...s,...s==null?void 0:s.error}):x.dismiss(a)}),e};var Ke=1e3,Ge=(e,t="default")=>{let{toasts:s,pausedAt:a}=Fe(e,t),o=f.useRef(new Map).current,n=f.useCallback((c,v=Ke)=>{if(o.has(c))return;let d=setTimeout(()=>{o.delete(c),r({type:4,toastId:c})},v);o.set(c,d)},[]);f.useEffect(()=>{if(a)return;let c=Date.now(),v=s.map(d=>{if(d.duration===1/0)return;let C=(d.duration||0)+d.pauseDuration-(c-d.createdAt);if(C<0){d.visible&&x.dismiss(d.id);return}return setTimeout(()=>x.dismiss(d.id,t),C)});return()=>{v.forEach(d=>d&&clearTimeout(d))}},[s,a,t]);let r=f.useCallback(Z(t),[t]),l=f.useCallback(()=>{r({type:5,time:Date.now()})},[r]),u=f.useCallback((c,v)=>{r({type:1,toast:{id:c,height:v}})},[r]),h=f.useCallback(()=>{a&&r({type:6,time:Date.now()})},[a,r]),m=f.useCallback((c,v)=>{let{reverseOrder:d=!1,gutter:C=8,defaultPosition:p}=v||{},w=s.filter(y=>(y.position||p)===(c.position||p)&&y.height),T=w.findIndex(y=>y.id===c.id),b=w.filter((y,j)=>j<T&&y.visible).length;return w.filter(y=>y.visible).slice(...d?[b+1]:[0,b]).reduce((y,j)=>y+(j.height||0)+C,0)},[s]);return f.useEffect(()=>{s.forEach(c=>{if(c.dismissed)n(c.id,c.removeDelay);else{let v=o.get(c.id);v&&(clearTimeout(v),o.delete(c.id))}})},[s,n]),{toasts:s,handlers:{updateHeight:u,startPause:l,endPause:h,calculateOffset:m}}},We=O`
from {
  transform: scale(0) rotate(45deg);
	opacity: 0;
}
to {
 transform: scale(1) rotate(45deg);
  opacity: 1;
}`,Ye=O`
from {
  transform: scale(0);
  opacity: 0;
}
to {
  transform: scale(1);
  opacity: 1;
}`,Je=O`
from {
  transform: scale(0) rotate(90deg);
	opacity: 0;
}
to {
  transform: scale(1) rotate(90deg);
	opacity: 1;
}`,Qe=_("div")`
  width: 20px;
  opacity: 0;
  height: 20px;
  border-radius: 10px;
  background: ${e=>e.primary||"#ff4b4b"};
  position: relative;
  transform: rotate(45deg);

  animation: ${We} 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)
    forwards;
  animation-delay: 100ms;

  &:after,
  &:before {
    content: '';
    animation: ${Ye} 0.15s ease-out forwards;
    animation-delay: 150ms;
    position: absolute;
    border-radius: 3px;
    opacity: 0;
    background: ${e=>e.secondary||"#fff"};
    bottom: 9px;
    left: 4px;
    height: 2px;
    width: 12px;
  }

  &:before {
    animation: ${Je} 0.15s ease-out forwards;
    animation-delay: 180ms;
    transform: rotate(90deg);
  }
`,Xe=O`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`,et=_("div")`
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  border: 2px solid;
  border-radius: 100%;
  border-color: ${e=>e.secondary||"#e0e0e0"};
  border-right-color: ${e=>e.primary||"#616161"};
  animation: ${Xe} 1s linear infinite;
`,tt=O`
from {
  transform: scale(0) rotate(45deg);
	opacity: 0;
}
to {
  transform: scale(1) rotate(45deg);
	opacity: 1;
}`,st=O`
0% {
	height: 0;
	width: 0;
	opacity: 0;
}
40% {
  height: 0;
	width: 6px;
	opacity: 1;
}
100% {
  opacity: 1;
  height: 10px;
}`,at=_("div")`
  width: 20px;
  opacity: 0;
  height: 20px;
  border-radius: 10px;
  background: ${e=>e.primary||"#61d345"};
  position: relative;
  transform: rotate(45deg);

  animation: ${tt} 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)
    forwards;
  animation-delay: 100ms;
  &:after {
    content: '';
    box-sizing: border-box;
    animation: ${st} 0.2s ease-out forwards;
    opacity: 0;
    animation-delay: 200ms;
    position: absolute;
    border-right: 2px solid;
    border-bottom: 2px solid;
    border-color: ${e=>e.secondary||"#fff"};
    bottom: 6px;
    left: 6px;
    height: 10px;
    width: 6px;
  }
`,rt=_("div")`
  position: absolute;
`,it=_("div")`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 20px;
  min-height: 20px;
`,ot=O`
from {
  transform: scale(0.6);
  opacity: 0.4;
}
to {
  transform: scale(1);
  opacity: 1;
}`,nt=_("div")`
  position: relative;
  transform: scale(0.6);
  opacity: 0.4;
  min-width: 20px;
  animation: ${ot} 0.3s 0.12s cubic-bezier(0.175, 0.885, 0.32, 1.275)
    forwards;
`,lt=({toast:e})=>{let{icon:t,type:s,iconTheme:a}=e;return t!==void 0?typeof t=="string"?f.createElement(nt,null,t):t:s==="blank"?null:f.createElement(it,null,f.createElement(et,{...a}),s!=="loading"&&f.createElement(rt,null,s==="error"?f.createElement(Qe,{...a}):f.createElement(at,{...a})))},ct=e=>`
0% {transform: translate3d(0,${e*-200}%,0) scale(.6); opacity:.5;}
100% {transform: translate3d(0,0,0) scale(1); opacity:1;}
`,dt=e=>`
0% {transform: translate3d(0,0,-1px) scale(1); opacity:1;}
100% {transform: translate3d(0,${e*-150}%,-1px) scale(.6); opacity:0;}
`,ut="0%{opacity:0;} 100%{opacity:1;}",pt="0%{opacity:1;} 100%{opacity:0;}",ft=_("div")`
  display: flex;
  align-items: center;
  background: #fff;
  color: #363636;
  line-height: 1.3;
  will-change: transform;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1), 0 3px 3px rgba(0, 0, 0, 0.05);
  max-width: 350px;
  pointer-events: auto;
  padding: 8px 10px;
  border-radius: 8px;
`,ht=_("div")`
  display: flex;
  justify-content: center;
  margin: 4px 10px;
  color: inherit;
  flex: 1 1 auto;
  white-space: pre-line;
`,mt=(e,t)=>{let s=e.includes("top")?1:-1,[a,o]=de()?[ut,pt]:[ct(s),dt(s)];return{animation:t?`${O(a)} 0.35s cubic-bezier(.21,1.02,.73,1) forwards`:`${O(o)} 0.4s forwards cubic-bezier(.06,.71,.55,1)`}},gt=f.memo(({toast:e,position:t,style:s,children:a})=>{let o=e.height?mt(e.position||t||"top-center",e.visible):{opacity:0},n=f.createElement(lt,{toast:e}),r=f.createElement(ht,{...e.ariaProps},z(e.message,e));return f.createElement(ft,{className:e.className,style:{...o,...s,...e.style}},typeof a=="function"?a({icon:n,message:r}):f.createElement(f.Fragment,null,n,r))});Pe(f.createElement);var bt=({id:e,className:t,style:s,onHeightUpdate:a,children:o})=>{let n=f.useCallback(r=>{if(r){let l=()=>{let u=r.getBoundingClientRect().height;a(e,u)};l(),new MutationObserver(l).observe(r,{subtree:!0,childList:!0,characterData:!0})}},[e,a]);return f.createElement("div",{ref:n,className:t,style:s},o)},vt=(e,t)=>{let s=e.includes("top"),a=s?{top:0}:{bottom:0},o=e.includes("center")?{justifyContent:"center"}:e.includes("right")?{justifyContent:"flex-end"}:{};return{left:0,right:0,display:"flex",position:"absolute",transition:de()?void 0:"all 230ms cubic-bezier(.21,1.02,.73,1)",transform:`translateY(${t*(s?1:-1)}px)`,...a,...o}},xt=V`
  z-index: 9999;
  > * {
    pointer-events: auto;
  }
`,M=16,yt=({reverseOrder:e,position:t="top-center",toastOptions:s,gutter:a,children:o,toasterId:n,containerStyle:r,containerClassName:l})=>{let{toasts:u,handlers:h}=Ge(s,n);return f.createElement("div",{"data-rht-toaster":n||"",style:{position:"fixed",zIndex:9999,top:M,left:M,right:M,bottom:M,pointerEvents:"none",...r},className:l,onMouseEnter:h.startPause,onMouseLeave:h.endPause},u.map(m=>{let c=m.position||t,v=h.calculateOffset(m,{reverseOrder:e,gutter:a,defaultPosition:t}),d=vt(c,v);return f.createElement(bt,{id:m.id,key:m.id,onHeightUpdate:h.updateHeight,className:m.visible?xt:"",style:d},m.type==="custom"?z(m.message,m):o?o(m):f.createElement(gt,{toast:m,position:c}))}))},Ft=x;const me=({style:e="default",css:t,className:s,icon:a,children:o})=>i.jsx("span",{style:t??{},className:`acpt-badge acpt-badge-${e} ${s??""}`,children:a?i.jsxs("span",{className:"i-flex-center s-4",children:[i.jsx(R,{icon:a,width:14}),i.jsx("span",{children:o})]}):o});me.propTypes={css:we,icon:g.string,className:g.string,style:g.oneOf(Object.values(A))};const Ct=()=>i.jsxs("div",{className:"i-flex-center s-4",children:[i.jsxs("svg",{role:"img",width:"35",height:"35","aria-label":"ACPT logo",viewBox:"0 0 637 695",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[i.jsx("path",{clipRule:"evenodd",fillRule:"evenodd",d:"M302.676 417.485C302.676 381.758 283.616 348.746 252.676 330.882L30 202.32C16.6667 194.622 0 204.245 0 219.641V476.765C0 512.491 19.0599 545.504 50 563.367L272.676 691.929C286.009 699.627 302.676 690.005 302.676 674.609V417.485ZM237.676 596.667V417.485C237.676 404.981 231.005 393.426 220.176 387.174L65 297.583V476.765C65 489.269 71.671 500.824 82.5 507.076L237.676 596.667Z",fill:"url(#paint0_linear_2042_20)"}),i.jsx("path",{clipRule:"evenodd",fillRule:"evenodd",d:"M383.338 330.882C352.398 348.746 333.338 381.758 333.338 417.485L333.338 674.609C333.338 690.005 350.005 699.627 363.338 691.929L586.014 563.367C616.954 545.504 636.014 512.491 636.014 476.765L636.014 219.641C636.014 204.245 619.347 194.622 606.014 202.32L383.338 330.882ZM571.014 297.583L415.838 387.174C405.009 393.426 398.338 404.981 398.338 417.485L398.338 596.667L553.514 507.076C564.343 500.824 571.014 489.269 571.014 476.765L571.014 297.583Z",fill:q()}),i.jsx("path",{clipRule:"evenodd",fillRule:"evenodd",d:"M367.676 14.2424C336.736 -3.62085 298.616 -3.62085 267.676 14.2424L45 142.804C31.6667 150.502 31.6667 169.747 45 177.445L267.676 306.007C298.616 323.871 336.736 323.871 367.676 306.007L590.352 177.445C603.685 169.747 603.685 150.502 590.352 142.804L367.676 14.2424ZM490.352 160.125L335.176 70.5341C324.347 64.2819 311.005 64.2819 300.176 70.5341L145 160.125L300.176 249.716C311.005 255.968 324.347 255.968 335.176 249.716L490.352 160.125Z",fill:q()}),i.jsx("defs",{children:i.jsxs("linearGradient",{id:"paint0_linear_2042_20",x1:"303",y1:"709",x2:"10",y2:"204",gradientUnits:"userSpaceOnUse",children:[i.jsx("stop",{stopColor:"#C9FF57"}),i.jsx("stop",{offset:"1",stopColor:"#80E0CC"})]})})]}),i.jsxs("svg",{className:"hidden-xs",width:"66",height:"19",viewBox:"0 0 458 123",fill:"none",xmlns:"http://www.w3.org/2000/svg",children:[i.jsx("path",{d:"M457.998 1.95825V25.3853H426.192V122H396.951V25.3853H365.145V1.95825H457.998Z",fill:K()}),i.jsx("path",{d:"M356.42 40.6043C356.42 47.5583 354.824 53.9423 351.632 59.7563C348.44 65.4563 343.538 70.0733 336.926 73.6073C330.314 77.1413 322.106 78.9083 312.302 78.9083H294.176V122H264.935V1.95825H312.302C321.878 1.95825 329.972 3.61125 336.584 6.91725C343.196 10.2232 348.155 14.7833 351.461 20.5973C354.767 26.4113 356.42 33.0803 356.42 40.6043ZM310.079 55.6523C315.665 55.6523 319.826 54.3413 322.562 51.7193C325.298 49.0973 326.666 45.3923 326.666 40.6043C326.666 35.8163 325.298 32.1113 322.562 29.4893C319.826 26.8673 315.665 25.5563 310.079 25.5563H294.176V55.6523H310.079Z",fill:K()}),i.jsx("path",{d:"M129.722 61.8083C129.722 49.9523 132.287 39.4073 137.417 30.1733C142.547 20.8253 149.672 13.5863 158.792 8.45633C167.912 3.32603 178.457 0.590332 190.085 0.590332C204.335 0.590332 216.533 4.35233 226.679 11.8763C236.825 19.4003 243.608 29.6603 247.028 42.6563H214.88C212.486 37.6403 209.066 33.8213 204.62 31.1993C200.288 28.5773 195.329 27.2663 189.743 27.2663C180.737 27.2663 173.441 30.4013 167.855 36.6713C162.269 42.9413 159.476 51.3203 159.476 61.8083C159.476 72.2963 162.269 80.6753 167.855 86.9453C173.441 93.2153 180.737 96.3503 189.743 96.3503C195.329 96.3503 200.288 95.0393 204.62 92.4173C209.066 89.7953 212.486 85.9763 214.88 80.9603H247.028C243.608 93.9563 236.825 104.216 226.679 111.74C216.533 119.15 204.335 122.855 190.085 122.855C178.457 122.855 168.026 120.29 158.792 115.16C149.672 109.916 142.547 102.677 137.417 93.4433C132.287 84.2093 129.722 73.6643 129.722 61.8083Z",fill:K()}),i.jsx("path",{d:"M83.3291 100.796H38.5271L31.3451 122H0.736084L44.1701 1.95825H78.0281L121.462 122H90.5111L83.3291 100.796ZM75.8051 78.2243L60.9281 34.2773L46.2221 78.2243H75.8051Z",fill:q()})]}),i.jsx("span",{className:"acpt-lite-badge",children:"Lite"})]}),wt=()=>{const t=document.globals.globals.plugin_version;return i.jsx("div",{className:"hidden-xs",children:i.jsx(me,{style:t.includes("beta")?A.WARNING:A.SUCCESS,children:t})})};var H={};/*!
 * cookie
 * Copyright(c) 2012-2014 Roman Shtylman
 * Copyright(c) 2015 Douglas Christopher Wilson
 * MIT Licensed
 */var se;function jt(){if(se)return H;se=1,H.parse=r,H.serialize=h;var e=Object.prototype.toString,t=Object.prototype.hasOwnProperty,s=/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/,a=/^("?)[\u0021\u0023-\u002B\u002D-\u003A\u003C-\u005B\u005D-\u007E]*\1$/,o=/^([.]?[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i,n=/^[\u0020-\u003A\u003D-\u007E]*$/;function r(d,C){if(typeof d!="string")throw new TypeError("argument str must be a string");var p={},w=d.length;if(w<2)return p;var T=C&&C.decode||m,b=0,y=0,j=0;do{if(y=d.indexOf("=",b),y===-1)break;if(j=d.indexOf(";",b),j===-1)j=w;else if(y>j){b=d.lastIndexOf(";",y-1)+1;continue}var $=l(d,b,y),B=u(d,y,$),ee=d.slice($,B);if(!t.call(p,ee)){var I=l(d,y+1,j),F=u(d,j,I);d.charCodeAt(I)===34&&d.charCodeAt(F-1)===34&&(I++,F--);var ye=d.slice(I,F);p[ee]=v(ye,T)}b=j+1}while(b<w);return p}function l(d,C,p){do{var w=d.charCodeAt(C);if(w!==32&&w!==9)return C}while(++C<p);return p}function u(d,C,p){for(;C>p;){var w=d.charCodeAt(--C);if(w!==32&&w!==9)return C+1}return p}function h(d,C,p){var w=p&&p.encode||encodeURIComponent;if(typeof w!="function")throw new TypeError("option encode is invalid");if(!s.test(d))throw new TypeError("argument name is invalid");var T=w(C);if(!a.test(T))throw new TypeError("argument val is invalid");var b=d+"="+T;if(!p)return b;if(p.maxAge!=null){var y=Math.floor(p.maxAge);if(!isFinite(y))throw new TypeError("option maxAge is invalid");b+="; Max-Age="+y}if(p.domain){if(!o.test(p.domain))throw new TypeError("option domain is invalid");b+="; Domain="+p.domain}if(p.path){if(!n.test(p.path))throw new TypeError("option path is invalid");b+="; Path="+p.path}if(p.expires){var j=p.expires;if(!c(j)||isNaN(j.valueOf()))throw new TypeError("option expires is invalid");b+="; Expires="+j.toUTCString()}if(p.httpOnly&&(b+="; HttpOnly"),p.secure&&(b+="; Secure"),p.partitioned&&(b+="; Partitioned"),p.priority){var $=typeof p.priority=="string"?p.priority.toLowerCase():p.priority;switch($){case"low":b+="; Priority=Low";break;case"medium":b+="; Priority=Medium";break;case"high":b+="; Priority=High";break;default:throw new TypeError("option priority is invalid")}}if(p.sameSite){var B=typeof p.sameSite=="string"?p.sameSite.toLowerCase():p.sameSite;switch(B){case!0:b+="; SameSite=Strict";break;case"lax":b+="; SameSite=Lax";break;case"strict":b+="; SameSite=Strict";break;case"none":b+="; SameSite=None";break;default:throw new TypeError("option sameSite is invalid")}}return b}function m(d){return d.indexOf("%")!==-1?decodeURIComponent(d):d}function c(d){return e.call(d)==="[object Date]"}function v(d,C){try{return C(d)}catch{return d}}return H}var U=jt();function kt(){const e=typeof global>"u"?void 0:global.TEST_HAS_DOCUMENT_COOKIE;return typeof e=="boolean"?e:typeof document=="object"&&typeof document.cookie=="string"}function Et(e){return typeof e=="string"?U.parse(e):typeof e=="object"&&e!==null?e:{}}function G(e,t={}){const s=Ot(e);if(!t.doNotParse)try{return JSON.parse(s)}catch{}return e}function Ot(e){return e&&e[0]==="j"&&e[1]===":"?e.substr(2):e}class St{constructor(t,s={}){this.changeListeners=[],this.HAS_DOCUMENT_COOKIE=!1,this.update=()=>{if(!this.HAS_DOCUMENT_COOKIE)return;const o=this.cookies;this.cookies=U.parse(document.cookie),this._checkChanges(o)};const a=typeof document>"u"?"":document.cookie;this.cookies=Et(t||a),this.defaultSetOptions=s,this.HAS_DOCUMENT_COOKIE=kt()}_emitChange(t){for(let s=0;s<this.changeListeners.length;++s)this.changeListeners[s](t)}_checkChanges(t){new Set(Object.keys(t).concat(Object.keys(this.cookies))).forEach(a=>{t[a]!==this.cookies[a]&&this._emitChange({name:a,value:G(this.cookies[a])})})}_startPolling(){this.pollingInterval=setInterval(this.update,300)}_stopPolling(){this.pollingInterval&&clearInterval(this.pollingInterval)}get(t,s={}){return s.doNotUpdate||this.update(),G(this.cookies[t],s)}getAll(t={}){t.doNotUpdate||this.update();const s={};for(let a in this.cookies)s[a]=G(this.cookies[a],t);return s}set(t,s,a){a?a=Object.assign(Object.assign({},this.defaultSetOptions),a):a=this.defaultSetOptions;const o=typeof s=="string"?s:JSON.stringify(s);this.cookies=Object.assign(Object.assign({},this.cookies),{[t]:o}),this.HAS_DOCUMENT_COOKIE&&(document.cookie=U.serialize(t,o,a)),this._emitChange({name:t,value:s,options:a})}remove(t,s){const a=s=Object.assign(Object.assign(Object.assign({},this.defaultSetOptions),s),{expires:new Date(1970,1,1,0,0,1),maxAge:0});this.cookies=Object.assign({},this.cookies),delete this.cookies[t],this.HAS_DOCUMENT_COOKIE&&(document.cookie=U.serialize(t,"",a)),this._emitChange({name:t,value:void 0,options:s})}addChangeListener(t){this.changeListeners.push(t),this.HAS_DOCUMENT_COOKIE&&this.changeListeners.length===1&&(typeof window=="object"&&"cookieStore"in window?window.cookieStore.addEventListener("change",this.update):this._startPolling())}removeChangeListener(t){const s=this.changeListeners.indexOf(t);s>=0&&this.changeListeners.splice(s,1),this.HAS_DOCUMENT_COOKIE&&this.changeListeners.length===0&&(typeof window=="object"&&"cookieStore"in window?window.cookieStore.removeEventListener("change",this.update):this._stopPolling())}}const N={SUCCESS:"acpt_success_message",DANGER:"acpt_danger_message",WARNING:"acpt_warning_message",INFO:"acpt_info_message"},X=()=>new St(null,{path:"/"}),Lt=(e,t=N.SUCCESS)=>{X().set(t,k(e))},Nt=(e=N.SUCCESS)=>{const s=X().get(e);return s||null},_t=(e=N.SUCCESS)=>{X().remove(e)},Tt=(e=N.SUCCESS,t=1e3)=>{const s=Nt(e);s&&(_t(e),je(t).then(()=>{switch(e){default:case N.INFO:case N.SUCCESS:x.success(s);break;case N.WARNING:case N.DANGER:x.error(s);break}}))},Rt=e=>["","blocks","forms","meta","cct","product-data/product","table-groups","taxonomies","settings","view","view_taxonomy","tools/meta-keys-manager","option-pages"].some(s=>e==="/"+s||new RegExp(`^/${s}/[a-z0-9]+$`).test(e)),At=()=>{const e=document.globals,t=Ce(),{loading:s,error:a,success:o}=ke(c=>c.saveSettings),n=Ee(),r=e.globals.available_languages,l=e.globals.sync_language,u=r.filter(c=>(c==null?void 0:c.value)===e.globals.language),h=c=>{n(Le({language:c}))};f.useEffect(()=>{!s&&o&&(Lt("Settings saved."),Oe()),!s&&a&&x.error(a),Rt(t.pathname)===!1&&Tt()},[s]);const m=l||s===!0;return i.jsxs("div",{className:"i-flex-center s-4",children:[i.jsx(R,{color:Se(),icon:"mdi:language",width:24}),i.jsx("div",{className:`acpt-select sm ${m?"disabled":""}`,children:i.jsx("select",{name:"acpt-language",id:"acpt-language",tabIndex:"0","aria-label":"Language",disabled:m,onChangeCapture:c=>h(c.target.value),defaultValue:u.length===1?u[0].value:"en_US",className:"sm form-control",children:r.map(c=>i.jsx("option",{value:c.value,children:c.label},c.value))})})]})},Dt=(e,t,s=!0)=>{const a=o=>{if(!document.contains(o.target)||o.target.closest(".acpt-overlay"))return;!(Ne(e)&&e.some(r=>{var l;return r==null||(l=r.current)===null||l===void 0?void 0:l.contains(o.target)}))&&typeof t=="function"&&t()};f.useEffect(()=>{if(s)return document.addEventListener("mousedown",a),()=>{document.removeEventListener("mousedown",a)}},[e,s])},$t=(e,t,s)=>{f.useEffect(()=>{if(!e)return;const a=o=>{if(o.key==="Escape"){var n;o.stopPropagation(),t(),(n=s.current)===null||n===void 0||n.focus()}};return document.addEventListener("keydown",a),()=>{document.removeEventListener("keydown",a)}},[e])},ge=({name:e,label:t,buttonClass:s,align:a="left",anchor:o,links:n})=>{const[r,l]=f.useState(!1),u=f.useRef(),h=f.useRef(),m=()=>l(!1);return Dt([u,h],m,r),$t(r,m,h),i.jsxs("div",{className:`acpt-dropdown-wrapper align-${a}`,children:[i.jsx("button",{ref:h,type:"button",className:s?`acpt-btn acpt-btn-mini acpt-btn-${s}`:"btn-reset","data-testid":e?`button-${e}`:null,"aria-label":t,"aria-haspopup":"true","aria-expanded":r,onClick:c=>{c.preventDefault(),l(!r)},children:o}),i.jsx("ul",{"data-testid":e,ref:u,className:`acpt-dropdown ${r?"visible":""} ${ie()}`,children:r&&(n==null?void 0:n.map((c,v)=>i.jsx("li",{children:c},v)))})]})};ge.propTypes={name:g.string,label:g.string.isRequired,align:g.oneOf(["left","right"]),buttonClass:g.oneOf(Object.values(A)),anchor:g.element.isRequired,links:g.arrayOf(g.element).isRequired};const It="https://acpt.io/checkout/",ae=(e,t=null)=>{const s=new URLSearchParams({utm_source:"acpt-lite",utm_medium:"plugin",utm_campaign:e});return t&&s.set("utm_content",t),`${It}?${s.toString()}`},qt=e=>(e.match(/[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z]?[a-z]+|[A-Z]+/g)??[e]).map((s,a)=>s.length>1&&s===s.toUpperCase()||a===0?s:s.toLowerCase()).join(" "),Mt=()=>i.jsxs("div",{className:"i-flex-center s-8",children:[i.jsx("a",{className:"acpt-btn acpt-btn-primary acpt-btn-sm acpt-lite-upgrade-button",href:ae("plugin-menu"),target:"_blank",rel:"noopener noreferrer",children:k("Upgrade to PRO")}),i.jsx(ge,{align:"right",name:"plugin-menu",label:k("Plugin menu"),anchor:i.jsx(R,{className:"hover-opacity-70",icon:"bx:menu-alt-right",color:oe(),width:24}),links:[i.jsx("a",{href:"https://docs.acpt.io",target:"_blank",rel:"noopener noreferrer",children:k("Documentation")}),i.jsx("a",{href:"https://wordpress.org/plugins/acpt-lite/#developers",target:"_blank",rel:"noopener noreferrer",children:k("Changelog")}),i.jsx("a",{href:"https://wordpress.org/support/plugin/acpt-lite/reviews/#new-post",target:"_blank",rel:"noopener noreferrer",children:k("Rate ACPT Lite")}),i.jsx("a",{href:"https://wordpress.org/support/plugin/acpt-lite/",target:"_blank",rel:"noopener noreferrer",children:k("Support forum")}),i.jsx("a",{className:"facebook",href:"https://www.facebook.com/groups/880817719861018",target:"_blank",rel:"noopener noreferrer",children:k("Facebook group")}),i.jsx("a",{className:"color-danger",href:ae("plugin-menu","dropdown"),target:"_blank",rel:"noopener noreferrer",children:k("Upgrade to PRO")})]})]}),be=({title:e,actions:t})=>i.jsxs(W.Fragment,{children:[i.jsxs("div",{className:"acpt-header-top flex-between",children:[i.jsxs("div",{className:"i-flex-center s-8",children:[i.jsx(Ct,{}),i.jsx(wt,{})]}),i.jsxs("div",{className:"i-flex-center s-8",children:[i.jsx(At,{}),i.jsx(Mt,{})]})]}),i.jsx("div",{className:"acpt-header-bottom",children:i.jsxs("div",{className:"p-24 pb-12 flex-between for-xs",children:[typeof e=="string"?i.jsx("h1",{children:e}):e,t&&i.jsx("div",{className:"i-flex-center s-8 for-xs mt-8-for-xs",children:t.map((s,a)=>s.key!==null?s:W.cloneElement(s,{key:a}))})]})})]});be.propTypes={title:g.oneOfType([g.string,g.element]).isRequired,actions:g.arrayOf(g.element)};const Ht=()=>i.jsxs("div",{className:"acpt-footer","data-testid":"acpt-footer",children:[k("Copyright")," © 2021 - ",new Date().getFullYear(),"  ",i.jsx("a",{href:"https://acpt.io",target:"_blank",children:"ACPT"})]}),ve=({label:e,link:t,isLast:s})=>i.jsxs("li",{className:`i-flex-center s-8 ${s?"current":""}`,"aria-current":s?"page":void 0,children:[i.jsx("span",{className:"separator top-2","aria-hidden":"true",children:i.jsx(R,{icon:"bx:bx-chevron-right",color:oe(),width:"18px"})}),t?i.jsx(re,{to:t,children:e}):e]});ve.propTypes={label:g.string.isRequired,link:g.string,isLast:g.bool};const xe=({crumbs:e})=>e.length===0?null:i.jsx("div",{id:"acpt-breadcrumbs",className:`acpt-breadcrumbs ${ie()}`,children:i.jsx("nav",{"aria-label":"Breadcrumb",className:"breadcrumb",children:i.jsxs("ol",{className:"m-0 i-flex-center s-8",role:"list",children:[i.jsx("li",{children:i.jsx(re,{to:"/","aria-label":"Home",children:i.jsx(R,{icon:"bx:home",width:18})})}),e.map((t,s)=>i.jsx(ve,{label:t.label,link:t.link,isLast:s+1===e.length},s))]})})});xe.propTypes={crumbs:g.arrayOf(g.shape({label:g.string.isRequired,link:g.string,isLast:g.bool})).isRequired};const Pt=()=>{window.scrollTo({top:0,behavior:"smooth"})},Kt=(e,t=-230)=>{if(typeof e!="string")return;const s=document.getElementById(e);if(s){const a=s.getBoundingClientRect().top+window.pageYOffset+t;window.scrollTo({top:a,behavior:"smooth"})}},Ut=()=>{const[e,t]=f.useState(!1),s=()=>{t(document.documentElement.scrollTop>300)};return f.useEffect(()=>(window.addEventListener("scroll",s),()=>window.removeEventListener("scroll",s)),[]),i.jsx("div",{className:`scroll-to-top ${e?"visible":"none"}`,"data-testid":"scroll-to-top",children:i.jsx(ne,{type:"button",className:"with-shadow",style:A.WHITE,onClick:Pt,children:i.jsxs("span",{className:"i-flex-center s-8",children:[i.jsx(R,{icon:"bx:up-arrow-alt",size:24}),i.jsx("span",{children:k("Scroll to top")})]})})})},zt=({title:e,actions:t,crumbs:s,children:a})=>{document.globals.globals;const n=_e(),r=()=>n!=="light"?{color:Re(),background:Te()}:{};return i.jsxs(W.Fragment,{children:[i.jsx(be,{title:e,actions:t}),i.jsxs("div",{className:"acpt-main",children:[i.jsxs("div",{className:"acpt-main-wrapper",children:[i.jsx(xe,{crumbs:s}),a]}),i.jsx(Ht,{})]}),i.jsx(Ut,{}),i.jsx("div",{"data-testid":"toaster-wrapper",children:i.jsx(yt,{position:"bottom-right",reverseOrder:!1,toastOptions:{style:r()}})})]})};zt.propTypes={title:g.oneOfType([g.string,g.element]).isRequired,actions:g.arrayOf(ne),crumbs:g.arrayOf(g.shape({label:g.string.isRequired,link:g.string,isLast:g.bool})).isRequired};export{me as B,ge as D,zt as L,Pt as a,Lt as b,$t as c,Dt as d,Tt as f,qt as h,x as n,Kt as s,ae as u,Ft as z};
