# Imagen base de Node.js con Debian (necesaria para toolchains ESP32)
FROM node:20-bullseye

# =============================
# 🧩 1. Instalar dependencias del sistema
# =============================
RUN apt-get update && apt-get install -y \
    curl unzip python3 python3-pip git \
 && rm -rf /var/lib/apt/lists/*

# =============================
# 🧠 2. Instalar librería Python requerida por esptool
# =============================
RUN pip install pyserial

# =============================
# ⚙️ 3. Instalar Arduino CLI
# =============================
RUN curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | sh
ENV PATH="/root/bin:${PATH}"

# =============================
# 🔹 4. Configurar Arduino CLI y descargar SOLO el core ESP32 clásico
#     con reintento automático y timeout extendido
# =============================
RUN arduino-cli config init \
 && arduino-cli core update-index \
 && for i in 1 2 3; do \
      echo "🔁 Intento $i de instalación del core ESP32..." && \
      arduino-cli core install esp32:esp32@3.0.2 \
        --additional-urls https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json \
        --skip-post-install && break || echo "⚠️ Falla, reintentando..."; \
      sleep 20; \
    done \
 && arduino-cli core list \
 && arduino-cli board listall | grep "esp32doit-devkit-v1"

# =============================
# 📦 5. Instalar librerías comunes (solo las necesarias)
# =============================
RUN arduino-cli lib install "PubSubClient" \
 && arduino-cli lib install "ArduinoJson" \
 && echo "✅ Librerías base instaladas"

# =============================
# 🗂️ 6. Carpetas de datos (subidas y builds)
# =============================
RUN mkdir -p /data/uploads /data/builds
WORKDIR /srv

# =============================
# 📁 7. Copiar archivos del proyecto
# =============================
COPY package*.json ./
RUN npm install --only=prod

COPY src ./src

# =============================
# 🧹 8. Limpieza final para reducir tamaño del contenedor
# =============================
RUN rm -rf /root/.cache /var/lib/apt/lists/* /tmp/*

# =============================
# 🚀 9. Exponer el puerto del CLI y ejecutar
# =============================
EXPOSE 4000
CMD ["node", "src/index.js"]
