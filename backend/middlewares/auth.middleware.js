const db = require('../config/db');
async function autenticarUsuario(req,res,next) {
  if (!req.session?.idUsuario) return res.status(401).json({mensaje:'Iniciá sesión para continuar'});
  try {
    const [rows] = await db.execute('SELECT id_usuario,nombre,correo,rol FROM usuarios WHERE id_usuario=? AND correo_verificado IS NOT NULL',[req.session.idUsuario]);
    if (!rows.length) return res.status(401).json({mensaje:'Sesión no válida'});
    req.usuario=rows[0]; next();
  } catch(error) { next(error); }
}
module.exports={autenticarUsuario};
