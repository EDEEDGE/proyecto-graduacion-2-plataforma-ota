const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');



const app = express();
app.use(express.json());

//funcion para intalar librerias faltantes y luego compilar 
function autoInstallLibs(inoPath) {
  try {
    const content = fs.readFileSync(inoPath, 'utf-8');

    // Busca todas las líneas que tengan #include <Nombre.h>
    const includes = [...content.matchAll(/#include\s+<([\w\d_]+)\.h>/g)].map(m => m[1]);

    // Lista negra: librerías básicas que ya vienen en el core
    const skip = new Set(['Arduino', 'WiFi', 'WiFiClient', 'HTTPClient', 'esp32']);

    // Elimina duplicados y librerías del core
    const libs = [...new Set(includes.filter(l => !skip.has(l)))];

    if (libs.length === 0) {
      console.log('📦 No se detectaron librerías externas.');
      return;
    }

    console.log(`📦 Librerías detectadas: ${libs.join(', ')}`);

    const { execSync } = require('child_process');

    // Actualiza índice de librerías (por si hay cambios en Arduino)
    try {
      execSync('arduino-cli lib update-index', { stdio: 'ignore' });
    } catch {
      console.warn('⚠️ No se pudo actualizar índice de librerías.');
    }

    // Instala cada librería detectada
    for (const lib of libs) {
      try {
        console.log(`📥 Instalando ${lib}...`);
        execSync(`arduino-cli lib install "${lib}"`, { stdio: 'inherit' });
      } catch (err) {
        console.warn(`⚠️ No se pudo instalar ${lib}: ${err.message}`);
      }
    }
  } catch (err) {
    console.warn('⚠️ No se pudo analizar el archivo para instalar librerías:', err.message);
  }
}


const UPLOADS = '/data/uploads';
const BUILDS = '/data/builds';
for (const d of [UPLOADS, BUILDS]) if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/compile', (req, res) => {
  const { id, board } = req.body || {};
  if (!id) return res.status(400).json({ error: 'id requerido' });

  // ✅ Nueva ruta correcta (carpeta/id/id.ino)
  const inoPath = path.posix.join(UPLOADS, id, `${id}.ino`);
  const outputDir = path.posix.join(BUILDS, id);

  if (!fs.existsSync(inoPath)) {
    console.error(`Archivo .ino no encontrado en: ${inoPath}`);
    return res.status(404).json({ error: 'No se encontró el .ino', mensaje: inoPath });
  }
  console.log(inoPath);
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const fqbn = board || 'esp32:esp32:esp32doit-devkit-v1';

  //detectar librerias antes de compilar
  autoInstallLibs(inoPath);
  const cmd = `arduino-cli compile -b ${fqbn} --output-dir ${outputDir} ${path.dirname(inoPath)}`;

  console.log(`🧩 Ejecutando: ${cmd}`);

  exec(cmd, { maxBuffer: 1024 * 1024 * 5 }, (err, stdout, stderr) => {
    if (err) {
      console.error('❌ Error al compilar:', stderr);
      return res.status(500).json({ error: 'Fallo de compilación', log: stderr || stdout });
    }

    const bin = path.join(outputDir, `${id}.ino.bin`);
    res.json({ message: 'Compilación exitosa ✅', bin, log: stdout });
  });
});

const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => console.log(`✅ CLI listo en ${HOST}:${PORT}`));
