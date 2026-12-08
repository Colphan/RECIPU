const express=require('express');
const bcrypt=require('bcrypt');
const db=require('../config/db');
const {autenticarUsuario}=require('../middlewares/auth.middleware');
const router=express.Router();
const intentos=new Map();
function limitar(req,res,next){
  const key=req.ip; const now=Date.now();
  for(const [k,v] of intentos) if(v.fin<=now) intentos.delete(k);
  const item=intentos.get(key)||{n:0,fin:now+15*60000};
  if(++item.n>30) return res.status(429).json({mensaje:'Demasiados intentos. Esperá 15 minutos.'});
  intentos.set(key,item); next();
}
const correoValido=c=>typeof c==='string' && c.length<=150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
const claveValida=c=>typeof c==='string' && c.length>=8 && Buffer.byteLength(c,'utf8')<=72;
router.post('/registro',limitar,async(req,res,next)=>{
  const {nombre,correo,contrasena}=req.body||{};
  if(typeof nombre!=='string'||nombre.trim().length<3||nombre.trim().length>100||!correoValido(correo)||!claveValida(contrasena)) return res.status(400).json({mensaje:'Revisá nombre, correo y contraseña (mínimo 8 caracteres, máximo 72 bytes).'});
  try{
    const hash=await bcrypt.hash(contrasena,12);
    await db.execute('INSERT INTO usuarios (nombre,correo,contrasena_hash,rol) VALUES (?,?,?,?)',[nombre.trim(),correo.toLowerCase(),hash,'ciudadano']);
    res.status(201).json({mensaje:'Cuenta creada. Ya podés iniciar sesión.'});
  }catch(e){if(e.code==='ER_DUP_ENTRY') return res.status(409).json({mensaje:'El correo ya está registrado.'});next(e);}
});
router.post('/login',limitar,async(req,res,next)=>{
  const {correo,contrasena,recordar}=req.body||{};
  if(!correoValido(correo)||!claveValida(contrasena)) return res.status(401).json({mensaje:'Correo o contraseña incorrectos.'});
  try{
    const [rows]=await db.execute('SELECT id_usuario,contrasena_hash,rol FROM usuarios WHERE correo=?',[correo.toLowerCase()]);
    const u=rows[0];
    if(!u||!await bcrypt.compare(contrasena,u.contrasena_hash)) return res.status(401).json({mensaje:'Correo o contraseña incorrectos.'});
    req.session.regenerate(err=>{if(err)return next(err);req.session.idUsuario=u.id_usuario;
      req.session.cookie.maxAge=recordar===true?30*86400000:null;
      req.session.save(err=>err?next(err):res.json({rol:u.rol}));
    });
  }catch(e){next(e);}
});
router.get('/sesion',autenticarUsuario,(req,res)=>res.json(req.usuario));
router.post('/logout',(req,res,next)=>req.session.destroy(err=>{if(err)return next(err);res.clearCookie('recipu.sid',{path:'/'});res.json({mensaje:'Sesión cerrada'});}));
module.exports=router;
