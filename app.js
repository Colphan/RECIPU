// Importar dependencias
require("dotenv").config();
const express = require("express");
const path = require("path");
const db = require("./backend/config/db");
const reportesRoutes = require("./backend/routes/reportes.routes");

// Inicializar Express
const app = express();
const session = require('express-session');
const MySQLStore = require('./backend/config/session-store');
const authRoutes = require('./backend/routes/auth.routes');
const { autenticarUsuario } = require('./backend/middlewares/auth.middleware');
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error('SESSION_SECRET debe tener al menos 32 caracteres');
app.use(session({name:'recipu.sid',secret:process.env.SESSION_SECRET,store:new MySQLStore(),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'}}));
app.use('/api', (req,res,next)=>{
  res.setHeader('Cache-Control','no-store');
  if (!['GET','HEAD','OPTIONS'].includes(req.method) && req.get('origin')) {
    try { if(new URL(req.get('origin')).host!==req.get('host')) return res.status(403).json({mensaje:'Origen no permitido'}); } catch { return res.sendStatus(403); }
  }
  next();
});
const PORT = process.env.PORT || 3000;

// Configurar middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de reportes
app.use('/api/auth',authRoutes);
app.use("/api/reportes", reportesRoutes);
for (const pagina of ['ciudadano','crear-reporte','seguimiento','administrador']) {
  app.get('/'+pagina+'.html', (req,res,next)=>{
    if(!req.session?.idUsuario) return res.redirect('/login.html');
    autenticarUsuario(req,res,()=>{
      const rol=pagina==='administrador'?'administrador':'ciudadano';
      if(req.usuario.rol!==rol) return res.redirect(req.usuario.rol==='administrador'?'/administrador.html':'/ciudadano.html');
      res.setHeader('Cache-Control','no-store');next();
    });
  });
}

// Servir archivos del frontend
app.use(express.static(path.join(__dirname, "public")));

// Ruta de prueba del servidor
app.get("/api", (req, res) => {
    res.json({
        mensaje: "API de RECIPU funcionando"
    });
});

// Ruta de prueba de MySQL
app.get("/api/conexion", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            mensaje: "Conexion con MySQL exitosa"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            mensaje: "Error de conexion con MySQL"
        });
    }
});

app.use((err,req,res,next)=>{console.error(err.message);if(res.headersSent)return next(err);res.status(500).json({mensaje:'Error interno del servidor'});});
// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor RECIPU activo en el puerto ${PORT}`);
});



