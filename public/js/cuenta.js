const modo=new URLSearchParams(location.search).get('modo');
const token=location.hash.slice(1);history.replaceState(null,'',location.pathname+location.search);
const titulos={verificar:'Verificá tu correo',reenviar:'Reenviar verificación',recuperar:'Recuperá tu contraseña',restablecer:'Creá una nueva contraseña'};
const form=document.getElementById('formCuenta'),mensaje=document.getElementById('mensajeCuenta');
if(!Object.hasOwn(titulos,modo)){form.hidden=true;mensaje.textContent='Solicitud inválida.';}else{
 document.getElementById('tituloCuenta').textContent=titulos[modo];
 const campos=document.getElementById('camposCuenta');
 if(modo==='reenviar'||modo==='recuperar')campos.innerHTML='<label for="email" class="form-label">Correo electrónico</label><input id="email" type="email" class="form-control" maxlength="150" required autocomplete="email">';
 if(modo==='restablecer')campos.innerHTML='<label for="clave" class="form-label">Nueva contraseña</label><input id="clave" type="password" class="form-control" minlength="8" required autocomplete="new-password"><label for="confirmar" class="form-label mt-3">Confirmar contraseña</label><input id="confirmar" type="password" class="form-control" minlength="8" required autocomplete="new-password">';
 if(modo==='verificar')campos.textContent='Presioná Continuar para verificar tu cuenta.';
 form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;mensaje.textContent='Procesando...';try{const datos={token};if(document.getElementById('email'))datos.correo=document.getElementById('email').value.trim();if(modo==='restablecer'){datos.contrasena=document.getElementById('clave').value;if(datos.contrasena!==document.getElementById('confirmar').value)throw new Error('Las contraseñas no coinciden.');}const r=await fetch('/api/auth/'+modo,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});const d=await r.json();if(!r.ok)throw new Error(d.mensaje);mensaje.textContent=d.mensaje;form.hidden=true;}catch(e){mensaje.textContent=e.message;}finally{btn.disabled=false;}});
}
