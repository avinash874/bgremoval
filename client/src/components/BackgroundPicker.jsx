import React, { useRef } from 'react'

const BACKGROUNDS = [
    { id: 'transparent', label: 'Transparent', preview: 'bg-layer' },
    { id: 'white', label: 'White', preview: 'bg-white border border-gray-200' },
    { id: 'black', label: 'Black', preview: 'bg-black' },
    { id: 'blue', label: 'Blue', preview: 'bg-blue-500' },
    { id: 'gradient', label: 'Gradient', preview: 'bg-gradient-to-br from-violet-600 to-fuchsia-500' },
    { id: 'custom', label: 'Upload', preview: 'bg-gray-100 border border-dashed border-gray-300' },
]

const BackgroundPicker = ({ selected, onSelect, onCustomUpload, loading }) => {
    const fileRef = useRef(null)

    const handleClick = (bg) => {
        if (bg.id === 'custom') {
            fileRef.current?.click()
            return
        }
        onSelect(bg.id)
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            onCustomUpload(file)
            e.target.value = ''
        }
    }

    return (
        <div className='mt-8 pt-6 border-t border-gray-100'>
            <h3 className='font-semibold text-gray-700 mb-1'>Replace Background</h3>
            <p className='text-sm text-gray-500 mb-4'>Choose a background for your processed image</p>

            <input
                ref={fileRef}
                type='file'
                accept='image/*'
                hidden
                onChange={handleFileChange}
            />

            <div className='flex flex-wrap gap-3'>
                {BACKGROUNDS.map((bg) => (
                    <button
                        key={bg.id}
                        onClick={() => handleClick(bg)}
                        disabled={loading}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-300 cursor-pointer disabled:opacity-50 min-w-[80px]
                            ${selected === bg.id
                                ? 'border-violet-600 bg-violet-50'
                                : 'border-gray-200 hover:border-violet-300 bg-white'
                            }`}
                    >
                        <div className={`w-10 h-10 rounded-lg ${bg.preview}`}>
                            {bg.id === 'custom' && (
                                <span className='flex items-center justify-center h-full text-gray-400 text-lg'>+</span>
                            )}
                        </div>
                        <span className='text-xs font-medium text-gray-600'>{bg.label}</span>
                    </button>
                ))}
            </div>

            {loading && (
                <div className='flex items-center gap-2 mt-4 text-sm text-violet-600'>
                    <div className='border-2 border-violet-600 rounded-full h-4 w-4 border-t-transparent animate-spin' />
                    Applying background...
                </div>
            )}
        </div>
    )
}

export default BackgroundPicker
