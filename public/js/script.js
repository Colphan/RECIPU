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



// FORMULARIO DE INICIO DE SESIÓN

// Buscar el formulario por su ID
const formLogin=document.getElementById('formLogin');
async function enviarAuth(ruta,datos){
    const r=await fetch('/api/auth/'+ruta,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});
    const d=await r.json();if(!r.ok){const error=new Error(d.mensaje);error.codigo=d.codigo;throw error;}return d;
}
function conectarFormulario(form, mensaje, accion){
    form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('[type=submit]');if(btn.disabled)return;btn.disabled=true;mensaje.textContent='Procesando...';mensaje.className='registro-mensaje';try{await accion();}catch(err){mensaje.textContent=err.message;mensaje.className='registro-mensaje error';}finally{btn.disabled=false;}});
}
function abrirVerificacionPendiente(correo, enviado, nuevaCuenta){
    sessionStorage.setItem('recipu.verificacion', JSON.stringify({correo, enviado, nuevaCuenta, hasta: enviado ? Date.now()+60000 : 0}));
    location.href='cuenta.html?modo=pendiente';
}
if(formLogin) conectarFormulario(formLogin,document.getElementById('mensajeLogin'),async()=>{
    const correo=document.getElementById('correo').value.trim();
    try {
        const d=await enviarAuth('login',{correo,contrasena:document.getElementById('contrasena').value,recordar:document.getElementById('recordarSesion').checked});
        sessionStorage.removeItem('recipu.verificacion');
        location.href=d.rol==='administrador'?'administrador.html':'ciudadano.html';
    } catch(error){
        if(error.codigo==='CORREO_NO_VERIFICADO') abrirVerificacionPendiente(correo,false,false);
        else throw error;
    }
});
const formRegistro=document.getElementById('formRegistro');
if(formRegistro) conectarFormulario(formRegistro,document.getElementById('mensajeRegistro'),async()=>{
    const contrasena=document.getElementById('contrasenaRegistro').value;
    const correo=document.getElementById('correoRegistro').value.trim();
    if(contrasena!==document.getElementById('confirmarContrasena').value)throw new Error('Las contraseñas no coinciden.');
    const d=await enviarAuth('registro',{nombre:document.getElementById('nombreRegistro').value.trim(),correo,contrasena});
    formRegistro.reset();
    abrirVerificacionPendiente(correo,d.correoEnviado===true,true);
});
for(const enlace of document.querySelectorAll('a[href="login.html"].btn-login')){
    if(!enlace.textContent.includes('Salir'))continue;
    enlace.addEventListener('click',async e=>{e.preventDefault();try{await enviarAuth('logout',{});location.href='login.html';}catch(err){alert(err.message);}});
}
if(document.body.classList.contains('pagina-ciudadano')) fetch('/api/auth/sesion').then(r=>r.ok?r.json():null).then(u=>{const h=document.querySelector('.ciudadano-bienvenida h1');if(u&&h)h.textContent='Bienvenido a RECIPU, '+u.nombre;}).catch(console.error);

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


    let reportesAdmin = [];
    let actualizando = false;
    let mapaAdmin = null;
    let capaAdmin = null;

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
                reporte.descripcion.toLowerCase().includes(busqueda) ||
                String(reporte.id_reporte).includes(busqueda) ||
                (reporte.direccion || "").toLowerCase().includes(busqueda);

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

        mostrarMarcadoresAdmin(reportesFiltrados);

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


            agregarCelda(reporte.id_reporte);
            agregarCelda(reporte.categoria);
            agregarCelda(new Date(reporte.fecha_creacion).toLocaleDateString("es-CR"));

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

            estados.forEach(function (estado) {

                const opcion = document.createElement("option");

                opcion.value = estado.valor;
                opcion.textContent = estado.texto;

                selectorEstado.appendChild(opcion);
            });

            // Mostrar el estado actual
            selectorEstado.value = reporte.estado;

            // Detectar cuando el administrador cambia el estado
            selectorEstado.disabled = actualizando;
            selectorEstado.addEventListener("change", async function () {
                const nuevoEstado = estados.find(e => e.valor === selectorEstado.value).texto;
                actualizando = true;
                tablaAdmin.querySelectorAll("select").forEach(s => s.disabled = true);
                try {
                    const respuesta = await fetch("/api/reportes/" + reporte.id_reporte + "/estado", {
                        method: "PATCH", headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({estado: nuevoEstado})
                    });
                    const datos = await respuesta.json();
                    if (!respuesta.ok) throw new Error(datos.mensaje);
                    reporte.estado = datos.estado.toLowerCase();
                    actualizarEstadisticasAdmin();
                } catch (error) { alert(error.message); }
                finally { actualizando = false; filtrarReportesAdmin(); }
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
                location.href = "detalle-reporte.html?id=" + reporte.id_reporte + "&origen=admin";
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

    const contenedorMapaAdmin = document.getElementById("mapaAdministrador");
    if (contenedorMapaAdmin && typeof L !== "undefined") {
        mapaAdmin = L.map(contenedorMapaAdmin).setView([9.93, -84.09], 9);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19
        }).addTo(mapaAdmin);
        capaAdmin = L.layerGroup().addTo(mapaAdmin);
    }
    function mostrarMarcadoresAdmin(reportes) {
        if (!capaAdmin) return;
        capaAdmin.clearLayers();
        const puntos = [];
        for (const reporte of reportes) {
            if (reporte.latitud == null || reporte.longitud == null) continue;
            const lat = Number(reporte.latitud), lng = Number(reporte.longitud);
            if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) continue;
            const ventana = document.createElement("div");
            const titulo = document.createElement("strong"); titulo.textContent = reporte.categoria;
            const texto = document.createElement("p"); texto.textContent = reporte.descripcion;
            const estado = document.createElement("p"); estado.textContent = "Estado: " + reporte.estado;
            const enlace = document.createElement("a"); enlace.textContent = "Ver detalle"; enlace.href = "detalle-reporte.html?id=" + reporte.id_reporte + "&origen=admin";
            ventana.append(titulo, texto, estado, enlace);
            L.marker([lat,lng]).bindPopup(ventana).addTo(capaAdmin);
            puntos.push([lat,lng]);
        }
        if (puntos.length) mapaAdmin.fitBounds(puntos, {padding:[25,25],maxZoom:15});
    }
    async function cargarAdmin() {
        buscarAdmin.disabled = filtroAdmin.disabled = true;
        try {
            const respuesta = await fetch("/api/reportes/admin");
            if (!respuesta.ok) throw new Error((await respuesta.json()).mensaje || "No fue posible cargar los reportes");
            reportesAdmin = (await respuesta.json()).map(r => ({...r, estado:r.estado.toLowerCase(), votos:Number(r.votos), urgencia:Number(r.urgencia)}));
            actualizarEstadisticasAdmin();
            filtrarReportesAdmin();
            buscarAdmin.disabled = filtroAdmin.disabled = false;
        } catch (error) {
            tablaAdmin.replaceChildren();
            const fila = tablaAdmin.insertRow(); const celda = fila.insertCell(); celda.colSpan = 7; celda.textContent = error.message;
            [totalReportes,totalRecibidos,totalProceso,totalResueltos].forEach(e=>e.textContent="—");
        }
    }
    cargarAdmin();
}

// ======================================
// SISTEMA DE VOTACIONES - RECIPU
// ======================================

// Consultar los votos del ciudadano

async function consultarMisVotos() {

    const respuesta = await fetch("/api/reportes/votos/mios");

    if (!respuesta.ok) {

        throw new Error("No fue posible consultar los votos.");

    }

    const votos = await respuesta.json();

    return new Set(votos.map(Number));

}


// Registrar o retirar un voto

async function cambiarVoto(idReporte, apoyado) {

    const respuesta = await fetch(
        "/api/reportes/" + idReporte + "/voto",
        {
            method: apoyado ? "DELETE" : "POST"
        }
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {

        throw new Error(
            datos.mensaje || "No fue posible procesar el voto."
        );

    }

    return datos;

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
    let misVotos = new Set();
    let misReportes = new Set();
    let votacionesHabilitadas = false;
    const votosPendientes = new Set();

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

            // Consultar votos y reportes propios

            try {

                const [votos, respuestaMisReportes] = await Promise.all([
                    consultarMisVotos(),
                    fetch("/api/reportes/mios")
                ]);

                if (!respuestaMisReportes.ok) {

                    throw new Error("No fue posible consultar mis reportes");

                }

                const reportesPropios = await respuestaMisReportes.json();

                misVotos = votos;

                misReportes = new Set(
                    reportesPropios.map(reporte => Number(reporte.id_reporte))
                );

                votacionesHabilitadas = true;

            } catch (error) {

                votacionesHabilitadas = false;

                console.error(error);

            }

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
                "btn btn-votar-recipu";

            const idReporte = Number(reporte.id_reporte);

            const apoyado = misVotos.has(idReporte);

            const reportePropio = misReportes.has(idReporte);

            const resuelto =
                reporte.estado.toLowerCase() === "resuelto";

            botonVotar.dataset.idReporte = idReporte;

            botonVotar.setAttribute("aria-pressed", String(apoyado));

            // Configurar boton segun el reporte

            if (!votacionesHabilitadas) {

                botonVotar.textContent = "Apoyo no disponible";
                botonVotar.disabled = true;

            } else if (votosPendientes.has(idReporte)) {

                botonVotar.textContent = "Procesando...";
                botonVotar.disabled = true;

            } else if (apoyado) {

                botonVotar.innerHTML =
                    '<i class="bi bi-hand-thumbs-up-fill"></i> Retirar apoyo';

            } else if (reportePropio) {

                botonVotar.textContent = "Reporte propio";
                botonVotar.disabled = true;

            } else if (resuelto) {

                botonVotar.textContent = "Reporte resuelto";
                botonVotar.disabled = true;

            } else {

                botonVotar.innerHTML =
                    '<i class="bi bi-hand-thumbs-up"></i> Apoyar';

            }

            // Contador de votos

            const cantidadVotos = document.createElement("span");

            cantidadVotos.textContent =
                Number(reporte.votos) + " votos";

            // Evento de votacion

            botonVotar.addEventListener("click", async function () {

                if (votosPendientes.has(idReporte)) {

                    return;

                }

                votosPendientes.add(idReporte);

                botonVotar.disabled = true;

                botonVotar.textContent = "Procesando...";

                try {

                    const resultado = await cambiarVoto(
                        idReporte,
                        misVotos.has(idReporte)
                    );

                    if (resultado.apoyado) {

                        misVotos.add(idReporte);

                    } else {

                        misVotos.delete(idReporte);

                    }

                    reporte.votos = resultado.votos;

                    reporte.prioridad = resultado.prioridad;

                } catch (error) {

                    alert(error.message);

                } finally {

                    votosPendientes.delete(idReporte);

                    mostrarComunidad();

                }

            });

            zonaVotos.appendChild(botonVotar);
            zonaVotos.appendChild(cantidadVotos);


            // ======================================
            // 6. BOTON VER DETALLE
            // ======================================

            const botonDetalle = document.createElement("a");

            botonDetalle.href =
                "detalle-reporte.html?id=" + reporte.id_reporte;

            botonDetalle.className =
                "btn comunidad-ver-detalle mt-auto";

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

    fetch('/api/auth/sesion').then(async r => {
        if (r.status === 401) { location.replace('login.html'); return; }
        if (!r.ok) throw new Error('No fue posible consultar la sesión.');
        const usuario = await r.json();
        if (usuario.rol !== 'ciudadano') { location.replace('administrador.html'); return; }
        cargarReportesComunidad();
    }).catch(error => { totalComunidad.textContent = error.message; });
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

    let rolDetalle = null;
    async function prepararDetalle() {
        const respuesta = await fetch('/api/auth/sesion');
        if (respuesta.status === 401) { location.replace('login.html'); return; }
        if (!respuesta.ok) throw new Error('No fue posible consultar la sesión.');
        const usuario = await respuesta.json();
        rolDetalle = usuario.rol;
        const nav = document.getElementById('navDetalle');
        if (rolDetalle === 'administrador') {
            nav.querySelector('.navbar-brand').href = 'administrador.html';
            nav.querySelector('.navbar-nav').innerHTML = '<li class="nav-item"><a class="nav-link" href="administrador.html">Panel administrativo</a></li>';
        }
        const destino = rolDetalle === 'administrador' ? 'administrador.html' : parametros.get('origen') === 'seguimiento' ? 'seguimiento.html' : 'comunidad.html';
        const texto = destino === 'administrador.html' ? 'Volver al panel administrativo' : destino === 'seguimiento.html' ? 'Volver a mis reportes' : 'Volver a comunidad';
        volverDetalle.href = destino;
        volverDetalle.textContent = '← ' + texto;
        const enlaceError = detalleNoEncontrado.querySelector('a');
        enlaceError.href = destino;
        enlaceError.textContent = texto;
        nav.hidden = false;
        formComentario.hidden = rolDetalle !== 'ciudadano';
        const invitacion = document.getElementById('invitacionComentario');
        if (invitacion) invitacion.hidden = rolDetalle !== 'ciudadano';
        await cargarDetalleReporte();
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


        // Mostrar sistema de votaciones

        if (rolDetalle === 'ciudadano') {
            mostrarVotacionDetalle(reporte);
        } else {
            document.getElementById('detalleZonaVotos').textContent = Number(reporte.votos) + ' votos';
        }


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
    // SISTEMA DE VOTACIONES EN DETALLE
    // ======================================

    async function mostrarVotacionDetalle(reporte) {

        const zonaVotos =
            document.getElementById("detalleZonaVotos");

        const prioridad =
            document.getElementById("detallePrioridad");

        const idReporte = Number(reporte.id_reporte);

        zonaVotos.innerHTML = "";

        const botonVotar = document.createElement("button");

        botonVotar.type = "button";

        botonVotar.className =
            "btn btn-votar-recipu";

        botonVotar.disabled = true;

        botonVotar.textContent = "Cargando...";

        const cantidadVotos = document.createElement("span");

        cantidadVotos.textContent =
            Number(reporte.votos) + " votos";

        zonaVotos.appendChild(botonVotar);
        zonaVotos.appendChild(cantidadVotos);

        try {

            const [votos, respuestaMisReportes] = await Promise.all([
                consultarMisVotos(),
                fetch("/api/reportes/mios")
            ]);

            if (!respuestaMisReportes.ok) {

                throw new Error("No fue posible consultar mis reportes");

            }

            const reportesPropios =
                await respuestaMisReportes.json();

            let apoyado = votos.has(idReporte);

            const reportePropio = reportesPropios.some(
                elemento => Number(elemento.id_reporte) === idReporte
            );

            const resuelto =
                reporte.estado.toLowerCase() === "resuelto";

            // Actualizar apariencia del boton

            function actualizarBoton() {

                botonVotar.disabled = false;

                botonVotar.setAttribute(
                    "aria-pressed",
                    String(apoyado)
                );

                if (apoyado) {

                    botonVotar.innerHTML =
                        '<i class="bi bi-hand-thumbs-up-fill"></i> Retirar apoyo';

                } else if (reportePropio) {

                    botonVotar.textContent = "Reporte propio";

                    botonVotar.disabled = true;

                } else if (resuelto) {

                    botonVotar.textContent = "Reporte resuelto";

                    botonVotar.disabled = true;

                } else {

                    botonVotar.innerHTML =
                        '<i class="bi bi-hand-thumbs-up"></i> Apoyar';

                }

            }

            actualizarBoton();

            // Registrar o retirar apoyo

            botonVotar.addEventListener("click", async function () {

                botonVotar.disabled = true;

                botonVotar.textContent = "Procesando...";

                try {

                    const resultado = await cambiarVoto(
                        idReporte,
                        apoyado
                    );

                    apoyado = resultado.apoyado;

                    reporte.votos = resultado.votos;

                    reporte.prioridad = resultado.prioridad;

                    cantidadVotos.textContent =
                        Number(resultado.votos) + " votos";

                    prioridad.textContent =
                        "Prioridad " + resultado.prioridad;

                    prioridad.className =
                        "prioridad-recipu prioridad-" +
                        resultado.prioridad.toLowerCase();

                } catch (error) {

                    alert(error.message);

                } finally {

                    actualizarBoton();

                }

            });

        } catch (error) {

            botonVotar.disabled = true;

            botonVotar.textContent = "Apoyo no disponible";

            console.error(error);

        }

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


    const listaComentarios = document.getElementById("listaComentarios");
    const botonPublicar = formComentario.querySelector("button[type=submit]");
    const urlComentarios = "/api/reportes/" + idReporte + "/comentarios";

    async function cargarComentarios() {
        try {
            const respuesta = await fetch(urlComentarios);
            if (!respuesta.ok) throw new Error("No fue posible cargar los comentarios.");
            const comentarios = await respuesta.json();
            listaComentarios.replaceChildren();
            if (!comentarios.length) {
                listaComentarios.textContent = "Todavía no hay comentarios.";
                return;
            }
            for (const comentario of comentarios) {
                const articulo = document.createElement("article");
                articulo.className = "comentario-recipu";
                const avatar = document.createElement("div");
                avatar.className = "comentario-avatar";
                avatar.innerHTML = '<i class="bi bi-person"></i>';
                const contenido = document.createElement("div");
                contenido.className = "comentario-contenido";
                const nombre = document.createElement("h3");
                nombre.textContent = comentario.nombre;
                const fecha = document.createElement("small");
                fecha.textContent = new Date(comentario.fecha_comentario).toLocaleString("es-CR");
                const texto = document.createElement("p");
                texto.textContent = comentario.contenido;
                contenido.append(nombre, fecha, texto);
                articulo.append(avatar, contenido);
                listaComentarios.append(articulo);
            }
        } catch (error) {
            listaComentarios.textContent = error.message;
        }
    }

    formComentario.addEventListener("submit", async function (evento) {
        evento.preventDefault();
        if (rolDetalle !== "ciudadano" || botonPublicar.disabled) return;
        const contenido = textoComentario.value.trim();
        mensajeComentario.className = "registro-mensaje error";
        if (contenido.length < 3 || contenido.length > 500) {
            mensajeComentario.textContent = "El comentario debe tener entre 3 y 500 caracteres.";
            return;
        }
        botonPublicar.disabled = true;
        try {
            const respuesta = await fetch(urlComentarios, {
                method: "POST", headers: {"Content-Type": "application/json"},
                body: JSON.stringify({contenido})
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(datos.mensaje || "No fue posible publicar.");
            formComentario.reset();
            contadorComentario.textContent = "0 / 500 caracteres";
            mensajeComentario.className = "registro-mensaje exito";
            mensajeComentario.textContent = "Comentario publicado correctamente.";
            await cargarComentarios();
        } catch (error) {
            mensajeComentario.textContent = error.message;
        } finally {
            botonPublicar.disabled = false;
        }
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
            cargarComentarios();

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

    prepararDetalle().catch(error => {
        console.error(error);
        mostrarErrorDetalle('Error al consultar la sesión', 'Intentá recargar la página.');
    });

}


// PERFIL DE USUARIO EN LA PÁGINA PRINCIPAL
if (document.getElementById('perfilInicio')) {
    const perfil = document.getElementById('perfilInicio');
    const invitado = document.getElementById('accesoInvitado');
    const salir = document.getElementById('perfilSalir');
    const enlaces = [...document.querySelectorAll('main a[href="registro.html"], main a[href="crear-reporte.html"], main a[href="seguimiento.html"], #menuPrincipal .nav-link[href="crear-reporte.html"], #menuPrincipal .nav-link[href="seguimiento.html"]')];
    const originales = enlaces.map(a => ({a, href:a.getAttribute('href'), html:a.innerHTML}));
    function mostrarInvitado() {
        perfil.hidden = true;
        invitado.hidden = false;
        originales.forEach(({a,href,html}) => { a.setAttribute('href',href); a.innerHTML=html; a.hidden=false; });
    }
    async function actualizarPerfilInicio() {
        try {
            const respuesta = await fetch('/api/auth/sesion', {cache:'no-store'});
            if (respuesta.status === 401) { mostrarInvitado(); return; }
            if (!respuesta.ok) throw new Error('No fue posible consultar la sesión.');
            const usuario = await respuesta.json();
            if (!usuario.nombre || !['ciudadano','administrador'].includes(usuario.rol)) throw new Error('Sesión inválida.');
            const admin = usuario.rol === 'administrador';
            const panel = admin ? 'administrador.html' : 'ciudadano.html';
            document.getElementById('perfilNombre').textContent = usuario.nombre;
            document.getElementById('perfilNombreCompleto').textContent = usuario.nombre;
            document.getElementById('perfilRol').textContent = admin ? 'Cuenta de administrador' : 'Cuenta de ciudadano';
            document.getElementById('perfilPanel').href = panel;
            document.getElementById('perfilPanel').innerHTML = admin ? '<i class="bi bi-grid"></i> Panel administrativo' : '<i class="bi bi-grid"></i> Mi panel';
            perfil.querySelectorAll('[data-perfil-ciudadano]').forEach(el => el.hidden = admin);
            originales.forEach(({a,href,html}) => {
                a.setAttribute('href',href); a.innerHTML=html; a.hidden=false;
                if (admin && href === 'seguimiento.html') { a.hidden=true; return; }
                if (href === 'registro.html' || admin) {
                    a.href = panel;
                    a.textContent = admin ? 'Panel administrativo' : 'Ir a mi panel';
                }
            });
            invitado.hidden = true;
            perfil.hidden = false;
        } catch (error) { mostrarInvitado(); console.error(error); }
    }
    salir.addEventListener('click', async () => {
        if (salir.disabled) return;
        salir.disabled = true;
        try { await enviarAuth('logout', {}); mostrarInvitado(); location.replace('index.html'); }
        catch (error) { alert(error.message); }
        finally { salir.disabled = false; }
    });
    actualizarPerfilInicio();
    window.addEventListener('pageshow', e => { if (e.persisted) actualizarPerfilInicio(); });
}
