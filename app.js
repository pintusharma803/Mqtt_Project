require('dotenv').config();
const express = require("express");
const mqtt = require("mqtt");
const path = require("path")

const app = express();
// app.use(express.static(path.join(__dirname, "views")));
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

mqttClient.on("connect",  () => {
     console.log("MQTT Connected");
});

mqttClient.on('error',(error)=>{
    console.log(error);
})

// Dashboard Page
app.get("/", (req, res) => {
    res.render("dashboard");
});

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
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(
        "Server Running : http://localhost:3000"
    );
});