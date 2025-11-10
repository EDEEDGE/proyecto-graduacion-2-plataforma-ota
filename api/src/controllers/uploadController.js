const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { UPLOAD_DIR } = require('../conf/config');
const ValidationError = require('../core/errors/ValidationError');
const prisma = require('../core/prisma'); //conexion con la db

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.originalname.endsWith('.ino')) {
      return cb(new ValidationError('Solo se permiten archivos .ino'));
    }
    cb(null, true);
  },
});

exports.uploadMiddleware = upload.single('sketch');

exports.handleUpload = async (req, res, next) => {
  try {
    if (!req.file) throw new ValidationError('Debe subir un archivo .ino ...');

    const id = uuidv4();
    const sketchDir = path.join(UPLOAD_DIR, id);
    const newFile = path.join(sketchDir, `${id}.ino`);

    // 🔧 Crea una carpeta por cada sketch
    fs.mkdirSync(sketchDir, { recursive: true });
    fs.renameSync(req.file.path, newFile);

    //obtener la sala del body 
    const roomId = req.body.roomId ? Number(req.body.roomId): null;
    if(!roomId){
      console.warn('No se proporcionó roomId, se guardará sin sala');
    }
    //registrar el archivo en al db 
    const firmware = await prisma.firmware.create({
      data:{
        uploadId:id,
        name:req.file.originalname,
        path: newFile,
        type: 'sketch',
        roomId: roomId
      }
    });
    res.json({
      message: 'Archivo subido correctamente ✅',
      id,
      filename: req.file.originalname,
      path: newFile
    });
  } catch (err) {
    next(err);
  }
};
