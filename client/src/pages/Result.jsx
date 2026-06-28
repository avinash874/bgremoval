import React, { useContext, useEffect, useMemo, useState } from 'react'
import { AppContext } from '../context/AppContext'
import BeforeAfterSlider from '../components/BeforeAfterSlider'
import BackgroundPicker from '../components/BackgroundPicker'

const Result = () => {
  const { resultImage, image, removeBg, transparentImage, applyBackground, bgLoading } = useContext(AppContext)
  const [selectedBg, setSelectedBg] = useState('transparent')

  const originalImageUrl = useMemo(() => {
    if (!image) return null
    return URL.createObjectURL(image)
  }, [image])

  useEffect(() => {
    return () => {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl)
    }
  }, [originalImageUrl])

  useEffect(() => {
    if (transparentImage) setSelectedBg('transparent')
  }, [transparentImage])

  const handleBgSelect = async (type) => {
    setSelectedBg(type)
    await applyBackground(type)
  }

  const handleCustomUpload = async (file) => {
    setSelectedBg('custom')
    await applyBackground('custom', file)
  }

  const showCheckerboard = selectedBg === 'transparent'

  return (
    <div className='mx-4 my-3 lg:mx-44 mt-14 min-h-[75vh]'>

      <div className='bg-white rounded-lg px-8 py-6 drop-shadow-sm'>

        <div className='flex flex-col sm:grid grid-cols-2 gap-8'>
          <div>
            <p className='font-semibold text-gray-600 mb-2'>Original</p>
            <img className='rounded-md border w-full' src={originalImageUrl} alt="Original" />
          </div>

          <div className='flex flex-col'>
            <p className='font-semibold text-gray-600 mb-2'>Background Removed</p>
            <div className={`rounded-md border border-gray-300 h-full relative overflow-hidden ${showCheckerboard ? 'bg-layer' : ''}`}>
              <img className='w-full' src={resultImage || null} alt="Result" />
              {
                !resultImage && image && <div className='absolute right-1/2 bottom-1/2 transform translate-x-1/2 translate-y-1/2'>
                  <div className='border-4 border-violet-600 rounded-full h-12 w-12 border-t-transparent animate-spin'></div>
                </div>
              }
            </div>
          </div>
        </div>

        {resultImage && (
          <>
            <BackgroundPicker
              selected={selectedBg}
              onSelect={handleBgSelect}
              onCustomUpload={handleCustomUpload}
              loading={bgLoading}
            />

            <div className='flex justify-center sm:justify-end item-center flex-wrap gap-4 mt-6'>
              <input
                onChange={e => {
                  if (e.target.files[0]) removeBg(e.target.files[0])
                  e.target.value = ''
                }}
                type="file"
                accept='image/*'
                id="upload-result"
                hidden
              />
              <label
                htmlFor="upload-result"
                className='px-8 py-2.5 text-violet-600 text-sm border border-violet-600 rounded-full hover:scale-105 transition-all duration-700 cursor-pointer'
              >
                Try another image
              </label>
              <a
                href={resultImage}
                download='processed-image.png'
                className='px-8 py-2.5 text-white bg-gradient-to-r from-violet-600 to-fuchsia-500 rounded-full hover:scale-105 transition-all duration-700'
              >
                Download image
              </a>
            </div>
          </>
        )}

        {resultImage && originalImageUrl && (
          <BeforeAfterSlider
            beforeImage={originalImageUrl}
            afterImage={resultImage}
          />
        )}

      </div>

    </div>
  )
}

export default Result
