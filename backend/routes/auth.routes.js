const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const db = require('../config/db');
const { enviarEnlace } = require('../config/mailer');
const { autenticarUsuario } = require('../middlewares/auth.middleware');

const router = express.Router();

// ---------------------------------------------------------------
// Limitadores de intentos (15 minutos)
// ---------------------------------------------------------------

// Limite general: login, verificar y restablecer
const limitar = rateLimit({
    windowMs: 15 * 60000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { mensaje: 'Demasiados intentos. Esperá 15 minutos.' }
});

// Limite estricto: rutas que envian correos
const limitarCorreo = rateLimit({
    windowMs: 15 * 60000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { mensaje: 'Demasiadas solicitudes. Esperá 15 minutos.' }
});

// ---------------------------------------------------------------
// Funciones de apoyo
// ---------------------------------------------------------------

// Valida formato y largo del correo
const correoValido = c =>
    typeof c === 'string' && c.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);

// Valida la contrasena (minimo 8 caracteres, maximo 72 bytes por bcrypt)
const claveValida = c =>
    typeof c === 'string' && c.length >= 8 && Buffer.byteLength(c, 'utf8') <= 72;

// Convierte el token en hash SHA-256 (en la BD nunca se guarda el token real)
const hashToken = t => crypto.createHash('sha256').update(t).digest('hex');

// Crea un token, guarda su hash y envia el enlace por correo
// verificar = 24 horas (1440 min), restablecer = 30 minutos
async function emitir(u, tipo) {
    const token = crypto.randomBytes(32).toString('hex');
    const minutos = tipo === 'verificar' ? 1440 : 30;

    await db.execute(
        'INSERT INTO tokens_auth (id_usuario,tipo,token_hash,expira) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL ? MINUTE)) ON DUPLICATE KEY UPDATE token_hash=VALUES(token_hash),expira=VALUES(expira)',
        [u.id_usuario, tipo, hashToken(token), minutos]
    );

    await enviarEnlace(u.correo, tipo, token);
}

// ---------------------------------------------------------------
// POST /registro - crear cuenta y enviar correo de verificacion
// ---------------------------------------------------------------
router.post('/registro', limitarCorreo, async (req, res, next) => {
    const { nombre, correo, contrasena } = req.body || {};

    // Validar datos de entrada
    if (
        typeof nombre !== 'string' ||
        nombre.trim().length < 3 ||
        nombre.trim().length > 100 ||
        !correoValido(correo) ||
        !claveValida(contrasena)
    ) {
        return res.status(400).json({
            mensaje: 'Revisá nombre, correo y contraseña (mínimo 8 caracteres, máximo 72 bytes).'
        });
    }

    try {
        const email = correo.toLowerCase();
        const hash = await bcrypt.hash(contrasena, 12);

        const [r] = await db.execute(
            'INSERT INTO usuarios (nombre,correo,contrasena_hash,rol) VALUES (?,?,?,?)',
            [nombre.trim(), email, hash, 'ciudadano']
        );

        // Enviar correo de verificacion (si falla, la cuenta igual queda creada)
        try {
            await emitir({ id_usuario: r.insertId, correo: email }, 'verificar');
        } catch (e) {
            console.error('Error de envío SMTP:', e.code);
            return res.status(201).json({
                mensaje: 'Cuenta creada. No se pudo enviar el correo.',
                correoEnviado: false
            });
        }

        res.status(201).json({
            mensaje: 'Cuenta creada. Revisá tu correo para verificarla antes de iniciar sesión.',
            correoEnviado: true
        });
    } catch (e) {
        // Correo repetido
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado. Iniciá sesión para continuar.'
            });
        }
        next(e);
    }
});

// ---------------------------------------------------------------
// POST /login - iniciar sesion
// ---------------------------------------------------------------
router.post('/login', limitar, async (req, res, next) => {
    const { correo, contrasena, recordar } = req.body || {};

    if (!correoValido(correo) || !claveValida(contrasena)) {
        return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
    }

    try {
        const [rows] = await db.execute(
            'SELECT id_usuario,contrasena_hash,rol,correo_verificado FROM usuarios WHERE correo=?',
            [correo.toLowerCase()]
        );
        const u = rows[0];

        // Mismo mensaje si el usuario no existe o la contrasena es incorrecta
        if (!u || !await bcrypt.compare(contrasena, u.contrasena_hash)) {
            return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' });
        }

        // Exigir correo verificado
        if (!u.correo_verificado) {
            return res.status(403).json({
                mensaje: 'Verificá tu correo antes de ingresar.',
                codigo: 'CORREO_NO_VERIFICADO'
            });
        }

        // Crear una sesion nueva (regenerate evita fijacion de sesion)
        req.session.regenerate(err => {
            if (err) return next(err);

            req.session.idUsuario = u.id_usuario;
            // "Recordarme" = 30 dias; si no, la cookie dura hasta cerrar el navegador
            req.session.cookie.maxAge = recordar === true ? 30 * 86400000 : null;

            req.session.save(err => err ? next(err) : res.json({ rol: u.rol }));
        });
    } catch (e) {
        next(e);
    }
});

// ---------------------------------------------------------------
// POST /reenviar y POST /recuperar - solicitar un correo con enlace
// reenviar = verificacion de cuenta, recuperar = restablecer contrasena
// ---------------------------------------------------------------
for (const [ruta, tipo] of [['reenviar', 'verificar'], ['recuperar', 'restablecer']]) {
    router.post('/' + ruta, limitarCorreo, async (req, res, next) => {
        const { correo } = req.body || {};

        if (!correoValido(correo)) {
            return res.status(400).json({ mensaje: 'Ingresá un correo válido.' });
        }

        try {
            const [rows] = await db.execute(
                'SELECT id_usuario,correo,correo_verificado FROM usuarios WHERE correo=?',
                [correo.toLowerCase()]
            );
            const u = rows[0];

            // Solo se envia si la cuenta existe y cumple la condicion del tipo:
            // verificar -> cuenta sin verificar / restablecer -> cuenta ya verificada
            if (u && (tipo === 'verificar' ? !u.correo_verificado : !!u.correo_verificado)) {
                try {
                    await emitir(u, tipo);
                } catch (e) {
                    console.error('Error SMTP:', e.code);
                }
            }

            // Respuesta generica para no revelar si el correo existe
            res.json({
                mensaje: 'Si la cuenta cumple las condiciones, recibirás un correo con las instrucciones.'
            });
        } catch (e) {
            next(e);
        }
    });
}

// ---------------------------------------------------------------
// POST /verificar y POST /restablecer - usar el token del enlace
// verificar = marca el correo como verificado
// restablecer = cambia la contrasena y cierra las sesiones abiertas
// ---------------------------------------------------------------
for (const tipo of ['verificar', 'restablecer']) {
    router.post('/' + tipo, limitar, async (req, res, next) => {
        const { token, contrasena } = req.body || {};

        // El token debe ser de 64 caracteres hexadecimales
        if (
            typeof token !== 'string' ||
            !/^[a-f0-9]{64}$/.test(token) ||
            (tipo === 'restablecer' && !claveValida(contrasena))
        ) {
            return res.status(400).json({ mensaje: 'Enlace o contraseña inválidos.' });
        }

        let c;
        try {
            const hash = tipo === 'restablecer' ? await bcrypt.hash(contrasena, 12) : null;

            // Transaccion: el token se usa una sola vez
            c = await db.getConnection();
            await c.beginTransaction();

            const [rows] = await c.execute(
                'SELECT id_usuario FROM tokens_auth WHERE token_hash=? AND tipo=? AND expira>NOW() FOR UPDATE',
                [hashToken(token), tipo]
            );

            if (!rows.length) {
                await c.rollback();
                return res.status(400).json({ mensaje: 'Enlace vencido o utilizado. Solicitá uno nuevo.' });
            }

            const id = rows[0].id_usuario;

            if (tipo === 'verificar') {
                await c.execute('UPDATE usuarios SET correo_verificado=NOW() WHERE id_usuario=?', [id]);
            } else {
                await c.execute('UPDATE usuarios SET contrasena_hash=? WHERE id_usuario=?', [hash, id]);
                // Cerrar todas las sesiones activas de ese usuario
                await c.execute(
                    "DELETE FROM sesiones WHERE JSON_UNQUOTE(JSON_EXTRACT(datos,'$.idUsuario'))=?",
                    [String(id)]
                );
            }

            // Eliminar el token ya usado
            await c.execute('DELETE FROM tokens_auth WHERE id_usuario=? AND tipo=?', [id, tipo]);
            await c.commit();

            res.json({
                mensaje: tipo === 'verificar'
                    ? 'Correo verificado. Ya podés iniciar sesión.'
                    : 'Contraseña actualizada. Iniciá sesión nuevamente.'
            });
        } catch (e) {
            if (c) await c.rollback();
            next(e);
        } finally {
            if (c) c.release();
        }
    });
}

// ---------------------------------------------------------------
// GET /sesion - datos del usuario con sesion activa
// ---------------------------------------------------------------
router.get('/sesion', autenticarUsuario, (req, res) => res.json(req.usuario));

// ---------------------------------------------------------------
// POST /logout - cerrar sesion
// ---------------------------------------------------------------
router.post('/logout', (req, res, next) =>
    req.session.destroy(err => {
        if (err) return next(err);
        res.clearCookie('recipu.sid', { path: '/' });
        res.json({ mensaje: 'Sesión cerrada' });
    })
);

module.exports = router;