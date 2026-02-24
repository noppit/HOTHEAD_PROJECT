const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URL;

app.use(cors());
app.use(express.json());

mongoose.connect(MONGO_URI)
    .then(() => console.log("DB Connected"))
    .catch(err => console.log(err));

const LogSchema = new mongoose.Schema({
    room_temp: Number,
    humidity: Number,
    temple_temp: Number,
    ear_temp: Number,
    status: String,
    timestamp: { type: Date, default: Date.now }
});

const Log = mongoose.model('Log', LogSchema);

app.post('/api/data', async (req, res) => {
    const { room_temp, humidity, temple_temp, ear_temp } = req.body;
    let currentStatus = (temple_temp - ear_temp > 0.7) ? "HOT-HEADED" : "NORMAL";

    try {
        const newLog = new Log({ room_temp, humidity, temple_temp, ear_temp, status: currentStatus });
        await newLog.save();
        res.status(200).json({ message: "Saved" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/current', async (req, res) => {
    const latest = await Log.findOne().sort({ timestamp: -1 });
    res.json(latest || {});
});

app.get('/api/logs', async (req, res) => {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(10);
    res.json(logs);
});

app.listen(PORT, () => console.log(`Running on ${PORT}`));
