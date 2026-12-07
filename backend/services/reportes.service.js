// Importar conexion con MySQL
const db = require("../config/db");

// Obtener categorias
async function obtenerCategorias() {

    const [categorias] = await db.execute(
        `SELECT id_categoria, nombre, descripcion, nivel_urgencia
         FROM categorias
         ORDER BY id_categoria ASC`
    );

    return categorias;
}

// Crear un nuevo reporte
async function crearReporte(datos) {

    const conexion = await db.getConnection();

    try {

        // Iniciar transaccion
        await conexion.beginTransaction();

        // Guardar ubicacion
        const [ubicacion] = await conexion.execute(
            `INSERT INTO ubicaciones
            (latitud, longitud, direccion)
            VALUES (?, ?, ?)`,
            [
                datos.latitud,
                datos.longitud,
                datos.direccion
            ]
        );

        // Guardar reporte
        const [reporte] = await conexion.execute(
            `INSERT INTO reportes
            (id_usuario, id_categoria, id_estado,
            id_ubicacion, descripcion)
            VALUES (?, ?, ?, ?, ?)`,
            [
                datos.id_usuario,
                datos.id_categoria,
                1,
                ubicacion.insertId,
                datos.descripcion
            ]
        );

        // Guardar fotografia
        await conexion.execute(
            `INSERT INTO fotografias
            (id_reporte, ruta_archivo)
            VALUES (?, ?)`,
            [
                reporte.insertId,
                datos.ruta_archivo
            ]
        );

        // Confirmar transaccion
        await conexion.commit();

        return reporte.insertId;

    } catch (error) {

        // Revertir cambios si ocurre un error
        await conexion.rollback();

        throw error;

    } finally {

        // Liberar conexion
        conexion.release();
    }
}

// Obtener reportes de un ciudadano
async function obtenerMisReportes(idUsuario) {

    const [reportes] = await db.execute(
        `SELECT
            r.id_reporte,
            r.id_categoria,
            c.nombre AS categoria,
            r.descripcion,
            e.nombre AS estado,
            c.nivel_urgencia AS urgencia,
            ub.latitud,
            ub.longitud,
            ub.direccion,
            r.fecha_creacion,
            r.fecha_actualizacion,
            COUNT(v.id_voto) AS votos,

            CASE
                WHEN (c.nivel_urgencia * 10) + COUNT(v.id_voto) >= 40
                    THEN 'Alta'
                WHEN (c.nivel_urgencia * 10) + COUNT(v.id_voto) >= 20
                    THEN 'Media'
                ELSE 'Baja'
            END AS prioridad

        FROM reportes r

        INNER JOIN categorias c
            ON r.id_categoria = c.id_categoria

        INNER JOIN estados e
            ON r.id_estado = e.id_estado

        INNER JOIN ubicaciones ub
            ON r.id_ubicacion = ub.id_ubicacion

        LEFT JOIN votos v
            ON r.id_reporte = v.id_reporte

        WHERE r.id_usuario = ?

        GROUP BY
            r.id_reporte,
            r.id_categoria,
            c.nombre,
            r.descripcion,
            e.nombre,
            c.nivel_urgencia,
            ub.latitud,
            ub.longitud,
            ub.direccion,
            r.fecha_creacion,
            r.fecha_actualizacion

        ORDER BY r.fecha_creacion DESC`,

        [idUsuario]
    );

    return reportes;
}


// ======================================
// OBTENER REPORTES DE LA COMUNIDAD
// ======================================

async function obtenerReportesComunidad() {

    const [reportes] = await db.execute(
        `SELECT
            r.id_reporte,
            r.id_categoria,
            c.nombre AS categoria,
            r.descripcion,
            e.nombre AS estado,
            c.nivel_urgencia AS urgencia,
            ub.latitud,
            ub.longitud,
            ub.direccion,
            r.fecha_creacion,
            r.fecha_actualizacion,
            COUNT(v.id_voto) AS votos,

            CASE
                WHEN (c.nivel_urgencia * 10) + COUNT(v.id_voto) >= 40
                    THEN 'Alta'
                WHEN (c.nivel_urgencia * 10) + COUNT(v.id_voto) >= 20
                    THEN 'Media'
                ELSE 'Baja'
            END AS prioridad

        FROM reportes r

        INNER JOIN categorias c
            ON r.id_categoria = c.id_categoria

        INNER JOIN estados e
            ON r.id_estado = e.id_estado

        INNER JOIN ubicaciones ub
            ON r.id_ubicacion = ub.id_ubicacion

        LEFT JOIN votos v
            ON r.id_reporte = v.id_reporte

        GROUP BY
            r.id_reporte,
            r.id_categoria,
            c.nombre,
            r.descripcion,
            e.nombre,
            c.nivel_urgencia,
            ub.latitud,
            ub.longitud,
            ub.direccion,
            r.fecha_creacion,
            r.fecha_actualizacion

        ORDER BY r.fecha_creacion DESC,
                 r.id_reporte DESC`
    );

    return reportes;
}

// Obtener detalle de un reporte
async function obtenerDetalleReporte(idReporte) {

    const [reportes] = await db.execute(
        `SELECT
            r.id_reporte,
            r.id_categoria,
            c.nombre AS categoria,
            r.descripcion,
            e.nombre AS estado,
            c.nivel_urgencia AS urgencia,
            ub.latitud,
            ub.longitud,
            ub.direccion,
            r.fecha_creacion,
            r.fecha_actualizacion,

            (
                SELECT COUNT(*)
                FROM votos v
                WHERE v.id_reporte = r.id_reporte
            ) AS votos,

            EXISTS (
                SELECT 1
                FROM fotografias f
                WHERE f.id_reporte = r.id_reporte
            ) AS tiene_fotografia

        FROM reportes r

        INNER JOIN categorias c
            ON r.id_categoria = c.id_categoria

        INNER JOIN estados e
            ON r.id_estado = e.id_estado

        INNER JOIN ubicaciones ub
            ON r.id_ubicacion = ub.id_ubicacion

        WHERE r.id_reporte = ?`,

        [idReporte]
    );

    if (reportes.length === 0) {
        return null;
    }

    const reporte = reportes[0];

    const puntuacion =
        (Number(reporte.urgencia) * 10) +
        Number(reporte.votos);

    if (puntuacion >= 40) {

        reporte.prioridad = "Alta";

    } else if (puntuacion >= 20) {

        reporte.prioridad = "Media";

    } else {

        reporte.prioridad = "Baja";
    }

    return reporte;
}

// ======================================
// OBTENER FOTOGRAFIA DE UN REPORTE
// ======================================

async function obtenerFotografiaReporte(idReporte) {

    const [fotografias] = await db.execute(
        `SELECT
            id_fotografia,
            id_reporte,
            ruta_archivo
        FROM fotografias
        WHERE id_reporte = ?`,

        [idReporte]
    );

    // Verificar si existe una fotografia registrada
    if (fotografias.length === 0) {

        return null;
    }

    return fotografias[0];
}

// Exportar funciones
module.exports = {
    obtenerCategorias,
    crearReporte,
    obtenerMisReportes,
    obtenerReportesComunidad,
    obtenerDetalleReporte,
    obtenerFotografiaReporte
};