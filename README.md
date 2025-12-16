# 💰 Tudiario - Sistema de Gestión de Préstamos

Aplicación de escritorio para la gestión integral de microfinanzas y préstamos, desarrollada con Electron, React y Node.js.

## 📋 Características

- ✅ **Gestión de Préstamos**: Préstamos semanales y diarios con cálculos automáticos
- ✅ **Control de Clientes**: CRUD completo, historial, búsqueda avanzada
- ✅ **Gestión de Trabajadores**: Asignación de zonas y seguimiento de cobros
- ✅ **Control de Caja**: Gestión de flujo de efectivo y asignaciones
- ✅ **Sistema de Pagos**: Registro diario, abonos parciales, rutas de cobranza
- ✅ **Moratorios Automáticos**: Cálculo y aplicación de penalizaciones
- ✅ **Reportes en PDF**: Tarjetas de pago, dashboards y estadísticas

## 🛠️ Stack Tecnológico

### Frontend
- React 19.1.0
- Material-UI (MUI) 7.2.0
- Vite 7.0.4
- React Router 7.7.0
- Axios 1.10.0

### Backend
- Node.js con ES Modules
- Express 5.1.0
- MongoDB (Mongoose 8.16.4)
- JWT Authentication
- bcryptjs para encriptación

### Desktop
- Electron 28.0.0
- Electron Builder 24.9.1

## 📦 Instalación

### Prerrequisitos

- Node.js (versión 16 o superior)
- npm o yarn
- MongoDB Atlas (cuenta gratuita)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/TU_USUARIO/tudiario.git
   cd tudiario
   ```

2. **Instalar dependencias de la raíz**
   ```bash
   npm install
   ```

3. **Instalar dependencias del Backend**
   ```bash
   cd WORKBACKEND
   npm install
   cd ..
   ```

4. **Instalar dependencias del Frontend**
   ```bash
   cd WORKFRONT
   npm install
   cd ..
   ```

5. **Configurar variables de entorno**

   Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:
   ```env
   MONGO_URI=mongodb+srv://TU_USUARIO:TU_PASSWORD@TU_CLUSTER.mongodb.net/TU_BASE_DE_DATOS
   PORT=3000
   NODE_ENV=production
   ```

   **Nota:** Reemplaza `TU_USUARIO`, `TU_PASSWORD`, `TU_CLUSTER` y `TU_BASE_DE_DATOS` con tus credenciales de MongoDB Atlas.

## 🚀 Ejecución en Desarrollo

### Opción 1: Ejecutar todo en modo desarrollo

1. **Terminal 1 - Backend:**
   ```bash
   npm run dev:backend
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   npm run dev:frontend
   ```

3. **Terminal 3 - Electron:**
   ```bash
   npm start
   ```

### Opción 2: Scripts individuales

**Backend (puerto 3000):**
```bash
cd WORKBACKEND
npm start
```

**Frontend (puerto 5173):**
```bash
cd WORKFRONT
npm run dev
```

**Electron:**
```bash
npm start
```

## 📦 Generación del Instalador

### Build Completo (Frontend + Instalador)

```bash
npm run dist:win
```

Esto generará:
- Frontend optimizado en `WORKFRONT/dist/`
- Instalador en `dist/Tudiario Setup 1.0.0.exe`

### Solo Build del Frontend

```bash
npm run build:frontend
```

### Solo Empaquetado (sin instalador)

```bash
npm run pack
```

## 📁 Estructura del Proyecto

```
aplicacion/
├── electron/              # Proceso principal de Electron
│   ├── main.js           # Entry point de Electron
│   └── preload.js        # Script de preload
├── WORKBACKEND/          # Backend Node.js + Express
│   └── src/
│       ├── controllers/  # Controladores de la API
│       ├── models/       # Modelos de MongoDB
│       ├── routes/       # Rutas de la API
│       ├── middlewares/  # Middlewares (auth, etc.)
│       └── server.js     # Servidor principal
├── WORKFRONT/            # Frontend React + Vite
│   └── src/
│       ├── components/   # Componentes React
│       │   ├── atoms/    # Componentes básicos
│       │   ├── molecules/# Componentes compuestos
│       │   ├── organisms/# Componentes complejos
│       │   └── pages/    # Páginas completas
│       ├── api/          # Servicios de API
│       └── App.jsx       # Componente principal
├── dist/                 # Build y distribución
├── .env                  # Variables de entorno (NO SUBIR)
├── .env.example          # Ejemplo de variables de entorno
└── package.json          # Configuración principal
```

## 🔐 Seguridad

- Las contraseñas se encriptan con bcryptjs
- Autenticación mediante JWT con expiración de 24 horas
- Validación de tokens en cada petición protegida
- Context isolation habilitado en Electron
- Node integration deshabilitado

## 👥 Usuarios por Defecto

Al iniciar el backend por primera vez, se crea un usuario administrador:

- **Usuario:** `admin`
- **Contraseña:** `admin123`
- **Email:** `admin@prestamos.com`

⚠️ **Importante:** Cambia estas credenciales en producción.

## 🗃️ Base de Datos

La aplicación utiliza MongoDB con las siguientes colecciones:

- `users` - Usuarios del sistema
- `roles` - Roles (admin, trabajador, cliente)
- `clientes` - Información de clientes
- `trabajadores` - Trabajadores del sistema
- `prestamos` - Préstamos activos y pasados
- `pagos` - Registro de pagos
- `cajas` - Control de caja mensual
- `asignacionesdinero` - Asignaciones de efectivo a trabajadores
- `moratorios` - Registro de moratorios
- `tarjetaspago` - Tarjetas de pago generadas

## 🐛 Solución de Problemas

### El backend no se conecta a MongoDB

- Verifica que tu IP esté en la whitelist de MongoDB Atlas
- Confirma que las credenciales en `.env` sean correctas
- Asegúrate de tener conexión a internet

### Error al construir el instalador

- Ejecuta `npm install` en las 3 carpetas (raíz, WORKBACKEND, WORKFRONT)
- Elimina la carpeta `dist` y vuelve a intentar
- Verifica que tengas espacio en disco suficiente

### La aplicación no inicia

- Verifica que el puerto 3000 no esté en uso
- Revisa los logs en la consola del desarrollador (Ctrl+Shift+I)

## 📝 Scripts Disponibles

### Raíz del proyecto

- `npm start` - Inicia Electron
- `npm run dev:backend` - Inicia backend en modo desarrollo
- `npm run dev:frontend` - Inicia frontend en modo desarrollo
- `npm run build:frontend` - Construye el frontend
- `npm run pack` - Empaqueta sin crear instalador
- `npm run dist` - Crea instalador (todas las plataformas)
- `npm run dist:win` - Crea instalador solo para Windows

### Backend (WORKBACKEND)

- `npm start` - Inicia el servidor con nodemon
- `npm run dev` - Alias de start

### Frontend (WORKFRONT)

- `npm run dev` - Servidor de desarrollo con hot reload
- `npm run build` - Build de producción
- `npm run preview` - Preview del build

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y de uso interno.

## 👨‍💻 Autor

Tu Nombre - [@tu_usuario](https://github.com/TU_USUARIO)

## 🙏 Agradecimientos

- Material-UI por los componentes de interfaz
- MongoDB Atlas por el hosting de base de datos
- Electron por permitir aplicaciones de escritorio multiplataforma
