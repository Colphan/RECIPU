// Importar dependencias
const mysql = require("mysql2/promise");
require("dotenv").config();

// Configurar la conexion con MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0

});

// Exportar la conexion
module.exports = pool;