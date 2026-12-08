// Importar servicio de reportes
const reportesService = require("../services/reportes.service");
const fs = require("fs/promises");
const path = require("path");

// Consultar categorias
async function obtenerCategorias(req, res) {

    try {

        const categorias = await reportesService.obtenerCategorias();

        res.json(categorias);

    } catch (error) {

        console.error(error.message);

        res.status(500).json({
            mensaje: "Error al obtener las categorias"
        });
    }
}

// Crear un nuevo reporte
async function crearReporte(req, res) {

    let reporteGuardado = false;

    try {

        // Obtener datos del formulario
        const {
            id_categoria,
            descripcion,
            latitud,
            longitud,
            direccion
        } = req.body;

        // Convertir valores numericos
        const categoria = Number(id_categoria);
        const lat = Number(latitud);
        const lng = Number(longitud);

        // Validar categoria
        const categorias = await reportesService.obtenerCategorias();

        if (!categorias.some(c => c.id_categoria === categoria)) {
            return res.status(400).json({
                mensaje: "Seleccione una categoria valida"
            });
        }

        // Validar descripcion
        if (
            typeof descripcion !== "string" ||
            descripcion.trim().length < 15 ||
            descripcion.trim().length > 1000
        ) {
            return res.status(400).json({
                mensaje: "La descripcion debe contener entre 15 y 1000 caracteres"
            });
        }

        // Validar ubicacion
        if (
            typeof latitud !== "string" ||
            typeof longitud !== "string" ||
            latitud.trim() === "" ||
            longitud.trim() === "" ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            return res.status(400).json({
                mensaje: "Seleccione una ubicacion valida"
            });
        }

        // Validar direccion
        if (
            direccion !== undefined &&
            (typeof direccion !== "string" ||
            direccion.trim().length > 500)
        ) {
            return res.status(400).json({
                mensaje: "La direccion no es valida"
            });
        }

        // Validar fotografia obligatoria
        if (!req.file) {
            return res.status(400).json({
                mensaje: "Debe adjuntar una fotografia"
            });
        }

        // Comprobar contenido de la fotografia
        const { fileTypeFromFile } = await import("file-type");
        const tipo = await fileTypeFromFile(req.file.path);

        if (
            !tipo ||
            !["image/jpeg", "image/png", "image/webp"].includes(tipo.mime) ||
            tipo.mime !== req.file.mimetype
        ) {
            return res.status(400).json({
                mensaje: "La fotografia no tiene un formato valido"
            });
        }

        // Preparar datos para el servicio
        const datos = {
            id_usuario: req.usuario.id_usuario,
            id_categoria: categoria,
            descripcion: descripcion.trim(),
            latitud: lat,
            longitud: lng,
            direccion: direccion?.trim() || null,
            ruta_archivo: "uploads/reportes/" + req.file.filename
        };

        // Guardar reporte en MySQL
        const idReporte = await reportesService.crearReporte(datos);

        reporteGuardado = true;

        // Confirmar registro exitoso
        return res.status(201).json({
            mensaje: "Reporte creado correctamente",
            id_reporte: idReporte
        });

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al crear el reporte"
        });

    } finally {

        // Eliminar fotografia si el reporte no fue guardado
        if (!reporteGuardado && req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (error) {
                console.error("Error al eliminar fotografia:", error.message);
            }
        }
    }
}

// Obtener reportes del ciudadano
async function obtenerMisReportes(req, res) {

    try {

        // Obtener el ID del usuario autenticado
        const idUsuario = req.usuario.id_usuario;

        // Consultar los reportes
        const reportes =
            await reportesService.obtenerMisReportes(idUsuario);

        // Devolver los resultados
        return res.status(200).json(reportes);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al obtener los reportes del ciudadano"
        });
    }
}
// Obtener reportes de la comunidad
async function obtenerReportesComunidad(req, res) {

    try {

        const reportes =
            await reportesService.obtenerReportesComunidad();

        return res.status(200).json(reportes);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al obtener los reportes de la comunidad"
        });
    }
}
// Obtener detalle de un reporte
async function obtenerDetalleReporte(req, res) {

    try {

        const idReporte = Number(req.params.id);

        // Validar identificador
        if (!Number.isSafeInteger(idReporte) || idReporte <= 0) {

            return res.status(400).json({
                mensaje: "Identificador de reporte invalido"
            });
        }

        const reporte =
            await reportesService.obtenerDetalleReporte(idReporte);

        // Verificar si existe el reporte
        if (!reporte) {

            return res.status(404).json({
                mensaje: "Reporte no encontrado"
            });
        }

        return res.status(200).json(reporte);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al obtener el detalle del reporte"
        });
    }
}

// ======================================
// OBTENER FOTOGRAFIA DEL REPORTE
// ======================================

async function obtenerFotografiaReporte(req, res) {

    try {

        const idReporte = Number(req.params.id);

        // Validar identificador
        if (!Number.isSafeInteger(idReporte) || idReporte <= 0) {

            return res.status(400).json({
                mensaje: "Identificador de reporte invalido"
            });
        }

        // Consultar fotografia en MySQL
        const fotografia =
            await reportesService.obtenerFotografiaReporte(idReporte);

        if (!fotografia) {

            return res.status(404).json({
                mensaje: "Fotografia no encontrada"
            });
        }

        // Validar formato de la ruta almacenada
        const formatoRuta =
            /^uploads\/reportes\/[a-f0-9-]{36}\.(jpg|png|webp)$/i;

        if (!formatoRuta.test(fotografia.ruta_archivo)) {

            return res.status(404).json({
                mensaje: "Fotografia no disponible"
            });
        }

        // Obtener ruta absoluta del archivo
        const rutaAbsoluta = path.resolve(
            __dirname,
            "../../",
            fotografia.ruta_archivo
        );

        // Verificar que el archivo exista
        try {

            const archivo = await fs.lstat(rutaAbsoluta);

            if (!archivo.isFile()) {

                return res.status(404).json({
                    mensaje: "Fotografia no disponible"
                });
            }

        } catch (error) {

            if (error.code === "ENOENT") {

                return res.status(404).json({
                    mensaje: "Archivo de fotografia no encontrado"
                });
            }

            throw error;
        }

        // Enviar fotografia al navegador
        res.setHeader("X-Content-Type-Options", "nosniff");

        return res.sendFile(rutaAbsoluta);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al obtener la fotografia"
        });
    }
}


// ======================================
// SISTEMA DE VOTACIONES
// ======================================

// Consultar mis votos

async function obtenerMisVotos(req, res) {

    try {

        if (req.usuario.rol !== "ciudadano") {

            return res.status(403).json({
                mensaje: "Acceso exclusivo para ciudadanos"
            });

        }

        const votos = await reportesService.obtenerMisVotos(
            req.usuario.id_usuario
        );

        return res.status(200).json(votos);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al consultar los votos"
        });

    }

}


// Procesar una operacion de voto

async function procesarVoto(req, res, apoyar) {

    try {

        if (req.usuario.rol !== "ciudadano") {

            return res.status(403).json({
                mensaje: "Solo los ciudadanos pueden votar"
            });

        }

        const idReporte = Number(req.params.id);

        if (!Number.isSafeInteger(idReporte) || idReporte <= 0) {

            return res.status(400).json({
                mensaje: "Identificador de reporte invalido"
            });

        }

        const resultado = await reportesService.gestionarVoto(
            idReporte,
            req.usuario.id_usuario,
            apoyar
        );

        const { codigo, ...datos } = resultado;

        return res.status(codigo).json(datos);

    } catch (error) {

        console.error(error.message);

        return res.status(500).json({
            mensaje: "Error al procesar el voto"
        });

    }

}


// Apoyar un reporte

async function registrarVoto(req, res) {

    return procesarVoto(req, res, true);

}


// Retirar un voto

async function retirarVoto(req, res) {

    return procesarVoto(req, res, false);

}


async function obtenerComentarios(req, res) {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({mensaje: "Identificador inválido"});
    try {
        const comentarios = await reportesService.obtenerComentarios(id);
        if (comentarios === null) return res.status(404).json({mensaje: "Reporte no encontrado"});
        return res.json(comentarios);
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({mensaje: "Error al consultar comentarios"});
    }
}

async function crearComentario(req, res) {
    if (req.usuario.rol !== "ciudadano") return res.status(403).json({mensaje: "Solo los ciudadanos pueden comentar"});
    const id = Number(req.params.id);
    const contenido = typeof req.body?.contenido === "string" ? req.body.contenido.trim() : "";
    if (!Number.isSafeInteger(id) || id <= 0 || contenido.length < 3 || contenido.length > 500)
        return res.status(400).json({mensaje: "Identificador o comentario inválido"});
    try {
        const creado = await reportesService.crearComentario(id, req.usuario.id_usuario, contenido);
        if (!creado) return res.status(404).json({mensaje: "Reporte no encontrado"});
        return res.status(201).json({mensaje: "Comentario publicado correctamente"});
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({mensaje: "Error al publicar comentario"});
    }
}

async function obtenerReportesAdmin(req, res) {
    if (req.usuario.rol !== "administrador") return res.status(403).json({mensaje: "Acceso exclusivo para administradores"});
    return obtenerReportesComunidad(req, res);
}

async function actualizarEstado(req, res) {
    if (req.usuario.rol !== "administrador") return res.status(403).json({mensaje: "Acceso exclusivo para administradores"});
    const id = Number(req.params.id);
    const estado = req.body?.estado;
    if (!Number.isSafeInteger(id) || id <= 0 || !["Recibido", "En proceso", "Resuelto"].includes(estado))
        return res.status(400).json({mensaje: "Identificador o estado inválido"});
    try {
        if (!await reportesService.actualizarEstado(id, estado)) return res.status(404).json({mensaje: "Reporte no encontrado"});
        return res.json({mensaje: "Estado actualizado", estado});
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({mensaje: "No fue posible actualizar el estado"});
    }
}

module.exports = {
    obtenerReportesAdmin,
    actualizarEstado,
    obtenerCategorias,
    crearReporte,
    obtenerMisReportes,
    obtenerReportesComunidad,
    obtenerDetalleReporte,
    obtenerFotografiaReporte,
    obtenerMisVotos,
    registrarVoto,
    retirarVoto,
    obtenerComentarios,
    crearComentario
};
