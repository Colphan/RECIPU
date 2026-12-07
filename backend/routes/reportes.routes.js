// Importar dependencias
const express = require("express");
const multer = require("multer");
const reportesController = require("../controllers/reportes.controller");
const { autenticarUsuario } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

const router = express.Router();

// Consultar categorias
router.get("/categorias", reportesController.obtenerCategorias);

// Consultar reportes del ciudadano
router.get(
    "/mios",
    autenticarUsuario,
    reportesController.obtenerMisReportes
);

// Crear un reporte
router.post(
    "/",
    autenticarUsuario,
    upload.single("fotografia"),
    reportesController.crearReporte
);

// Gestionar errores de subida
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