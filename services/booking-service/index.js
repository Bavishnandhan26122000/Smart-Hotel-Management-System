const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

let bookings = [
  { id: 1, roomId: 101, guestName: 'Alice', status: 'confirmed' },
  { id: 2, roomId: 102, guestName: 'Bob', status: 'pending' }
];

app.get('/', (req, res) => {
  res.json(bookings);
});

app.post('/', (req, res) => {
  const { roomId, guestName } = req.body;
  const newBooking = {
    id: bookings.length + 1,
    roomId,
    guestName,
    status: 'pending'
  };
  bookings.push(newBooking);
  res.status(201).json(newBooking);
});

app.get('/:id', (req, res) => {
  const booking = bookings.find(b => b.id === parseInt(req.params.id));
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

app.listen(PORT, () => {
  console.log(`Booking Service listening on port ${PORT}`);
});
