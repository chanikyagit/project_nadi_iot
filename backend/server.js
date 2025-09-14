require('dotenv').config();

// rest of your imports and code

const express = require('express');
const mongoose = require('mongoose');
const deviceDataRoutes = require('./deviceData');
const deviceRoutes = require('./devices'); // you can create this for device registration
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(express.json());

app.use('/api/device', deviceRoutes);
app.use('/api/device/data', deviceDataRoutes);

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  socket.on('disconnect', () => console.log('Socket disconnected', socket.id));
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost/iotdb', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    server.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  })
  .catch(err => console.error(err));
