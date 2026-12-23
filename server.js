const connectToDB = require('./config/db.js')
const express = require("express")
const app = express()
const dotenv = require("dotenv").config()
const morgan = require('morgan')
const cors = require('cors')

const authRoutes = require('./routes/auth.routes')
const categoryRoutes = require('./routes/categories.routes')
const taskRoutes = require('./routes/tasks.routes')
const applicationRoutes = require('./routes/applications.routes')
const userRoutes = require('./routes/users.routes')
const notificationRoutes = require('./routes/notifications.routes')



app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
    })
);
app.use(express.json())
app.use(morgan('dev'))



app.get('/', (req, res) => {
    res.json({ message: "Fazaa API is running" })
})

app.use('/auth',authRoutes)
app.use('/categories', categoryRoutes)
app.use('/tasks', taskRoutes)
app.use('/applications', applicationRoutes)
app.use('/users', userRoutes)
app.use('/notifications', notificationRoutes)


async function startServer() {
    const PORT = process.env.PORT || 3000;
    await connectToDB();

    app.listen(PORT, () => {
        console.log(`App is running on port ${PORT}`);
    });
}
startServer();