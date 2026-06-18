require('dotenv').config();
const express = require("express");
const mqtt = require("mqtt");
const http = require('http');
const {Server} = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.set("view engine", "ejs");

const options = {
    host: process.env.HOST,
    port: process.env.MQTT_PORT,
    protocol: 'mqtt'
    // username:'username'
    // password: 'your password'
}

// MQTT Broker Connection
const mqttClient = mqtt.connect(options);

let deviceStatus = "OFFLINE";
let temp = 25;
let lastseen = 0;

mqttClient.on("connect", () => {
    console.log("MQTT Connected");
    mqttClient.subscribe("pintu/home/status");
    mqttClient.subscribe("pintu/home/temperature");
});

mqttClient.on('error', (error) => {
    console.log(error);
});

app.get("/",(req,res)=>{
    res.render("index");
});

// data send to dashboard
// app.get("/device", (req, res) => {
//     res.json({
//         status: deviceStatus,
//         temperature: temp
//     });
// })

// Publish API
app.post("/publish", (req, res) => {

    const topic = req.body.topic;
    const message = req.body.message;

    mqttClient.publish(topic, message);

    console.log(
        `Published -> Topic: ${topic}, Message: ${message}`
    );

    res.json({
        success: true,
        topic,
        message
    });
});

io.on("connection",(socket) => {
    console.log("Dashboard Connected");

    socket.emit("init-data",{
        status : deviceStatus,
        temperature : temp
    });
});

mqttClient.on('message', (topic, message) => {

    const msg = message.toString();

    if (topic === "pintu/home/status") {
        lastseen = Date.now();
    }

    if (topic === "pintu/home/temperature") {

        temp = msg;

        io.emit("temperature", temp);
    }

});


setInterval(() => {

    const diff = Date.now() - lastseen;

    const newStatus =
        diff > 7000 ? "OFFLINE" : "ONLINE";

    if (newStatus !== deviceStatus) {

        deviceStatus = newStatus;

        io.emit("status", deviceStatus);
    }

}, 1000);


const port = process.env.PORT || 3000;
server.listen(port,()=>{
        console.log(
        "Server Running : http://localhost:3000"
    );

})



