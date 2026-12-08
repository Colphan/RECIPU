const modo=new URLSearchParams(location.search).get('modo');
const token=location.hash.slice(1);history.replaceState(null,'',location.pathname+location.search);
const titulos={verificar:'Verificá tu correo',pendiente:'¡Verificá tu correo electrónico!',recuperar:'Recuperá tu contraseña',restablecer:'Creá una nueva contraseña'};
const form=document.getElementById('formCuenta'),mensaje=document.getElementById('mensajeCuenta');
if(!Object.hasOwn(titulos,modo)){form.hidden=true;mensaje.textContent='Solicitud inválida.';}else{
 document.getElementById('tituloCuenta').textContent=titulos[modo];
 const campos=document.getElementById('camposCuenta');
 if(modo==='recuperar')campos.innerHTML='<label for="email" class="form-label">Correo electrónico</label><input id="email" type="email" class="form-control" maxlength="150" required autocomplete="email">';
 if(modo==='restablecer')campos.innerHTML='<label for="clave" class="form-label">Nueva contraseña</label><input id="clave" type="password" class="form-control" minlength="8" required autocomplete="new-password"><label for="confirmar" class="form-label mt-3">Confirmar contraseña</label><input id="confirmar" type="password" class="form-control" minlength="8" required autocomplete="new-password">';
 if(modo==='verificar')campos.textContent='Presioná Continuar para verificar tu cuenta.';
 if(modo==='pendiente'){
    let pendiente;
    try { pendiente=JSON.parse(sessionStorage.getItem('recipu.verificacion')); } catch(error) { pendiente=null; }
    if(!pendiente || typeof pendiente.correo!=='string'){
        form.hidden=true;
        mensaje.textContent='Iniciá sesión o creá una cuenta para continuar.';
    } else {
        document.getElementById('iconoPendiente').hidden=false;
        document.getElementById('tituloCuenta').classList.add('text-center');
        campos.classList.add('text-center');
        const texto=document.createElement('p');
        texto.textContent=pendiente.nuevaCuenta ? (pendiente.enviado?'Tu cuenta se creó correctamente. Te enviamos un enlace para activarla.':'Tu cuenta se creó correctamente. Solicitá el envío del enlace para activarla.') : 'Tu cuenta todavía no está verificada. Revisá tu correo o solicitá otro enlace.';
        const correo=document.createElement('p');correo.className='fw-semibold text-break';correo.textContent=pendiente.correo;
        campos.append(texto,correo);
        const btn=form.querySelector('button');
        const actualizar=()=>{
            const segundos=Math.max(0,Math.ceil((pendiente.hasta-Date.now())/1000));
            btn.disabled=segundos>0;
            btn.textContent=segundos>0?'Reenviar en '+segundos+' s':'Reenviar correo de verificación';
        };
        actualizar();setInterval(()=>{if(!enviando)actualizar();},1000);
        let enviando=false;
        form.addEventListener('submit',async e=>{
            e.preventDefault();if(enviando||Date.now()<pendiente.hasta)return;
            enviando=true;btn.disabled=true;mensaje.textContent='Procesando...';
            try{
                const r=await fetch('/api/auth/reenviar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({correo:pendiente.correo})});
                const d=await r.json();if(!r.ok)throw new Error(d.mensaje);
                mensaje.textContent=d.mensaje;
                pendiente.hasta=Date.now()+60000;
                sessionStorage.setItem('recipu.verificacion',JSON.stringify(pendiente));
            }catch(error){mensaje.textContent=error.message;}
            finally{enviando=false;actualizar();}
        });
    }
 } else form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;mensaje.textContent='Procesando...';try{const datos={token};if(document.getElementById('email'))datos.correo=document.getElementById('email').value.trim();if(modo==='restablecer'){datos.contrasena=document.getElementById('clave').value;if(datos.contrasena!==document.getElementById('confirmar').value)throw new Error('Las contraseñas no coinciden.');}const r=await fetch('/api/auth/'+modo,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});const d=await r.json();if(!r.ok)throw new Error(d.mensaje);mensaje.textContent=d.mensaje;form.hidden=true;}catch(e){mensaje.textContent=e.message;}finally{btn.disabled=false;}});
}
