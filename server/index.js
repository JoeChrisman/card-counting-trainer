const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

app.get('/play', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/html/game.html'));
});

app.get('/settings', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/html/settings.html'));
});

/*
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/html/game.html'));
});*/

app.listen(8080, () => {
  console.log('Serving on 8080...');
});