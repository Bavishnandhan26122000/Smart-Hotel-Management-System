const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mqtt = require('mqtt');

const app = express();
const PORT = process.env.PORT || 3003;
const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Connect to MQTT Broker
const mqttClient = mqtt.connect(MQTT_BROKER_URL);

mqttClient.on('connect', () => {
  console.log('Connected to MQTT Broker');
  mqttClient.subscribe('hotel/room/+/status', (err) => {
    if (err) console.error('Failed to subscribe to MQTT topics', err);
  });
});

let roomStatuses = {};

mqttClient.on('message', (topic, message) => {
  console.log(`Received message on ${topic}: ${message.toString()}`);
  const match = topic.match(/hotel\/room\/(\d+)\/status/);
  if (match) {
    const roomId = match[1];
    roomStatuses[roomId] = JSON.parse(message.toString());
  }
});

// REST endpoints
app.get('/:roomId/status', (req, res) => {
  const { roomId } = req.params;
  res.json(roomStatuses[roomId] || { error: 'Status unknown' });
});

app.post('/:roomId/control', (req, res) => {
  const { roomId } = req.params;
  const { device, action } = req.body;
  
  const payload = JSON.stringify({ action });
  mqttClient.publish(`hotel/room/${roomId}/control/${device}`, payload);
  
  res.json({ success: true, message: `Command sent to room ${roomId} device ${device}` });
});

app.listen(PORT, () => {
  console.log(`Room Control Service listening on port ${PORT}`);
});
