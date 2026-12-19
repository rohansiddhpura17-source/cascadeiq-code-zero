// Shared UI lifecycle for the existing simulator panels.
export function focusAfter(root){
 const el=document.activeElement
 if(!el||!root.contains(el))return ()=>{}
 const attrs=['id','data-field','data-cmd','data-act','data-fx','data-ten','data-opt','data-id','data-log','aria-label']
 const key=attrs.find(a=>el.hasAttribute(a))
 const selector=key?'['+key+'="'+CSS.escape(el.getAttribute(key))+'"]':el.tagName
 const i=[...root.querySelectorAll(selector)].indexOf(el)
 return ()=>{
 const next=root.querySelectorAll(selector)[i]
 if(next?.isConnected&&!next.disabled)next.focus({preventScroll:true})
 }
}
const fallback=new Map()
export const storage={
 getItem(k){if(fallback.has(k))return fallback.get(k)
 try{return window.localStorage.getItem(k)}catch{return null}},
 setItem(k,v){
 try{window.localStorage.setItem(k,String(v));fallback.delete(k);return true}
 catch{fallback.set(k,String(v));status('Device storage unavailable. Preference applies to this session only.');return false}
 }
}
export function status(s){
 let root=document.querySelector('dialog[open]')||document.body
 let el=root.querySelector('.stabilityMessage')
 if(!el){el=document.createElement('div');el.className='stabilityMessage';el.setAttribute('role','alert');root.append(el)}
 el.textContent=s
 clearTimeout(el.dismiss);el.dismiss=setTimeout(()=>el.remove(),6500)
}
