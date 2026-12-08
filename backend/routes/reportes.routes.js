
const express = require("express");
const multer = require("multer");
const reportesController = require("../controllers/reportes.controller");
const { autenticarUsuario } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

const router = express.Router();

// ======================================
// RUTAS GET
// ======================================

// Consultar categorias
router.get("/categorias", reportesController.obtenerCategorias);

// Obtener mis reportes
router.get("/mios", autenticarUsuario, reportesController.obtenerMisReportes);

// Obtener mis votos
router.get("/votos/mios", autenticarUsuario, reportesController.obtenerMisVotos);

// Consultar reportes de la comunidad
router.get("/", reportesController.obtenerReportesComunidad);

// Obtener fotografia
router.get("/:id/fotografia", reportesController.obtenerFotografiaReporte);

// Comentarios
router.get("/:id/comentarios", reportesController.obtenerComentarios);

router.post(
    "/:id/comentarios",
    autenticarUsuario,
    reportesController.crearComentario
);

// Administrador
router.get(
    "/admin",
    autenticarUsuario,
    reportesController.obtenerReportesAdmin
);

router.patch(
    "/:id/estado",
    autenticarUsuario,
    reportesController.actualizarEstado
);

// Consultar detalle
router.get("/:id", reportesController.obtenerDetalleReporte);

// ======================================
// RUTAS POST
// ======================================

// Crear reporte
router.post(
    "/",
    autenticarUsuario,
    upload.single("fotografia"),
    reportesController.crearReporte
);

// Registrar voto
router.post(
    "/:id/voto",
    autenticarUsuario,
    reportesController.registrarVoto
);

// ======================================
// RUTAS DELETE
// ======================================

// Retirar voto
router.delete(
    "/:id/voto",
    autenticarUsuario,
    reportesController.retirarVoto
);

// ======================================
// GESTION DE ERRORES
// ======================================

router.use((error, req, res, next) => {

    if (error instanceof multer.MulterError) {

        return res.status(400).json({
            mensaje: "Archivo invalido o superior al limite permitido"
        });

    }

    if (error.message === "Solo se permiten imagenes JPG, PNG y WebP") {

        return res.status(400).json({
            mensaje: error.message
        });

    }

    next(error);

});

module.exports = router;
