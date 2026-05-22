const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mqtt = require('mqtt');

const app = express();
const PORT = process.env.PORT || 3004;
const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883';

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Connect to MQTT Broker
const mqttClient = mqtt.connect(MQTT_BROKER_URL);

mqttClient.on('connect', () => {
  console.log('Connected to MQTT Broker');
  // Listen for critical events to send notifications
  mqttClient.subscribe('hotel/events/critical', (err) => {
    if (err) console.error('Failed to subscribe to MQTT topics', err);
  });
});

mqttClient.on('message', (topic, message) => {
  console.log(`Received critical event on ${topic}: ${message.toString()}`);
  // In a real system, send email/SMS here
  console.log('>>> SENDING NOTIFICATION: ', JSON.parse(message.toString()));
});

// REST endpoints for triggering notifications manually
app.post('/send', (req, res) => {
  const { userId, message } = req.body;
  console.log(`>>> SENDING NOTIFICATION TO USER ${userId}: ${message}`);
  res.json({ success: true, message: 'Notification sent' });
});

app.listen(PORT, () => {
  console.log(`Notification Service listening on port ${PORT}`);
});
