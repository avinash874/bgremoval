// import axios from 'axios'
// import fs from 'fs'
// import FormData from 'form-data'
// import userModel from '../models/userModel.js';


// // Controller function to remmove bg from image
// const removeBgImage = async (req, res) => {
//     try {
//         const {clerkId} = req.body

//         const user = await userModel.findOne({clerkId})

//         if (!user) {
//             return res.json({ success:false, message:'User Not Found'})
//         }

//         if (user.creditBalance === 0) {
//             return res.json({success: false, message: 'No Credit Balance', creditBalance:user.creditBalance })
//         }

//         const imagePath = req.file.path;

//         // Reading the image file
//         const imageFile = fs.createReadStream(imagePath)

//         const formdata = new FormData()
//         formdata.append('image_file',imageFile)

//         const {data} = await axios.post('https://clipdrop-api.co/remove-background/v1',formdata,{
//             headers:{
//                 ...formdata.getHeaders(),
//                 'x-api-key': process.env.CLIPDROP_API,
//                 // console.log(process.env.CLIPDROP_API);
//             },
//             responseType: 'arraybuffer'
//         })
//         const base64Image = Buffer.from(data,'binary').toString('base64')

//         const resultImage = `data:${req.file.mimetype};base64,${base64Image}`

//         await userModel.findByIdAndUpdate(user._id,{creditBalance: user.creditBalance - 1})

//         res.json({succes:true, resultImage, creditBalance: user.creditBalance-1, message:'Background removed'})

//     } catch (error) {
//         console.log(error)
//         res.json({ success: false, message:error.message })
//     }
// }

// export {removeBgImage}


import axios from 'axios'
import fs from 'fs'
import FormData from 'form-data'
import userModel from '../models/userModel.js'
import imageHistoryModel from '../models/imageHistoryModel.js'
import { replaceBackground } from '../utils/backgroundReplacer.js'

// Controller function to remove bg from image
const removeBgImage = async (req, res) => {
    try {
        // const clerkId  = req.clerkId  // or decode from token instead
            const {clerkId} = req.body
        const user = await userModel.findOne({ clerkId })
        if (!user) {
            return res.json({ success: false, message: 'User Not Found' })
        }


        if (user.creditBalance === 0) {
            return res.json({ success: false, message: 'No Credit Balance', creditBalance: user.creditBalance })
        }

        if (!req.file) {
            return res.json({ success: false, message: 'No image uploaded' })
        }

        const imagePath = req.file.path
        const imageFile = fs.createReadStream(imagePath)

        const formdata = new FormData()
        formdata.append('image_file', imageFile)

        const { data } = await axios.post(
            'https://clipdrop-api.co/remove-background/v1',
            formdata,
            {
                headers: {
                    ...formdata.getHeaders(),
                    'x-api-key': process.env.CLIPDROP_API
                },
                responseType: 'arraybuffer'
            }
        )

        const base64Image = Buffer.from(data, 'binary').toString('base64')
        const resultImage = `data:image/png;base64,${base64Image}`

        await userModel.findByIdAndUpdate(user._id, { creditBalance: user.creditBalance - 1 })

        try {
            const originalBuffer = fs.readFileSync(imagePath)
            const originalImage = `data:${req.file.mimetype};base64,${originalBuffer.toString('base64')}`

            await imageHistoryModel.create({
                userId: user._id,
                originalImage,
                processedImage: resultImage,
                creditsUsed: 1,
            })
        } catch (historyError) {
            console.log('History save failed:', historyError.message)
        }

        try { fs.unlinkSync(imagePath) } catch {}

        res.json({
            success: true,
            resultImage,
            creditBalance: user.creditBalance - 1,
            message: 'Background removed'
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Apply a new background to an already processed transparent image
const replaceBgImage = async (req, res) => {
    try {
        const { foregroundImage, backgroundType } = req.body

        if (!foregroundImage || !backgroundType) {
            return res.json({ success: false, message: 'Foreground image and background type are required' })
        }

        const validTypes = ['transparent', 'white', 'black', 'blue', 'gradient', 'custom']
        if (!validTypes.includes(backgroundType)) {
            return res.json({ success: false, message: 'Invalid background type' })
        }

        let customBgBuffer = null
        if (backgroundType === 'custom') {
            if (!req.file) {
                return res.json({ success: false, message: 'Please upload a background image' })
            }
            customBgBuffer = fs.readFileSync(req.file.path)
            try { fs.unlinkSync(req.file.path) } catch {}
        }

        const resultImage = await replaceBackground(foregroundImage, backgroundType, customBgBuffer)

        res.json({ success: true, resultImage })
    } catch (error) {
        console.log('replace-bg error:', error)
        res.status(500).json({ success: false, message: error.message })
    }
}

export { removeBgImage, replaceBgImage }
