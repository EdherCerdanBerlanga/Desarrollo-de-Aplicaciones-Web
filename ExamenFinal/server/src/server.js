const path = require('path');
const { createStore } = require('./store');
const { createApp } = require('./app');

const PORT = process.env.PORT || 4000;
const filePath = path.join(__dirname, '..', 'data', 'db.json');

const app = createApp(createStore({ filePath }));
app.listen(PORT, () => console.log(`API de eventos escuchando en http://localhost:${PORT}/api`));
