# Imagen base de Node.js
FROM node:20-alpine

# Crea directorio de trabajo
WORKDIR /app

# Copia archivos de dependencias
COPY package*.json ./

# Instala dependencias
RUN npm install

# Copia el resto del código
COPY . .

# Copia la carpeta para los firmware base de la aplicacion
COPY ./firmware_base /app/firmware_base


# Crea carpeta para los archivos subidos y logs
RUN mkdir -p /app/shared/uploads && mkdir -p /app/logs

# Expone el puerto
EXPOSE 3000

# Comando de inicio
CMD ["npm", "start"]
