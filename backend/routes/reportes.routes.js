// Importar dependencias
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

// Consultar reportes de la comunidad
router.get("/", reportesController.obtenerReportesComunidad);

// Obtener fotografia de un reporte
router.get("/:id/fotografia", reportesController.obtenerFotografiaReporte);

// Consultar detalle de un reporte
router.get("/:id", reportesController.obtenerDetalleReporte);

// ======================================
// RUTAS POST
// ======================================

// Crear un reporte
router.post(
    "/",
    autenticarUsuario,
    upload.single("fotografia"),
    reportesController.crearReporte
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

// Exportar rutas
module.exports = router;