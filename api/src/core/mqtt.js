const mqtt = require('mqtt');

const MQTT_URL = process.env.MQTT_URL || 'mqtt://broker.hivemq.com:1883';
let client;

function connectMQTT() {
    client = mqtt.connect(MQTT_URL);

    client.on('connect', () => {
        console.log('✅ MQTT conectado a', MQTT_URL);
    });

    client.on('error', (err) => {
        console.error('❌ Error MQTT:', err.message);
    });

    return client;
}

function publishUpdate(topic, message) {
    if (!client || !client.connected) {
        console.warn('⚠️ MQTT no conectado. No se envió el mensaje.');
        return;
    }
    client.publish(topic, JSON.stringify(message), { qos: 1 }, (err) => {
        if (err) console.error('❌ Error publicando MQTT:', err.message);
        else console.log(`📡 Enviado a ${topic}`);
    });
}

module.exports = { connectMQTT, publishUpdate };
