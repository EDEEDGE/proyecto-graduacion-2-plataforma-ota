const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { UPLOAD_DIR, CLI_HOST } = require('../conf/config');
const AppError = require('../core/errors/AppError');
const NotFoundError = require('../core/errors/NotFoundError');

exports.compileSketch = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 🔧 Nueva ruta correcta (carpeta/id/id.ino)
    const inoPath = path.join(UPLOAD_DIR, id, `${id}.ino`);

    if (!fs.existsSync(inoPath)) {
      console.error(`Archivo no encontrado: ${inoPath}`);
      return next(new NotFoundError('No se encontró el archivo .ino'));
    }

    const board = req.body?.board || 'esp32:esp32:esp32doit-devkit-v1';

    // 🔥 Llamada al compilador del contenedor CLI
    const { data } = await axios.post(`${CLI_HOST}/compile`, { id, board });

    // 🔄 Mapea la ruta interna /data a /shared (para devolver URL pública)
    const publicBin = data?.bin?.replace('/data', '/shared');

    res.json({
      message: data.message || 'Compilación completada con éxito ✅',
      bin: publicBin, // ej: /shared/builds/<id>/<id>.ino.bin
      log: data.log
    });
  } catch (err) {
    console.error(err?.response?.data || err.message);
    next(new AppError('Error comunicándose con el compilador', 500));
  }
};
