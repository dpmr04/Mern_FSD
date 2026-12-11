const express = require('express');
const UserRoute = require('./routes/UserRoute');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

app.use(express.json());
app.use('/api/users', UserRoute);
app.use(errorMiddleware);

module.exports = app;