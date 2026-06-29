import multer from 'multer'

// creating multer middleware for parsing formdata

const storage = multer.diskStorage({
    filename: function (re, file, callback) {
        callback(null, `${Date.now()}_${file.originalname}`)
    }
})

const upload = multer({
    storage,
    limits: {
        fieldSize: 50 * 1024 * 1024,
        fileSize: 15 * 1024 * 1024,
    },
})

export default upload