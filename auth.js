const AUTH_KEY='mas3ed-auth-v4';
const LEGACY_KEYS=['mas3ed-auth-v3','mas3ed-auth-v2','mas3ed-demo','mas3ed-state','mas3ed-state-v2'];

function cleanupLegacy(){
  try{ for(const k of LEGACY_KEYS) localStorage.removeItem(k); }catch{}
}
cleanupLegacy();

export function getSession(){
  try{
    const raw=localStorage.getItem(AUTH_KEY);
    if(!raw) return null;
    const s=JSON.parse(raw);
    if(!s || typeof s!=='object' || !s.access_token || !s.refresh_token) return null;
    return s;
  }catch{return null;}
}

export function setSession(session){
  try{
    if(session?.access_token && session?.refresh_token) localStorage.setItem(AUTH_KEY,JSON.stringify(session));
    else localStorage.removeItem(AUTH_KEY);
  }catch{}
}

export async function authRequest(path, body){
  const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)});
  const x=await r.json().catch(()=>({}));
  if(!r.ok){let msg=x.error||`Request failed (${r.status})`;if(localStorage.getItem('mas3ed-lang')==='en'){const m={'تعذر تنفيذ الطلب':'Request failed','انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى.':'Your session expired. Please sign in again.','يجب تسجيل الدخول أولًا.':'You must sign in first.'};for(const [a,b] of Object.entries(m))msg=msg.split(a).join(b);}throw new Error(msg);}
  return x;
}

let refreshing=null;
export async function refreshSession(){
  const current=getSession();
  if(!current?.refresh_token) return null;
  if(refreshing) return refreshing;
  refreshing=(async()=>{
    try{
      const r=await fetch('/api/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({refresh_token:current.refresh_token})});
      const x=await r.json().catch(()=>({}));
      if(!r.ok || !x.session?.access_token || !x.session?.refresh_token) return null;
      setSession(x.session);
      return x.session;
    }catch{return null}
    finally{refreshing=null;}
  })();
  return refreshing;
}

export async function ensureSessionFresh(){
  const s=getSession();
  if(!s) return null;
  const expiresAt=Number(s.expires_at||0)*1000;
  if(expiresAt && expiresAt-Date.now()<120000) return await refreshSession();
  return s;
}

export async function api(path, options={}, retry=true){
  let s=await ensureSessionFresh();
  const headers={'Content-Type':'application/json',...(options.headers||{})};
  if(s?.access_token) headers.Authorization=`Bearer ${s.access_token}`;
  let r=await fetch(path,{...options,credentials:'same-origin',headers});
  if(r.status===401 && retry){
    const fresh=await refreshSession();
    if(fresh?.access_token) return api(path,options,false);
    setSession(null);
    throw new Error('انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى.');
  }
  const x=await r.json().catch(()=>({}));
  if(!r.ok){let msg=x.error||`Request failed (${r.status})`;if(localStorage.getItem('mas3ed-lang')==='en'){const m={'تعذر تنفيذ الطلب':'Request failed','انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى.':'Your session expired. Please sign in again.','يجب تسجيل الدخول أولًا.':'You must sign in first.'};for(const [a,b] of Object.entries(m))msg=msg.split(a).join(b);}throw new Error(msg);}
  return x;
}
