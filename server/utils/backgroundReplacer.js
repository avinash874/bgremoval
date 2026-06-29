import sharp from 'sharp'

const BACKGROUND_COLORS = {
    white: { r: 255, g: 255, b: 255 },
    black: { r: 0, g: 0, b: 0 },
    blue: { r: 59, g: 130, b: 246 },
}

const parseDataUrl = (dataUrl) => {
    const matches = dataUrl.match(/^data:(.+);base64,(.+)$/)
    if (!matches) throw new Error('Invalid image data')
    return Buffer.from(matches[2], 'base64')
}

const createSolidBackground = async (width, height, color) => {
    return sharp({
        create: { width, height, channels: 3, background: color },
    }).png().toBuffer()
}

const createGradientBackground = async (width, height) => {
    const svg = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#7c3aed"/>
                    <stop offset="100%" style="stop-color:#db2777"/>
                </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#grad)"/>
        </svg>
    `
    return sharp(Buffer.from(svg)).png().toBuffer()
}

const resizeBackground = async (bgBuffer, width, height) => {
    return sharp(bgBuffer)
        .resize(width, height, { fit: 'cover' })
        .png()
        .toBuffer()
}

const mergeWithBackground = async (foregroundBuffer, backgroundType, customBgBuffer = null) => {
    const normalizedForeground = await sharp(foregroundBuffer).png().toBuffer()
    const foregroundMeta = await sharp(normalizedForeground).metadata()
    const { width, height } = foregroundMeta

    if (!width || !height) {
        throw new Error('Could not read image dimensions')
    }

    if (backgroundType === 'transparent') {
        return normalizedForeground
    }

    let bgBuffer

    switch (backgroundType) {
        case 'white':
        case 'black':
        case 'blue':
            bgBuffer = await createSolidBackground(width, height, BACKGROUND_COLORS[backgroundType])
            break
        case 'gradient':
            bgBuffer = await createGradientBackground(width, height)
            break
        case 'custom':
            if (!customBgBuffer) throw new Error('Custom background image required')
            bgBuffer = await resizeBackground(customBgBuffer, width, height)
            break
        default:
            throw new Error('Invalid background type')
    }

    return sharp(bgBuffer)
        .composite([{ input: normalizedForeground, blend: 'over' }])
        .png()
        .toBuffer()
}

const replaceBackground = async (foregroundDataUrl, backgroundType, customBgBuffer = null) => {
    const foregroundBuffer = parseDataUrl(foregroundDataUrl)
    const resultBuffer = await mergeWithBackground(foregroundBuffer, backgroundType, customBgBuffer)
    return `data:image/png;base64,${resultBuffer.toString('base64')}`
}

export { replaceBackground, BACKGROUND_COLORS }
