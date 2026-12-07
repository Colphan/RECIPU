// Importar dependencias
require("dotenv").config();
const express = require("express");
const path = require("path");
const db = require("./backend/config/db");
const reportesRoutes = require("./backend/routes/reportes.routes");

// Inicializar Express
const app = express();
const PORT = process.env.PORT || 3000;

// Configurar middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas de reportes
app.use("/api/reportes", reportesRoutes);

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

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor RECIPU activo en el puerto ${PORT}`);
});



