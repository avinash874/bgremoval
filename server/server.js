import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import connectDB from './configs/mongodb.js'
import userRouter from './routes/userRoutes.js'
import imageRouter from './routes/imageRoutes.js'
import historyRouter from './routes/historyRoutes.js'
import analyticsRouter from './routes/analyticsRoutes.js'

// App config
const PORT = process.env.PORT || 4000
const app = express()
await connectDB()

// Initialize Middleware
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))
app.use(cors());


//API routes
app.get('/',(req,res)=> res.send("API Working"))
app.use('/api/user',userRouter)
app.use('/api/image',imageRouter)
app.use('/api/history',historyRouter)
app.use('/api/analytics',analyticsRouter)

app.use((err, req, res, next) => {
    if (err) {
        console.log('Server error:', err.message)
        return res.status(500).json({ success: false, message: err.message || 'Internal server error' })
    }
    next()
})

app.listen(PORT,()=> console.log("Server Running on port "+PORT))