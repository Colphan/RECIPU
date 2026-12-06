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
        document.getElementById("ubicacionSeleccionada").textContent =
            "Ubicación seleccionada: " +
            latitud.toFixed(6) + ", " +
            longitud.toFixed(6);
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

    formCrearReporte.addEventListener("submit", function (evento) {

        // Evitar que la página se recargue
        evento.preventDefault();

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

        mostrarMensajeReporte(
            "El formulario está completo y los datos son válidos. " +
            "El envío real del reporte se habilitará cuando conectemos " +
            "Node.js y la base de datos.",
            "exito"
        );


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
// SEGUIMIENTO DE REPORTES
// ======================================

// Buscar los elementos del seguimiento
const listaReportes = document.getElementById("listaReportes");

if (listaReportes) {

    const buscarReporte = document.getElementById("buscarReporte");
    const filtroEstado = document.getElementById("filtroEstado");



    // ======================================
    // REPORTES DE PRUEBA
    // ======================================

    const reportes = [
        {
            id: 1,
            categoria: "Alumbrado público",
            descripcion: "Una lámpara de la calle no funciona durante la noche.",
            estado: "recibido",
            votos: 12,
            urgencia: 2
        },
        {
            id: 2,
            categoria: "Fuga de agua",
            descripcion: "Hay una fuga de agua importante en la vía pública.",
            estado: "en proceso",
            votos: 25,
            urgencia: 3
        },
        {
            id: 3,
            categoria: "Acumulación de basura",
            descripcion: "Hay basura acumulada cerca de una parada de autobús.",
            estado: "resuelto",
            votos: 4,
            urgencia: 1
        }
    ];

    // ======================================
    // RECUPERAR VOTOS GUARDADOS
    // ======================================

    reportes.forEach(function (reporte) {

        const votosGuardados = localStorage.getItem(
            "recipu_total_votos_" + reporte.id
        );

        // Si existen votos guardados, recuperarlos
        if (votosGuardados !== null) {

            const total = Number(votosGuardados);

            if (Number.isFinite(total) && total >= 0) {
                reporte.votos = total;
            }
        }

    });




    // ======================================
    // MOSTRAR REPORTES Y VOTACIONES
    // ======================================

    function mostrarReportes() {

        const busqueda = buscarReporte.value.trim().toLowerCase();
        const estado = filtroEstado.value;

        // Filtrar por categoría, descripción y estado
        const reportesFiltrados = reportes.filter(function (reporte) {

            const coincideBusqueda =
                reporte.categoria.toLowerCase().includes(busqueda) ||
                reporte.descripcion.toLowerCase().includes(busqueda);

            const coincideEstado =
                estado === "todos" ||
                reporte.estado === estado;

            return coincideBusqueda && coincideEstado;
        });

        // Limpiar la lista antes de mostrar resultados
        listaReportes.innerHTML = "";

        // Mostrar mensaje si no hay coincidencias
        if (reportesFiltrados.length === 0) {

            listaReportes.innerHTML = `
                <div class="seguimiento-vacio">
                    <h3>No encontramos reportes</h3>
                    <p>Probá con otra búsqueda o cambiá el filtro.</p>
                </div>
            `;

            return;
        }

        // Crear una tarjeta por cada reporte
        reportesFiltrados.forEach(function (reporte) {

            const tarjeta = document.createElement("article");
            tarjeta.className = "seguimiento-tarjeta-voto";

            const titulo = document.createElement("h3");
            titulo.textContent = reporte.categoria;

            const descripcion = document.createElement("p");
            descripcion.textContent = reporte.descripcion;

            const estadoReporte = document.createElement("p");
            estadoReporte.textContent = "Estado: " + reporte.estado;


            // ======================================
            // MOSTRAR PRIORIDAD
            // ======================================

            const prioridad = document.createElement("span");

            function actualizarPrioridad() {

                const nivel = calcularPrioridad(reporte);

                prioridad.className = "prioridad-recipu prioridad-" + nivel;

                prioridad.textContent =
                    "Prioridad " + nivel.charAt(0).toUpperCase() + nivel.slice(1);
            }

            actualizarPrioridad();


            const votos = document.createElement("span");
            votos.textContent = reporte.votos + " votos";

            const botonVotar = document.createElement("button");
            botonVotar.type = "button";
            botonVotar.className = "btn-votar-recipu";

            const yaVoto = localStorage.getItem(
                "recipu_voto_" + reporte.id
            ) === "true";

            botonVotar.textContent = yaVoto
                ? "Apoyado"
                : "Apoyar reporte";

            botonVotar.disabled = yaVoto;

            // Registrar un voto de demostración
            botonVotar.addEventListener("click", function () {

                if (localStorage.getItem(
                    "recipu_voto_" + reporte.id
                ) === "true") {
                    return;
                }

                reporte.votos++;
                actualizarPrioridad();

                // Guardar el contador actualizado
                localStorage.setItem(
                    "recipu_total_votos_" + reporte.id,
                    reporte.votos
                );

                localStorage.setItem(
                    "recipu_voto_" + reporte.id,
                    "true"
                );

                votos.textContent = reporte.votos + " votos";
                botonVotar.textContent = "Apoyado";
                botonVotar.disabled = true;
            });

            const zonaVotos = document.createElement("div");
            zonaVotos.className = "seguimiento-zona-votos";

            zonaVotos.appendChild(votos);
            zonaVotos.appendChild(botonVotar);

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(descripcion);
            tarjeta.appendChild(estadoReporte);
            tarjeta.appendChild(prioridad);
            tarjeta.appendChild(zonaVotos);

            listaReportes.appendChild(tarjeta);
        });
    }

    // Mostrar reportes al cargar la página
    mostrarReportes();


    // ======================================
    // EVENTOS DEL BUSCADOR Y FILTROS
    // ======================================

    buscarReporte.addEventListener("input", mostrarReportes);

    filtroEstado.addEventListener("change", mostrarReportes);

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
