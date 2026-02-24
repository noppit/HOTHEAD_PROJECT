const express = require('express');
const cors = require('cors');
const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let latestData = {
    room_temp: 0,
    humidity: 0,
    temple_temp: 0,
    ear_temp: 0,
    status: "STANDBY",
    timestamp: "-"
};

let dataLogs = [];

app.post('/api/data', (req, res) => {
    const { room_temp, humidity, temple_temp, ear_temp } = req.body;
    let currentStatus = (temple_temp - ear_temp > 0.7) ? "HOT-HEADED" : "NORMAL";

    const newData = {
        room_temp,
        humidity,
        temple_temp,
        ear_temp,
        status: currentStatus,
        timestamp: new Date().toLocaleTimeString('th-TH', { timeZone: 'Asia/Bangkok' })
    };

    latestData = newData;
    dataLogs.unshift(newData); 
    if (dataLogs.length > 20) dataLogs.pop();

    res.status(200).json({ message: "Data received" });
});

app.get('/api/current', (req, res) => {
    res.json(latestData);
});

app.get('/api/logs', (req, res) => {
    res.json(dataLogs);
});

app.get('/', (req, res) => {
    res.send("HOTHEAD_PROJECT API ONLINE");
});

app.listen(PORT, () => {
    console.log(`Port: ${PORT}`);
});