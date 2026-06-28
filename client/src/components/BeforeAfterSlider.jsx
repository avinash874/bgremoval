import React, { useState } from 'react'

const BeforeAfterSlider = ({ beforeImage, afterImage }) => {
    const [sliderPosition, setSliderPosition] = useState(50)
    const position = Number(sliderPosition)

    return (
        <div className='mt-10 pt-8 border-t border-gray-100'>
            <h2 className='text-center text-xl sm:text-2xl font-semibold text-gray-700 mb-2'>
                Compare Before & After
            </h2>
            <p className='text-center text-sm text-gray-500 mb-6'>
                Drag the slider to compare your original and processed image
            </p>

            <div className='relative w-full max-w-3xl overflow-hidden m-auto rounded-xl border border-gray-200 shadow-sm'>
                <img
                    src={beforeImage}
                    className='w-full block'
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                    alt="Original"
                />

                <img
                    className='absolute top-0 left-0 w-full h-full bg-layer'
                    src={afterImage}
                    style={{ clipPath: `inset(0 0 0 ${position}%)` }}
                    alt="Background removed"
                />

                <input
                    className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full z-10 slider cursor-ew-resize'
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPosition}
                    onChange={(e) => setSliderPosition(e.target.value)}
                />
            </div>

            <div className='flex justify-between max-w-3xl mx-auto mt-3 px-1'>
                <span className='text-sm font-medium text-gray-500'>Before</span>
                <span className='text-sm font-medium text-gray-500'>After</span>
            </div>
        </div>
    )
}

export default BeforeAfterSlider
