import express from 'express'
import { removeBgImage, replaceBgImage } from '../controllers/ImageController.js'
import upload from '../middlewares/multer.js'
import authUser from '../middlewares/auth.js'

const imageRouter = express.Router()

imageRouter.post('/remove-bg', upload.single('image'), authUser, removeBgImage)
imageRouter.post('/replace-bg', upload.single('backgroundImage'), authUser, replaceBgImage)

export default imageRouter