// Importar dependencias
const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

// Configurar carpeta de almacenamiento
const carpeta = path.join(
    __dirname, "../../uploads/reportes"
);

// Crear carpeta si no existe
fs.mkdirSync(carpeta, { recursive: true });

// Formatos permitidos
const formatos = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

// Configurar almacenamiento
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, carpeta);
    },

    filename: (req, file, cb) => {

        const extension = formatos[file.mimetype];
        const nombre = crypto.randomUUID() + extension;

        cb(null, nombre);
    }
});

// Filtrar formatos permitidos
const fileFilter = (req, file, cb) => {

    if (Object.hasOwn(formatos, file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Solo se permiten imagenes JPG, PNG y WebP"));
    }
};

// Configurar Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

// Exportar configuracion
module.exports = upload;