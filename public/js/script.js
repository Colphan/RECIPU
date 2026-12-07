// Selección visual del menú de navegación

const enlacesMenu = document.querySelectorAll(".navbar-nav .nav-link");

enlacesMenu.forEach(enlace => {

    enlace.addEventListener("click", function () {

        enlacesMenu.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

    });

});


// ======================================

// FORMULARIO DE INICIO DE SESIÓN

// Buscar el formulario por su ID
const formLogin = document.getElementById("formLogin");

// Comprobar que estamos en la página del login
if (formLogin) {

    formLogin.addEventListener("submit", function (evento) {

        // Evitar que la página se recargue
        evento.preventDefault();

        // Mensaje temporal mientras creamos el backend
        alert(
            "Formulario de RECIPU listo. " +
            "La validación de usuarios se agregará con Node.js."
        );

    });
}


// ======================================

// FORMULARIO DE REGISTRO - RECIPU

// Buscar el formulario de registro
const formRegistro = document.getElementById("formRegistro");

if (formRegistro) {

    formRegistro.addEventListener("submit", function (evento) {

        // Evitar que la página se recargue
        evento.preventDefault();

        // Obtener los datos del formulario
        const nombre = document.getElementById("nombreRegistro").value.trim();
        const correo = document.getElementById("correoRegistro").value.trim();
        const contrasena = document.getElementById("contrasenaRegistro").value;
        const confirmar = document.getElementById("confirmarContrasena").value;

        // Elemento donde mostramos los mensajes
        const mensaje = document.getElementById("mensajeRegistro");

        // Comprobar el nombre
        if (nombre.length < 3) {
            mensaje.textContent = "Ingresá un nombre de al menos 3 caracteres.";
            mensaje.className = "registro-mensaje error";
            return;
        }

        // Comprobar la contraseña
        if (contrasena.length < 8) {
            mensaje.textContent = "La contraseña debe tener al menos 8 caracteres.";
            mensaje.className = "registro-mensaje error";
            return;
        }

        // Comprobar que las contraseñas coincidan
        if (contrasena !== confirmar) {
            mensaje.textContent = "Las contraseñas no coinciden. Intentá nuevamente.";
            mensaje.className = "registro-mensaje error";
            return;
        }

        // Datos válidos para la demostración frontend
        mensaje.textContent =
            "Los datos del formulario son válidos. " +
            "El registro real se habilitará cuando conectemos Node.js y MySQL.";

        mensaje.className = "registro-mensaje exito";


    });

}


// ======================================
// CREAR REPORTE
// ======================================

const formCrearReporte = document.getElementById("formCrearReporte");

if (formCrearReporte) {

    // ======================================
// 0. CARGAR CATEGORÍAS DESDE MYSQL
// ======================================


async function cargarCategorias() {

    const selectCategoria =
        document.getElementById("categoriaReporte");

    selectCategoria.disabled = true;

    try {

        const respuesta = await fetch("/api/reportes/categorias");

        if (!respuesta.ok) {
            throw new Error("Error al obtener las categorías");
        }

        const categorias = await respuesta.json();

        selectCategoria.innerHTML =
            '<option value="">Seleccione una categoría</option>';

        categorias.forEach(function (categoria) {

            const opcion = document.createElement("option");

            opcion.value = categoria.id_categoria;
            opcion.textContent = categoria.nombre;

            selectCategoria.appendChild(opcion);

        });

        selectCategoria.disabled = false;

    } catch (error) {

        selectCategoria.innerHTML =
            '<option value="">Error al cargar categorías</option>';

        console.error(error);
    }
}

cargarCategorias();

    // ======================================
    // 1. MAPA INTERACTIVO
    // ======================================

    // Ubicación inicial aproximada de Costa Rica
    const mapa = L.map("mapaReporte").setView([9.93, -84.09], 10);

    // Cargar el mapa de OpenStreetMap

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            referrerPolicy: "strict-origin-when-cross-origin"
        }
    ).addTo(mapa);



    // Variable para guardar el marcador
    let marcador = null;

    // ======================================
    // 2. FUNCIÓN PARA SELECCIONAR UBICACIÓN
    // ======================================

    function seleccionarUbicacion(latitud, longitud) {

        // Si ya existe un marcador, moverlo
        if (marcador) {
            marcador.setLatLng([latitud, longitud]);
        } else {

            // Si no existe, crear uno nuevo
            marcador = L.marker([latitud, longitud]).addTo(mapa);
        }

        // Guardar las coordenadas
        document.getElementById("latitudReporte").value = latitud;
        document.getElementById("longitudReporte").value = longitud;

        // Mostrar las coordenadas seleccionadas
       obtenerDireccion(latitud, longitud);
    }


let ultimaConsulta = 0;
let direccionReporte = "";

async function obtenerDireccion(latitud, longitud) {

    const consulta = ++ultimaConsulta;
    direccionReporte = "";

    const ubicacion = document.getElementById(
        "ubicacionSeleccionada"
    );

    ubicacion.textContent = "Buscando dirección...";

    try {

        const url =
            "https://nominatim.openstreetmap.org/reverse" +
            "?format=jsonv2" +
            "&lat=" + latitud +
            "&lon=" + longitud +
            "&addressdetails=1" +
            "&accept-language=es";

        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error("Error al consultar dirección");
        }

        const datos = await respuesta.json();

        if (consulta !== ultimaConsulta) {
            return;
        }

        // Guardar la dirección obtenida
direccionReporte = datos.display_name || "";

// Mostrar la dirección seleccionada
ubicacion.textContent = direccionReporte
    ? "Dirección: " + direccionReporte
    : "No encontramos una dirección exacta.";

    } catch (error) {

        if (consulta !== ultimaConsulta) {
            return;
        }

        ubicacion.textContent =
    "No fue posible obtener la dirección exacta. Intentá seleccionar otro punto del mapa.";

        console.error(error);
    }
}


    // ======================================
    // 3. SELECCIONAR UBICACIÓN MANUALMENTE
    // ======================================

    // Cuando el usuario hace clic sobre el mapa
    mapa.on("click", function (evento) {

        const latitud = evento.latlng.lat;
        const longitud = evento.latlng.lng;

        seleccionarUbicacion(latitud, longitud);

    });

    // ======================================
    // 4. OBTENER UBICACIÓN ACTUAL
    // ======================================

    const btnUbicacionActual =
        document.getElementById("btnUbicacionActual");

    if (btnUbicacionActual) {

        btnUbicacionActual.addEventListener("click", function () {

            // Comprobar si el navegador permite geolocalización
            if (!navigator.geolocation) {
                alert("Tu navegador no permite obtener la ubicación actual.");
                return;
            }

            // Desactivar el botón mientras busca la ubicación
            btnUbicacionActual.disabled = true;

            btnUbicacionActual.innerHTML =
                '<i class="bi bi-arrow-repeat"></i> Buscando ubicación...';

            // Solicitar la ubicación al navegador
            navigator.geolocation.getCurrentPosition(

                // Si la ubicación se obtiene correctamente
                function (posicion) {

                    const latitud = posicion.coords.latitude;
                    const longitud = posicion.coords.longitude;

                    // Centrar el mapa en la ubicación actual
                    mapa.setView([latitud, longitud], 17);

                    // Colocar o mover el marcador
                    seleccionarUbicacion(latitud, longitud);

                    // Restaurar el botón
                    btnUbicacionActual.disabled = false;

                    btnUbicacionActual.innerHTML =
                        '<i class="bi bi-crosshair"></i> Usar mi ubicación actual';

                },

                // Si ocurre un error
                function (error) {

                    let mensaje = "No fue posible obtener tu ubicación.";

                    if (error.code === 1) {

                        mensaje =
                            "Debés permitir el acceso a tu ubicación en el navegador.";

                    } else if (error.code === 2) {

                        mensaje =
                            "El dispositivo no pudo determinar tu ubicación.";

                    } else if (error.code === 3) {

                        mensaje =
                            "La búsqueda de ubicación tardó demasiado.";

                    }

                    alert(mensaje);

                    // Restaurar el botón
                    btnUbicacionActual.disabled = false;

                    btnUbicacionActual.innerHTML =
                        '<i class="bi bi-crosshair"></i> Usar mi ubicación actual';

                },

                // Configuración de la ubicación
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0
                }

            );

        });

    }

    // ======================================
    // 5. VISTA PREVIA DE LA FOTOGRAFÍA
    // ======================================

    const fotoReporte = document.getElementById("fotoReporte");

    const vistaPrevia =
        document.getElementById("vistaPreviaFoto");

    const contenedorVistaPrevia =
        document.getElementById("vistaPreviaContenedor");

    const nombreFoto =
        document.getElementById("nombreFotoReporte");

    const mensajeReporte =
        document.getElementById("mensajeCrearReporte");

    let urlFotoAnterior = null;

    // Función para mostrar mensajes
    function mostrarMensajeReporte(texto, tipo) {

        mensajeReporte.textContent = texto;

        mensajeReporte.className =
            "registro-mensaje " + tipo;
    }

    // Detectar cuando el usuario selecciona una fotografía
    fotoReporte.addEventListener("change", function () {

        // Limpiar la imagen anterior
        if (urlFotoAnterior) {
            URL.revokeObjectURL(urlFotoAnterior);
            urlFotoAnterior = null;
        }

        vistaPrevia.removeAttribute("src");

        contenedorVistaPrevia.style.display = "none";

        const archivo = fotoReporte.files[0];

        // Si no seleccionó ninguna fotografía
        if (!archivo) {
            return;
        }

        // Formatos permitidos
        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        // Validar el formato
        if (!tiposPermitidos.includes(archivo.type)) {

            mostrarMensajeReporte(
                "Seleccioná una imagen JPG, PNG o WebP.",
                "error"
            );

            fotoReporte.value = "";
            return;
        }

        // Validar tamaño máximo de 5 MB
        if (archivo.size > 5 * 1024 * 1024) {

            mostrarMensajeReporte(
                "La fotografía no puede superar los 5 MB.",
                "error"
            );

            fotoReporte.value = "";
            return;
        }

        // Crear la vista previa
        urlFotoAnterior = URL.createObjectURL(archivo);

        vistaPrevia.src = urlFotoAnterior;

        nombreFoto.textContent = archivo.name;

        contenedorVistaPrevia.style.display = "block";

        // Limpiar mensajes anteriores
        mensajeReporte.textContent = "";

        mensajeReporte.className = "registro-mensaje";

    });

    // ======================================
    // 6. VALIDACIÓN DEL FORMULARIO
    // ======================================

    let enviandoReporte = false;
    formCrearReporte.addEventListener("submit", async function (evento) {

        // Evitar que la página se recargue
        evento.preventDefault();

        if (enviandoReporte) {
    return;
}

        // Obtener categoría
        const categoria =
            document.getElementById("categoriaReporte").value;

        // Obtener descripción
        const descripcion =
            document.getElementById("descripcionReporte").value.trim();

        // Obtener ubicación seleccionada
        const latitud =
            document.getElementById("latitudReporte").value;

        const longitud =
            document.getElementById("longitudReporte").value;

        // Obtener fotografía
        const archivo = fotoReporte.files[0];

        // ======================================
        // VALIDAR CATEGORÍA
        // ======================================

        if (!categoria) {

            mostrarMensajeReporte(
                "Seleccioná una categoría para el reporte.",
                "error"
            );

            return;
        }

        // ======================================
        // VALIDAR DESCRIPCIÓN
        // ======================================

        if (descripcion.length < 15) {

            mostrarMensajeReporte(
                "La descripción debe tener al menos 15 caracteres.",
                "error"
            );

            return;
        }

        // ======================================
        // VALIDAR UBICACIÓN
        // ======================================

        if (!latitud || !longitud) {

            mostrarMensajeReporte(
                "Seleccioná la ubicación del problema en el mapa.",
                "error"
            );

            return;
        }

        // ======================================
        // VALIDAR FOTOGRAFÍA
        // ======================================

        if (!archivo) {

            mostrarMensajeReporte(
                "Debés adjuntar una fotografía del problema.",
                "error"
            );

            return;
        }

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!tiposPermitidos.includes(archivo.type)) {

            mostrarMensajeReporte(
                "Seleccioná una imagen JPG, PNG o WebP.",
                "error"
            );

            return;
        }

        if (archivo.size > 5 * 1024 * 1024) {

            mostrarMensajeReporte(
                "La fotografía no puede superar los 5 MB.",
                "error"
            );

            return;
        }

        // ======================================
        // FORMULARIO COMPLETO
        // ======================================

      // ======================================
// 7. ENVIAR REPORTE AL BACKEND
// ======================================

const datos = new FormData();

datos.append("id_categoria", categoria);
datos.append("descripcion", descripcion);
datos.append("latitud", latitud);
datos.append("longitud", longitud);
datos.append("direccion", direccionReporte);
datos.append("fotografia", archivo);

enviandoReporte = true;

try {

    mostrarMensajeReporte(
        "Enviando reporte...",
        "exito"
    );

    const respuesta = await fetch("/api/reportes", {
        method: "POST",
        body: datos
    });

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(resultado.mensaje);
    }

    // Mostrar mensaje de confirmación
    mostrarMensajeReporte(
        "Reporte creado correctamente. Número de reporte: " +
        resultado.id_reporte,
        "exito"
    );

    // Limpiar formulario
    formCrearReporte.reset();

    // Limpiar ubicación
    ultimaConsulta++;
    direccionReporte = "";

    document.getElementById("latitudReporte").value = "";
    document.getElementById("longitudReporte").value = "";

    document.getElementById("ubicacionSeleccionada").textContent =
        "Ninguna ubicación seleccionada.";

    // Eliminar marcador del mapa
    if (marcador) {
        mapa.removeLayer(marcador);
        marcador = null;
    }

    // Limpiar fotografía
    if (urlFotoAnterior) {
        URL.revokeObjectURL(urlFotoAnterior);
        urlFotoAnterior = null;
    }

    vistaPrevia.removeAttribute("src");
    nombreFoto.textContent = "";
    contenedorVistaPrevia.style.display = "none";

} catch (error) {

    mostrarMensajeReporte(
        error.message || "No fue posible crear el reporte.",
        "error"
    );

} finally {

    enviandoReporte = false;
}

    });

}


// ======================================
// CALCULAR PRIORIDAD DE REPORTES
// ======================================

function calcularPrioridad(reporte) {

    // Obtener urgencia y votos del reporte
    const urgencia = Number(reporte.urgencia) || 1;
    const votos = Number(reporte.votos) || 0;

    // Calcular el puntaje
    const puntaje = (urgencia * 10) + votos;

    // Determinar prioridad
    if (puntaje >= 40) {
        return "alta";
    }

    if (puntaje >= 20) {
        return "media";
    }

    return "baja";
}

// ======================================
// PANEL CIUDADANO
// ======================================

const ciudadanoReportesRecientes =
    document.getElementById("ciudadanoReportesRecientes");

if (ciudadanoReportesRecientes) {

    // ======================================
    // 1. ELEMENTOS DEL PANEL
    // ======================================

    const recibidos =
        document.getElementById("ciudadanoRecibidos");

    const proceso =
        document.getElementById("ciudadanoProceso");

    const resueltos =
        document.getElementById("ciudadanoResueltos");

    // Conservar el contenido original del estado vacío
    const contenidoVacio =
        ciudadanoReportesRecientes.innerHTML;

    // ======================================
    // 2. CONSULTAR REPORTES DEL CIUDADANO
    // ======================================

    async function cargarPanelCiudadano() {

        recibidos.textContent = "-";
        proceso.textContent = "-";
        resueltos.textContent = "-";

        ciudadanoReportesRecientes.textContent =
            "Cargando reportes...";

        try {

            const respuesta = await fetch("/api/reportes/mios");

            if (!respuesta.ok) {
                throw new Error("Error al obtener los reportes");
            }

            const reportes = await respuesta.json();

            actualizarResumenCiudadano(reportes);
            mostrarReportesRecientes(reportes);

        } catch (error) {

            ciudadanoReportesRecientes.textContent =
                "No fue posible cargar tus reportes. Intentá recargar la página.";

            console.error(error);
        }
    }

    // ======================================
    // 3. ACTUALIZAR ESTADÍSTICAS
    // ======================================

    function actualizarResumenCiudadano(reportes) {

        recibidos.textContent = reportes.filter(
            reporte => reporte.estado.toLowerCase() === "recibido"
        ).length;

        proceso.textContent = reportes.filter(
            reporte => reporte.estado.toLowerCase() === "en proceso"
        ).length;

        resueltos.textContent = reportes.filter(
            reporte => reporte.estado.toLowerCase() === "resuelto"
        ).length;
    }

    // ======================================
    // 4. MOSTRAR REPORTES RECIENTES
    // ======================================

    function mostrarReportesRecientes(reportes) {

        // Si no existen reportes, mostrar el contenido original
        if (reportes.length === 0) {

            ciudadanoReportesRecientes.innerHTML =
                contenidoVacio;

            return;
        }

        // Limpiar el contenido anterior
        ciudadanoReportesRecientes.innerHTML = "";

        // Obtener los tres reportes más recientes
        const recientes = reportes.slice(0, 3);

        recientes.forEach(function (reporte) {

            const tarjeta = document.createElement("article");

            tarjeta.className =
                "seguimiento-tarjeta-voto text-start mb-3";

            // Categoría
            const titulo = document.createElement("h3");
            titulo.textContent = reporte.categoria;

            // Número del reporte
            const numero = document.createElement("p");

            numero.textContent =
                "Reporte #" + reporte.id_reporte;

            // Descripción
            const descripcion = document.createElement("p");

            descripcion.textContent = reporte.descripcion;

            // Estado
            const estado = document.createElement("p");

            estado.textContent = "Estado: " + reporte.estado;

            // Fecha
            const fecha = document.createElement("p");

            fecha.textContent =
                "Fecha: " +
                new Date(reporte.fecha_creacion)
                    .toLocaleDateString("es-CR");

            // Prioridad
            const prioridad = document.createElement("span");

            prioridad.className =
                "prioridad-recipu prioridad-" +
                reporte.prioridad.toLowerCase();

            prioridad.textContent =
                "Prioridad " + reporte.prioridad;

            // Agregar elementos a la tarjeta
            tarjeta.appendChild(titulo);
            tarjeta.appendChild(numero);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(estado);
            tarjeta.appendChild(fecha);
            tarjeta.appendChild(prioridad);

            ciudadanoReportesRecientes.appendChild(tarjeta);
        });

        // Botón para consultar todos los reportes
        const boton = document.createElement("a");

        boton.href = "seguimiento.html";
        boton.className = "btn ciudadano-btn-secundario";
        boton.textContent = "Ver todos mis reportes";

        ciudadanoReportesRecientes.appendChild(boton);
    }

    // ======================================
    // 5. INICIALIZAR PANEL
    // ======================================

    cargarPanelCiudadano();
}

// ======================================
// SEGUIMIENTO DE REPORTES
// ======================================

const listaReportes = document.getElementById("listaReportes");

if (listaReportes) {

    const buscarReporte = document.getElementById("buscarReporte");
    const filtroEstado = document.getElementById("filtroEstado");

    const totalRecibidos = document.getElementById("totalRecibidos");
    const totalProceso = document.getElementById("totalProceso");
    const totalResueltos = document.getElementById("totalResueltos");

    let reportes = [];

    // ======================================
    // 1. OBTENER REPORTES DESDE MYSQL
    // ======================================

    async function cargarMisReportes() {

        buscarReporte.disabled = true;
        filtroEstado.disabled = true;

        listaReportes.textContent = "Cargando reportes...";

        try {

            const respuesta = await fetch("/api/reportes/mios");

            if (!respuesta.ok) {
                throw new Error("No fue posible obtener los reportes.");
            }

            const datos = await respuesta.json();

            reportes = datos.map(function (reporte) {

                return {
                    ...reporte,
                    id: reporte.id_reporte,
                    estado: reporte.estado.toLowerCase(),
                    votos: Number(reporte.votos)
                };

            });

            actualizarEstadisticas();
            mostrarReportes();

            buscarReporte.disabled = false;
            filtroEstado.disabled = false;

        } catch (error) {

            listaReportes.innerHTML = `
                <div class="seguimiento-vacio">
                    <h3>Error al cargar los reportes</h3>
                    <p>Intentá recargar la página.</p>
                </div>
            `;

            console.error(error);
        }
    }

    // ======================================
    // 2. ACTUALIZAR ESTADÍSTICAS
    // ======================================

    function actualizarEstadisticas() {

        totalRecibidos.textContent = reportes.filter(
            reporte => reporte.estado === "recibido"
        ).length;

        totalProceso.textContent = reportes.filter(
            reporte => reporte.estado === "en proceso"
        ).length;

        totalResueltos.textContent = reportes.filter(
            reporte => reporte.estado === "resuelto"
        ).length;
    }

    // ======================================
    // 3. FILTRAR Y MOSTRAR REPORTES
    // ======================================

    function mostrarReportes() {

        const busqueda = buscarReporte.value.trim().toLowerCase();
        const estado = filtroEstado.value;

        const reportesFiltrados = reportes.filter(function (reporte) {

            const coincideBusqueda =
                reporte.categoria.toLowerCase().includes(busqueda) ||
                reporte.descripcion.toLowerCase().includes(busqueda);

            const coincideEstado =
                estado === "todos" ||
                reporte.estado === estado;

            return coincideBusqueda && coincideEstado;
        });

        listaReportes.innerHTML = "";

        // Si el ciudadano no tiene reportes
        if (reportes.length === 0) {

            listaReportes.innerHTML = `
                <div class="seguimiento-vacio">
                    <h3>Todavía no tenés reportes</h3>
                    <p>Creá tu primer reporte para mejorar tu comunidad.</p>
                </div>
            `;

            return;
        }

        // Si no hay coincidencias con los filtros
        if (reportesFiltrados.length === 0) {

            listaReportes.innerHTML = `
                <div class="seguimiento-vacio">
                    <h3>No encontramos reportes</h3>
                    <p>Probá con otra búsqueda o cambiá el filtro.</p>
                </div>
            `;

            return;
        }

        // ======================================
        // 4. CREAR TARJETAS DE REPORTES
        // ======================================

        reportesFiltrados.forEach(function (reporte) {

            const tarjeta = document.createElement("article");
            tarjeta.className = "seguimiento-tarjeta-voto";

            // Categoría
            const titulo = document.createElement("h3");
            titulo.textContent = reporte.categoria;

            // Descripción
            const descripcion = document.createElement("p");
            descripcion.textContent = reporte.descripcion;

            // Número de reporte
            const numeroReporte = document.createElement("p");
            numeroReporte.textContent = "Reporte #" + reporte.id;

            // Estado
            const estadoReporte = document.createElement("p");

            estadoReporte.textContent =
                "Estado: " +
                reporte.estado.charAt(0).toUpperCase() +
                reporte.estado.slice(1);

            // Dirección
            const direccion = document.createElement("p");

            direccion.textContent =
                "Ubicación: " +
                (reporte.direccion || "Sin dirección registrada");

            // Fecha de creación
            const fecha = document.createElement("p");

            fecha.textContent =
                "Fecha: " +
                new Date(reporte.fecha_creacion).toLocaleDateString("es-CR");

            // Prioridad obtenida desde MySQL
            const prioridad = document.createElement("span");

            prioridad.className =
                "prioridad-recipu prioridad-" +
                reporte.prioridad.toLowerCase();

            prioridad.textContent =
                "Prioridad " + reporte.prioridad;

            // Votos reales
            const votos = document.createElement("span");

            votos.textContent = reporte.votos + " votos";

            const zonaVotos = document.createElement("div");
            zonaVotos.className = "seguimiento-zona-votos";

            zonaVotos.appendChild(votos);

            // Agregar elementos a la tarjeta
            tarjeta.appendChild(titulo);
            tarjeta.appendChild(numeroReporte);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(estadoReporte);
            tarjeta.appendChild(direccion);
            tarjeta.appendChild(fecha);
            tarjeta.appendChild(prioridad);
            tarjeta.appendChild(zonaVotos);

            listaReportes.appendChild(tarjeta);
        });
    }

    // ======================================
    // 5. EVENTOS DEL BUSCADOR Y FILTROS
    // ======================================

    buscarReporte.addEventListener("input", mostrarReportes);

    filtroEstado.addEventListener("change", mostrarReportes);

    // Cargar reportes al ingresar a la página
    cargarMisReportes();
}


// ======================================
// PANEL ADMINISTRADOR
// ======================================

const tablaAdmin = document.getElementById("adminTablaReportes");

if (tablaAdmin) {

    // ======================================
    // 1. ELEMENTOS DEL PANEL
    // ======================================

    const buscarAdmin =
        document.getElementById("adminBuscarReporte");

    const filtroAdmin =
        document.getElementById("adminFiltroEstado");

    const totalReportes =
        document.getElementById("adminTotalReportes");

    const totalRecibidos =
        document.getElementById("adminRecibidos");

    const totalProceso =
        document.getElementById("adminProceso");

    const totalResueltos =
        document.getElementById("adminResueltos");


    // ======================================
    // REPORTES DE DEMOSTRACIÓN
    // ======================================

    const reportesAdmin = [
        {
            id: 1,
            categoria: "Alumbrado público",
            descripcion: "Una lámpara de la calle no funciona durante la noche.",
            fecha: "2026-11-01",
            estado: "recibido",
            votos: 12,
            urgencia: 2
        },
        {
            id: 2,
            categoria: "Fuga de agua",
            descripcion: "Hay una fuga de agua importante en la vía pública.",
            fecha: "2026-11-02",
            estado: "en proceso",
            votos: 25,
            urgencia: 3
        },
        {
            id: 3,
            categoria: "Acumulación de basura",
            descripcion: "Hay basura acumulada cerca de una parada de autobús.",
            fecha: "2026-11-03",
            estado: "resuelto",
            votos: 4,
            urgencia: 1
        }
    ];

    // Recuperar los votos guardados durante las pruebas
    reportesAdmin.forEach(function (reporte) {

        const votosGuardados = localStorage.getItem(
            "recipu_total_votos_" + reporte.id
        );

        if (votosGuardados !== null) {

            const total = Number(votosGuardados);

            if (Number.isFinite(total) && total >= 0) {
                reporte.votos = total;
            }
        }
    });


    // ======================================
    // RECUPERAR ESTADOS GUARDADOS
    // ======================================

    reportesAdmin.forEach(function(reporte) {

        // Buscar si el administrador modificó el estado
        const estadoGuardado = localStorage.getItem(
            "recipu_estado_" + reporte.id
        );

        // Verificar que sea un estado permitido
        const estadosPermitidos = [
            "recibido",
            "en proceso",
            "resuelto"
        ];

        if (estadosPermitidos.includes(estadoGuardado)) {
            reporte.estado = estadoGuardado;
        }

    });



    // ======================================
    // 2. ACTUALIZAR ESTADÍSTICAS
    // ======================================

    function actualizarEstadisticasAdmin() {

        totalReportes.textContent = reportesAdmin.length;

        totalRecibidos.textContent = reportesAdmin.filter(
            reporte => reporte.estado === "recibido"
        ).length;

        totalProceso.textContent = reportesAdmin.filter(
            reporte => reporte.estado === "en proceso"
        ).length;

        totalResueltos.textContent = reportesAdmin.filter(
            reporte => reporte.estado === "resuelto"
        ).length;

    }


    // ======================================
    // FILTRAR Y MOSTRAR REPORTES
    // ======================================

    function filtrarReportesAdmin() {

        const busqueda = buscarAdmin.value.trim().toLowerCase();
        const estado = filtroAdmin.value;

        // Filtrar por búsqueda y estado
        const reportesFiltrados = reportesAdmin.filter(function (reporte) {

            const coincideBusqueda =
                reporte.categoria.toLowerCase().includes(busqueda) ||
                reporte.descripcion.toLowerCase().includes(busqueda);

            const coincideEstado =
                estado === "todos" ||
                reporte.estado === estado;

            return coincideBusqueda && coincideEstado;
        });

        // Ordenar por puntaje de prioridad, de mayor a menor
        reportesFiltrados.sort(function (a, b) {

            const puntajeA = (a.urgencia * 10) + a.votos;
            const puntajeB = (b.urgencia * 10) + b.votos;

            return puntajeB - puntajeA;
        });

        // Limpiar la tabla
        tablaAdmin.innerHTML = "";

        // Mostrar mensaje cuando no hay resultados
        if (reportesFiltrados.length === 0) {

            const filaVacia = document.createElement("tr");
            const celdaVacia = document.createElement("td");

            celdaVacia.colSpan = 7;
            celdaVacia.className = "admin-tabla-vacia";
            celdaVacia.textContent = "No encontramos reportes.";

            filaVacia.appendChild(celdaVacia);
            tablaAdmin.appendChild(filaVacia);

            return;
        }

        // Crear una fila por cada reporte
        reportesFiltrados.forEach(function (reporte) {

            const fila = document.createElement("tr");

            function agregarCelda(texto) {
                const celda = document.createElement("td");
                celda.textContent = texto;
                fila.appendChild(celda);
                return celda;
            }

           
            agregarCelda(reporte.id);
            agregarCelda(reporte.categoria);
            agregarCelda(reporte.fecha);

            // ======================================
            // SELECTOR PARA CAMBIAR EL ESTADO
            // ======================================

            const celdaEstado = document.createElement("td");

            const selectorEstado = document.createElement("select");

            selectorEstado.className =
                "form-select form-select-sm admin-selector-estado";

            // Opciones disponibles
            const estados = [
                { valor: "recibido", texto: "Recibido" },
                { valor: "en proceso", texto: "En proceso" },
                { valor: "resuelto", texto: "Resuelto" }
            ];

            estados.forEach(function(estado) {

                const opcion = document.createElement("option");

                opcion.value = estado.valor;
                opcion.textContent = estado.texto;

                selectorEstado.appendChild(opcion);
            });

            // Mostrar el estado actual
            selectorEstado.value = reporte.estado;

            // Detectar cuando el administrador cambia el estado
            selectorEstado.addEventListener("change", function() {

                const nuevoEstado = selectorEstado.value;

                // Actualizar el reporte
                reporte.estado = nuevoEstado;

                // Guardar el estado en el navegador
                localStorage.setItem(
                    "recipu_estado_" + reporte.id,
                    nuevoEstado
                );

                // Actualizar las estadísticas
                actualizarEstadisticasAdmin();

                // Actualizar la tabla y respetar los filtros
                filtrarReportesAdmin();
            });

            celdaEstado.appendChild(selectorEstado);
            fila.appendChild(celdaEstado);

            // Continuar con las demás columnas
            agregarCelda(reporte.votos);


            // Calcular y mostrar prioridad
            const nivel = calcularPrioridad(reporte);

            const celdaPrioridad = document.createElement("td");
            const etiqueta = document.createElement("span");

            etiqueta.className =
                "prioridad-recipu prioridad-" + nivel;

            etiqueta.textContent =
                nivel.charAt(0).toUpperCase() + nivel.slice(1);

            celdaPrioridad.appendChild(etiqueta);
            fila.appendChild(celdaPrioridad);

            // Acción provisional para consultar el reporte
            const celdaAcciones = document.createElement("td");
            const botonVer = document.createElement("button");

            botonVer.type = "button";
            botonVer.className = "btn btn-sm btn-outline-primary";
            botonVer.textContent = "Ver detalle";

            botonVer.addEventListener("click", function () {
                alert(
                    "Reporte #" + reporte.id + "\n" +
                    "Categoría: " + reporte.categoria + "\n" +
                    "Descripción: " + reporte.descripcion + "\n" +
                    "Estado: " + reporte.estado + "\n" +
                    "Votos: " + reporte.votos + "\n" +
                    "Prioridad: " + nivel
                );
            });

            celdaAcciones.appendChild(botonVer);
            fila.appendChild(celdaAcciones);

            tablaAdmin.appendChild(fila);
        });
    }


    // ======================================
    // 4. EVENTOS DE BÚSQUEDA
    // ======================================

    buscarAdmin.addEventListener("input", filtrarReportesAdmin);

    filtroAdmin.addEventListener("change", filtrarReportesAdmin);

    // Mostrar los reportes cuando se carga el administrador
    filtrarReportesAdmin();

    // ======================================
    // 5. INICIALIZAR ESTADÍSTICAS
    // ======================================

    actualizarEstadisticasAdmin();


    // ======================================
    // 6. MAPA DEL ADMINISTRADOR
    // ======================================

    const contenedorMapaAdmin =
        document.getElementById("mapaAdministrador");

    if (contenedorMapaAdmin && typeof L !== "undefined") {

        // Crear el mapa centrado en Costa Rica
        const mapaAdmin = L.map("mapaAdministrador").setView(
            [9.93, -84.09],
            9
        );

        // Cargar las imágenes de OpenStreetMap
        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19,
                referrerPolicy: "strict-origin-when-cross-origin"
            }
        ).addTo(mapaAdmin);

        // ======================================
        // MOSTRAR UBICACIONES DE REPORTES
        // ======================================

        function mostrarMarcadoresAdmin(reportes) {

            reportes.forEach(function (reporte) {

                const latitud = Number(reporte.latitud);
                const longitud = Number(reporte.longitud);

                // Verificar que las coordenadas sean válidas
                if (
                    !Number.isFinite(latitud) ||
                    !Number.isFinite(longitud) ||
                    Math.abs(latitud) > 90 ||
                    Math.abs(longitud) > 180
                ) {
                    return;
                }

                // Crear un marcador por cada reporte
                const marcador = L.marker([
                    latitud,
                    longitud
                ]).addTo(mapaAdmin);

                // Mostrar información al seleccionar el marcador
                const ventana = document.createElement("div");

                const titulo = document.createElement("strong");
                titulo.textContent = reporte.categoria;

                const descripcion = document.createElement("p");
                descripcion.textContent = reporte.descripcion;

                const estado = document.createElement("small");
                estado.textContent = "Estado: " + reporte.estado;

                ventana.appendChild(titulo);
                ventana.appendChild(descripcion);
                ventana.appendChild(estado);

                marcador.bindPopup(ventana);

            });

        }

        // Cuando existan reportes, aparecerán en el mapa.
        mostrarMarcadoresAdmin(reportesAdmin);

    }


}

//==========================================================================================
// ======================================
// PANTALLA DE COMUNIDAD - RECIPU
// ======================================

const listaComunidad = document.getElementById("listaComunidad");

if (listaComunidad) {

    const buscarComunidad =
        document.getElementById("buscarComunidad");

    const filtroComunidad =
        document.getElementById("filtroComunidad");

    const totalComunidad =
        document.getElementById("totalComunidad");

    let reportesComunidad = [];

    // ======================================
    // 1. CONSULTAR REPORTES
    // ======================================

    async function cargarReportesComunidad() {

        buscarComunidad.disabled = true;
        filtroComunidad.disabled = true;

        totalComunidad.textContent = "Cargando reportes...";

        try {

            const respuesta = await fetch("/api/reportes");

            if (!respuesta.ok) {
                throw new Error("Error al consultar los reportes");
            }

            reportesComunidad = await respuesta.json();

            mostrarComunidad();

            buscarComunidad.disabled = false;
            filtroComunidad.disabled = false;

        } catch (error) {

            totalComunidad.textContent =
                "No fue posible cargar los reportes.";

            console.error(error);
        }
    }

    // ======================================
    // 2. BUSCAR Y FILTRAR REPORTES
    // ======================================

    function mostrarComunidad() {

        const busqueda =
            buscarComunidad.value.trim().toLowerCase();

        const estado = filtroComunidad.value;

        const reportesFiltrados = reportesComunidad.filter(
            function (reporte) {

                const coincideBusqueda =
                    reporte.categoria.toLowerCase().includes(busqueda) ||
                    reporte.descripcion.toLowerCase().includes(busqueda) ||
                    (reporte.direccion || "").toLowerCase().includes(busqueda);

                const coincideEstado =
                    estado === "todos" ||
                    reporte.estado.toLowerCase() === estado;

                return coincideBusqueda && coincideEstado;
            }
        );

        totalComunidad.textContent =
            reportesFiltrados.length + " reportes encontrados";

        listaComunidad.innerHTML = "";

        // ======================================
        // 3. ESTADO VACIO
        // ======================================

        if (reportesFiltrados.length === 0) {

            listaComunidad.innerHTML = `
                <div class="col-12">
                    <div class="seguimiento-vacio">

                        <i class="bi bi-clipboard2"></i>

                        <h3>No encontramos reportes</h3>

                        <p>
                            Probá con otra búsqueda o cambiá el filtro.
                        </p>

                    </div>
                </div>
            `;

            return;
        }

        // ======================================
        // 4. GENERAR TARJETAS
        // ======================================

        reportesFiltrados.forEach(function (reporte) {

            const columna = document.createElement("div");

            columna.className = "col-md-6 col-lg-4";

            const tarjeta = document.createElement("article");

            tarjeta.className =
                "seguimiento-tarjeta-voto h-100 d-flex flex-column";

            // Categoria
            const titulo = document.createElement("h3");

            titulo.textContent = reporte.categoria;

            // Numero del reporte
            const numero = document.createElement("p");

            numero.textContent =
                "Reporte #" + reporte.id_reporte;

            // Descripcion
            const descripcion = document.createElement("p");

            descripcion.textContent =
                reporte.descripcion.length > 150
                    ? reporte.descripcion.slice(0, 150) + "..."
                    : reporte.descripcion;

            // Ubicacion
            const ubicacion = document.createElement("p");

            ubicacion.textContent =
                "Ubicación: " +
                (reporte.direccion || "Sin dirección registrada");

            // Fecha
            const fecha = document.createElement("p");

            fecha.textContent =
                "Fecha: " +
                new Date(reporte.fecha_creacion)
                    .toLocaleDateString("es-CR");

            // Estado
            const estadoReporte = document.createElement("p");

            estadoReporte.textContent =
                "Estado: " + reporte.estado;

            // Prioridad
            const prioridad = document.createElement("span");

            prioridad.className =
                "prioridad-recipu align-self-start prioridad-" +
                reporte.prioridad.toLowerCase();

            prioridad.textContent =
                "Prioridad " + reporte.prioridad;

            // ======================================
            // 5. ZONA DE VOTACIONES
            // ======================================

            const zonaVotos = document.createElement("div");

            zonaVotos.className =
                "seguimiento-zona-votos mt-3";

            const botonVotar = document.createElement("button");

            botonVotar.type = "button";

            botonVotar.className =
                "btn ciudadano-btn-secundario";

            botonVotar.innerHTML =
                '<i class="bi bi-hand-thumbs-up"></i> Apoyar';

            botonVotar.dataset.idReporte = reporte.id_reporte;

            // Pendiente de conectar con el backend
            botonVotar.disabled = true;

            const cantidadVotos = document.createElement("span");

            cantidadVotos.textContent =
                Number(reporte.votos) + " votos";

            zonaVotos.appendChild(botonVotar);
            zonaVotos.appendChild(cantidadVotos);

            // ======================================
            // 6. BOTON VER DETALLE
            // ======================================

            const botonDetalle = document.createElement("a");

            botonDetalle.href =
                "detalle-reporte.html?id=" + reporte.id_reporte;

            botonDetalle.className =
                "btn ciudadano-btn-principal mt-auto";

            botonDetalle.textContent = "Ver detalle";

            // ======================================
            // 7. CONSTRUIR TARJETA
            // ======================================

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(numero);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(ubicacion);
            tarjeta.appendChild(fecha);
            tarjeta.appendChild(estadoReporte);
            tarjeta.appendChild(prioridad);
            tarjeta.appendChild(zonaVotos);
            tarjeta.appendChild(botonDetalle);

            columna.appendChild(tarjeta);

            listaComunidad.appendChild(columna);
        });
    }

    // ======================================
    // 8. EVENTOS
    // ======================================

    buscarComunidad.addEventListener(
        "input", mostrarComunidad
    );

    filtroComunidad.addEventListener(
        "change", mostrarComunidad
    );

    // ======================================
    // 9. INICIALIZAR COMUNIDAD
    // ======================================

    cargarReportesComunidad();
}


// ======================================
// DETALLE DEL REPORTE - RECIPU
// ======================================

const contenidoDetalle =
    document.getElementById("contenidoDetalle");

if (contenidoDetalle) {

    // ======================================
    // 1. IDENTIFICAR EL REPORTE
    // ======================================

    const parametros = new URLSearchParams(
        window.location.search
    );

    const idReporte = Number(parametros.get("id"));

    const detalleNoEncontrado =
        document.getElementById("detalleNoEncontrado");

    let mapaDetalle = null;


    // ======================================
    // 2. NAVEGACIÓN
    // ======================================

    const volverDetalle =
        document.getElementById("volverDetalle");

    if (parametros.get("origen") === "seguimiento") {

        volverDetalle.href = "seguimiento.html";

        volverDetalle.innerHTML =
            '<i class="bi bi-arrow-left"></i> Volver a mis reportes';

        const enlaceError =
            detalleNoEncontrado.querySelector("a");

        enlaceError.href = "seguimiento.html";
        enlaceError.textContent = "Volver a mis reportes";

    }


    // ======================================
    // 3. MOSTRAR INFORMACIÓN DEL REPORTE
    // ======================================

    function mostrarDetalleReporte(reporte) {

        detalleNoEncontrado.hidden = true;
        contenidoDetalle.hidden = false;

        document.getElementById("detalleCodigo").textContent =
            "Reporte #" + reporte.id_reporte;

        document.getElementById("detalleCategoria").textContent =
            reporte.categoria;

        document.getElementById("detalleFecha").textContent =
            "Fecha de registro: " +
            new Date(reporte.fecha_creacion).toLocaleDateString("es-CR");

        document.getElementById("detalleDescripcion").textContent =
            reporte.descripcion;

        document.getElementById("detalleDireccion").textContent =
            reporte.direccion || "Sin dirección registrada";


        // Mostrar estado

        const estado =
            document.getElementById("detalleEstado");

        const estadoActual =
            reporte.estado.toLowerCase();

        estado.textContent = reporte.estado;

        estado.className = "comunidad-estado";

        if (estadoActual === "recibido") {

            estado.classList.add("comunidad-estado-recibido");

        } else if (estadoActual === "en proceso") {

            estado.classList.add("comunidad-estado-proceso");

        } else if (estadoActual === "resuelto") {

            estado.classList.add("comunidad-estado-resuelto");

        }


        // Mostrar prioridad

        const prioridad =
            document.getElementById("detallePrioridad");

        const nivel = reporte.prioridad.toLowerCase();

        prioridad.textContent =
            "Prioridad " + reporte.prioridad;

        prioridad.className =
            "prioridad-recipu prioridad-" + nivel;


        // Mostrar contador de votos

        const zonaVotos =
            document.getElementById("detalleZonaVotos");

        zonaVotos.textContent =
            Number(reporte.votos) + " votos";


        // Mostrar fotografía

        mostrarFotografia(reporte);


        // Mostrar mapa

        mostrarMapaDetalle(
            reporte.latitud,
            reporte.longitud,
            reporte.direccion
        );

    }


    // ======================================
    // 4. MOSTRAR FOTOGRAFÍA
    // ======================================

    function mostrarFotografia(reporte) {

        const fotografia =
            document.getElementById("detalleFotografia");

        const sinFotografia =
            document.getElementById("detalleSinFotografia");

        const mensajeFotografia =
            document.getElementById("mensajeFotografia");

        fotografia.hidden = true;
        sinFotografia.hidden = false;

        if (Number(reporte.tiene_fotografia) !== 1) {

            mensajeFotografia.textContent =
                "No hay una fotografía disponible.";

            return;

        }

        mensajeFotografia.textContent =
            "Cargando fotografía...";


        // Cuando la fotografía carga correctamente

        fotografia.onload = function () {

            fotografia.hidden = false;
            sinFotografia.hidden = true;

        };


        // Cuando no se puede recuperar la fotografía

        fotografia.onerror = function () {

            fotografia.hidden = true;
            sinFotografia.hidden = false;

            mensajeFotografia.textContent =
                "No fue posible recuperar la fotografía.";

        };


        // Consultar fotografía mediante la API

        fotografia.src =
            "/api/reportes/" +
            reporte.id_reporte +
            "/fotografia";

    }


    // ======================================
    // 5. MAPA DEL REPORTE
    // ======================================

    function mostrarMapaDetalle(latitud, longitud, direccion) {

        const contenedor =
            document.getElementById("mapaDetalle");

        if (typeof L === "undefined") {

            contenedor.textContent =
                "No fue posible cargar el mapa.";

            return;

        }

        if (
            latitud == null ||
            longitud == null ||
            latitud === "" ||
            longitud === "" ||
            !Number.isFinite(Number(latitud)) ||
            !Number.isFinite(Number(longitud)) ||
            Math.abs(Number(latitud)) > 90 ||
            Math.abs(Number(longitud)) > 180
        ) {

            contenedor.textContent =
                "La ubicación no está disponible.";

            return;

        }


        // Eliminar mapa anterior

        if (mapaDetalle) {

            mapaDetalle.remove();

        }

        contenedor.textContent = "";


        // Crear mapa

        mapaDetalle = L.map("mapaDetalle").setView(
            [Number(latitud), Number(longitud)],
            16
        );

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19,
                referrerPolicy: "strict-origin-when-cross-origin"
            }
        ).addTo(mapaDetalle);


        // Crear marcador

        const marcador = L.marker([
            Number(latitud),
            Number(longitud)
        ]).addTo(mapaDetalle);


        // Mostrar dirección

        const textoMapa = document.createElement("span");

        textoMapa.textContent =
            direccion || "Ubicación del reporte";

        marcador.bindPopup(textoMapa);

        requestAnimationFrame(function () {

            mapaDetalle.invalidateSize();

        });

    }


    // ======================================
    // 6. COMENTARIOS
    // ======================================

    const formComentario =
        document.getElementById("formComentario");

    const textoComentario =
        document.getElementById("textoComentario");

    const contadorComentario =
        document.getElementById("contadorComentario");

    const mensajeComentario =
        document.getElementById("mensajeComentario");


    // Contador de caracteres

    textoComentario.addEventListener("input", function () {

        contadorComentario.textContent =
            textoComentario.value.length + " / 500 caracteres";

    });


    // Validar comentario

    formComentario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const comentario = textoComentario.value.trim();

        if (comentario.length < 3 || comentario.length > 500) {

            mensajeComentario.className =
                "registro-mensaje error";

            mensajeComentario.textContent =
                "El comentario debe tener entre 3 y 500 caracteres.";

            return;

        }

        mensajeComentario.className =
            "registro-mensaje";

        mensajeComentario.textContent =
            "La publicación de comentarios todavía no está habilitada.";

    });


    // ======================================
    // 7. MOSTRAR MENSAJES DEL REPORTE
    // ======================================

    function mostrarErrorDetalle(titulo, mensaje) {

        contenidoDetalle.hidden = true;

        detalleNoEncontrado.hidden = false;

        detalleNoEncontrado.querySelector("h2").textContent =
            titulo;

        detalleNoEncontrado.querySelector("p").textContent =
            mensaje;

    }


    // ======================================
    // 8. CONSULTAR REPORTE EN EL BACKEND
    // ======================================

    async function cargarDetalleReporte() {

        if (!Number.isSafeInteger(idReporte) || idReporte <= 0) {

            mostrarErrorDetalle(
                "Reporte no encontrado",
                "El identificador del reporte no es válido."
            );

            return;

        }

        mostrarErrorDetalle(
            "Cargando reporte...",
            "Consultando la información del reporte."
        );

        try {

            const respuesta = await fetch(
                "/api/reportes/" + idReporte
            );

            if (respuesta.status === 404) {

                mostrarErrorDetalle(
                    "Reporte no encontrado",
                    "El reporte solicitado no está disponible."
                );

                return;

            }

            if (!respuesta.ok) {

                throw new Error(
                    "No fue posible obtener el reporte."
                );

            }

            const reporte = await respuesta.json();

            mostrarDetalleReporte(reporte);

        } catch (error) {

            console.error(error);

            mostrarErrorDetalle(
                "Error al cargar el reporte",
                "Intentá recargar la página."
            );

        }

    }


    // ======================================
    // 9. INICIAR PANTALLA
    // ======================================

    cargarDetalleReporte();

}
