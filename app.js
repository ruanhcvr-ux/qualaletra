const sb=supabase.createClient(CFG.url,CFG.anon),$=i=>document.getElementById(i);
async function api(rota,body){const {data}=await sb.auth.getSession();if(!data.session){$('login').scrollIntoView();throw new Error('Entre com seu e-mail para continuar.')}
 const r=await fetch('/api/'+rota,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.erro);return j}
const run=f=>async(...a)=>{try{$('msg').textContent='';await f(...a)}catch(e){$('msg').textContent=e.message}};
async function entrar(){const {error}=await sb.auth.signInWithOtp({email:$('email').value,options:{emailRedirectTo:location.href}});if(error)throw error;$('msg').textContent='Enviamos um link de acesso para seu e-mail.'}
