const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let backendProcess;

// Función para encontrar un puerto disponible
function getAvailablePort(startPort = 5000) {
  return startPort; // Simplificado, puedes mejorar esto
}

// Función para verificar el archivo .env
function checkEnvFile() {
  const envPath = isDev 
    ? path.join(__dirname, '../.env')
    : path.join(process.resourcesPath, '.env');
  
  console.log('Buscando .env en:', envPath);
  
  if (!fs.existsSync(envPath)) {
    console.error('⚠️ Archivo .env no encontrado');
    dialog.showErrorBox(
      'Configuración Requerida',
      'No se encontró el archivo de configuración .env.\nPor favor, configura la conexión a MongoDB Atlas.'
    );
    return false;
  }
  return true;
}

// Iniciar el servidor backend
function startBackend() {
  return new Promise((resolve, reject) => {
    if (!checkEnvFile()) {
      reject(new Error('Archivo .env no encontrado'));
      return;
    }

    const backendPath = isDev
      ? path.join(__dirname, '../WORKBACKEND/src/server.js')
      : path.join(process.resourcesPath, 'backend/src/server.js');

    const envPath = isDev
      ? path.join(__dirname, '../.env')
      : path.join(process.resourcesPath, '.env');

    console.log('Iniciando backend desde:', backendPath);

    // Cargar variables de entorno
    require('dotenv').config({ path: envPath });

    const nodeModulesPath = isDev
      ? path.join(__dirname, '../WORKBACKEND/node_modules')
      : path.join(process.resourcesPath, 'backend/node_modules');

    backendProcess = spawn('node', [backendPath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        NODE_ENV: 'production',
        NODE_PATH: nodeModulesPath
      },
      cwd: isDev 
        ? path.join(__dirname, '../WORKBACKEND')
        : path.join(process.resourcesPath, 'backend')
    });

    backendProcess.stdout.on('data', (data) => {
      console.log(`Backend: ${data.toString()}`);
      if (data.toString().includes('Servidor') || data.toString().includes('listening')) {
        resolve();
      }
    });

    backendProcess.stderr.on('data', (data) => {
      console.error(`Backend Error: ${data.toString()}`);
    });

    backendProcess.on('error', (err) => {
      console.error('❌ Error al iniciar el backend:', err);
      reject(err);
    });

    backendProcess.on('close', (code) => {
      console.log(`Backend cerrado con código ${code}`);
    });

    // Timeout de seguridad
    setTimeout(() => {
      resolve();
    }, 5000);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.ico'),
    show: false,
    backgroundColor: '#ffffff'
  });

  // URL de la aplicación
  let startUrl;
  
  if (isDev) {
    startUrl = 'http://localhost:5173';
  } else {
    // En producción, usar process.resourcesPath
    startUrl = `file://${path.join(process.resourcesPath, 'frontend/index.html')}`;
  }

  console.log('🌐 Cargando aplicación desde:', startUrl);
  console.log('📂 process.resourcesPath:', process.resourcesPath);
  console.log('📂 __dirname:', __dirname);

  mainWindow.loadURL(startUrl);

  // Mostrar ventana cuando esté lista
  mainWindow.once('ready-to-show', () => {
    console.log('✅ Ventana lista para mostrar');
    mainWindow.show();
  });

  // Manejar enlaces externos
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Manejo de errores de carga
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('❌ Error al cargar:', errorCode, errorDescription);
    console.error('❌ URL que falló:', validatedURL);
  });
}

// Inicializar la aplicación
app.whenReady().then(async () => {
  console.log('🚀 Iniciando aplicación...');
  
  try {
    // Iniciar backend
    console.log('📡 Iniciando backend...');
    await startBackend();
    console.log('✅ Backend iniciado correctamente');
    
    // Esperar un poco más para asegurar que el backend esté listo
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Crear ventana
    console.log('🖥️ Creando ventana...');
    createWindow();
    
  } catch (error) {
    console.error('❌ Error al iniciar:', error);
    dialog.showErrorBox(
      'Error al Iniciar',
      `No se pudo iniciar la aplicación:\n${error.message}`
    );
    app.quit();
  }
});

app.on('window-all-closed', () => {
  console.log('🔴 Cerrando aplicación...');
  
  if (backendProcess) {
    console.log('Cerrando backend...');
    backendProcess.kill('SIGTERM');
  }
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
  }
});

// Manejo de errores no capturados
process.on('uncaughtException', (error) => {
  console.error('Error no capturado:', error);
});