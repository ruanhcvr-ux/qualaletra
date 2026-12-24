const sb=supabase.createClient(CFG.url,CFG.anon),$=i=>document.getElementById(i);
async function api(rota,body){const {data}=await sb.auth.getSession();
 if(!data.session){$('login').scrollIntoView();throw new Error('Entre com e-mail e senha para continuar.')}
 const r=await fetch('/api/'+rota,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.erro);return j}
const run=f=>async(...a)=>{try{$('msg').textContent='';await f(...a)}catch(e){$('msg').textContent=e.message}};
const senha=document.createElement('input');senha.type='password';senha.placeholder='Senha (mínimo 6 caracteres)';
$('email').after(senha);$('login').querySelector('button').textContent='Entrar ou criar conta';
async function entrar(){const c={email:$('email').value,password:senha.value};
 let r=await sb.auth.signInWithPassword(c);
 if(r.error)r=await sb.auth.signUp(c);
 if(r.error||!r.data.session)throw new Error('Não deu para entrar. Confira o e-mail e a senha (mínimo 6 caracteres).');
 $('msg').textContent='Pronto, você entrou!'}
