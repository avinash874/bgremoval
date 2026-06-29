import express from 'express'
import { removeBgImage, replaceBgImage } from '../controllers/ImageController.js'
import upload from '../middlewares/multer.js'
import authUser from '../middlewares/auth.js'

const imageRouter = express.Router()

imageRouter.post('/remove-bg', upload.single('image'), authUser, removeBgImage)
imageRouter.post('/replace-bg', authUser, replaceBgImage)
imageRouter.post('/replace-bg-custom', upload.single('backgroundImage'), authUser, replaceBgImage)

export default imageRouter