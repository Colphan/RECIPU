# RECIPU - Reportes Ciudadanos

Aplicacion web para que la comunidad reporte problemas de infraestructura y servicios publicos (calles, alumbrado, basura, fugas de agua, aceras y otros), con fotografia y ubicacion en mapa, y pueda dar seguimiento a cada reporte hasta su resolucion.

Proyecto del curso **Ambiente Web Cliente/Servidor (SC-502)**, Universidad Fidelitas, Costa Rica.

---

## Que hace RECIPU

- **Registro y acceso seguro:** cuentas con verificacion de correo, recuperacion de contrasena y sesiones guardadas en MySQL.
- **Reportes con evidencia:** descripcion, categoria, fotografia obligatoria (JPG, PNG o WebP, maximo 5 MB) y ubicacion seleccionada en un mapa.
- **Seguimiento publico:** cada reporte tiene un estado visible: *Recibido*, *En proceso* o *Resuelto*.
- **Comunidad:** los ciudadanos pueden ver los reportes de otros, votarlos y comentar.
- **Prioridad calculada:** `urgencia de la categoria (1 a 3) x 10 + votos`. Alta con 40 o mas, Media con 20 o mas, Baja en los demas casos.
- **Panel de administracion:** estadisticas, mapa de reportes y tabla ordenada por prioridad, con cambio de estado.

### Reglas de votacion

- Un voto por usuario en cada reporte.
- No se puede votar el propio reporte ni uno ya resuelto.
- El voto se puede retirar.

---

## Tecnologias

| Capa | Herramientas |
|---|---|
| Servidor | Node.js, Express |
| Base de datos | MySQL (mysql2) |
| Seguridad | bcrypt, express-session con almacen propio en MySQL, express-rate-limit, file-type |
| Correo | nodemailer (SMTP de Gmail) |
| Archivos | multer |
| Cliente | HTML, CSS, JavaScript, Bootstrap 5, Bootstrap Icons |
| Mapas | Leaflet, OpenStreetMap, Nominatim |

---

## Estructura del proyecto

```
RECIPU/
├── app.js                  # Punto de entrada del servidor
├── package.json
├── .env                    # Variables privadas (NO se sube al repositorio)
├── backend/
│   ├── config/             # Base de datos, correo y almacen de sesiones
│   ├── controllers/        # Logica de cada endpoint
│   ├── middlewares/        # Autenticacion y carga de archivos
│   ├── routes/             # Rutas de la API (auth y reportes)
│   └── services/           # Logica de negocio de reportes
├── database/
│   ├── recipu.sql          # Esquema base y datos iniciales
│   ├── 03_autenticacion.sql
│   └── 04_verificacion.sql
└── public/                 # Paginas, estilos, scripts e imagenes
    ├── css/
    ├── js/
    └── img/
```

---

## Instalacion y ejecucion

### Requisitos

- Node.js (version reciente) y npm
- MySQL Server y MySQL Workbench
- Una cuenta de Gmail con contrasena de aplicacion (para enviar correos)

### 1. Clonar el repositorio

```bash
git clone https://github.com/Colphan/RECIPU.git
cd RECIPU
npm install
```

### 2. Crear la base de datos

MySQL debe estar corriendo. En Workbench ejecute los scripts **en este orden**:

1. `database/recipu.sql`
2. `database/03_autenticacion.sql`
3. `database/04_verificacion.sql`

> `04_verificacion.sql` debe comenzar con `USE recipu;`.

Opcional, para no usar `root` en la aplicacion:

```sql
CREATE USER 'recipu_app'@'localhost' IDENTIFIED BY 'su_contrasena';
GRANT SELECT, INSERT, UPDATE, DELETE ON recipu.* TO 'recipu_app'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configurar el archivo `.env`

Cree un archivo `.env` en la raiz con este contenido y complete sus valores:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=recipu_app
DB_PASSWORD=su_contrasena
DB_NAME=recipu

SESSION_SECRET=una_frase_larga_de_al_menos_32_caracteres
APP_URL=http://localhost:3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=su_correo@gmail.com
SMTP_PASS=contrasena_de_aplicacion_de_gmail
```

> El archivo `.env` contiene credenciales. **No debe subirse a GitHub**: verifique que este en `.gitignore`.

### 4. Iniciar el servidor

```bash
node app.js
```

Abra `http://localhost:3000`. Para comprobar la conexion con la base de datos: `http://localhost:3000/api/conexion`.

---

## Cuentas de prueba

**Verificar una cuenta manualmente** (si no se desea usar el correo):

```sql
UPDATE usuarios SET correo_verificado = NOW() WHERE correo = 'correo@ejemplo.com';
```

**Convertir una cuenta en administrador** (los administradores se asignan directamente en la base de datos):

```sql
UPDATE usuarios SET rol = 'administrador' WHERE correo = 'correo@ejemplo.com';
```

---

## Seguridad

- Contrasenas con bcrypt (costo 12).
- Tokens de verificacion (24 horas) y de recuperacion (30 minutos) guardados con hash SHA-256 y de un solo uso.
- Limite de intentos en login y en rutas que envian correos.
- Mensajes de error genericos para no revelar si un correo existe.
- Validacion de imagenes por tipo real del archivo, no solo por extension.
- Votos y creacion de reportes dentro de transacciones.

---

## Limitaciones conocidas

- No hay interfaz para administrar usuarios y roles.
- Los reportes no se envian automaticamente a la institucion responsable.
- No hay notificaciones al ciudadano cuando cambia el estado de su reporte.
- No se detectan reportes duplicados.
- Depende de internet (mapas, CDN) y de una cuenta SMTP.
- No incluye pruebas automatizadas.

Estas mejoras se detallan en el documento IEEE como trabajo futuro.

---

## Equipo

| Integrante | GitHub |
|---|---|
| Sebastian Martinez | [SixSebas](https://github.com/SixSebas) |
| Cesar Herrera | [cesarherrera-05](https://github.com/cesarherrera-05) |
| Colaborador | [Colphan](https://github.com/Colphan) |
| Colaborador | [Artybg](https://github.com/Artybg) |

Integrantes del grupo: Sebastian Martinez, Javier Castillo, Cesar Herrera y Dylan Bonilla.

---

## Contexto academico

Proyecto desarrollado para el curso SC-502 Ambiente Web Cliente/Servidor, Universidad Fidelitas. Uso academico.
