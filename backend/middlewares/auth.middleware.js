// Importar conexion con MySQL
const db = require("../config/db");

// Middleware temporal de autenticacion
async function autenticarUsuario(req, res, next) {

    // Permitir autenticacion temporal solo en desarrollo local
    if (
        process.env.NODE_ENV !== "development" ||
        process.env.DEV_AUTH !== "true" ||
        !["127.0.0.1", "::1", "::ffff:127.0.0.1"]
            .includes(req.socket.remoteAddress)
    ) {
        return res.status(401).json({
            mensaje: "Acceso no autorizado"
        });
    }

    try {

        const [usuarios] = await db.execute(
            "SELECT id_usuario, nombre, correo, rol FROM usuarios WHERE id_usuario = ?",
            [process.env.DEV_USER_ID]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensaje: "Usuario no encontrado"
            });
        }

        req.usuario = usuarios[0];

        next();

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            mensaje: "Error de autenticacion"
        });
    }
}

// Exportar middleware
module.exports = { autenticarUsuario };