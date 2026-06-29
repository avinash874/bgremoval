import React from 'react'
import { useAuth, useClerk, useUser } from '@clerk/clerk-react';
import { useState } from 'react';
import { createContext } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';



export const AppContext = createContext();

const AppContextProvider = (props) => {

    const [credit, setCredit] = useState(0)
    const [image, setImage] = useState(false)
    const [resultImage, setResultImage] = useState(false)
    const [transparentImage, setTransparentImage] = useState(false)
    const [bgLoading, setBgLoading] = useState(false)

    const backendUrl = import.meta.env.VITE_BACKEND_URL
    const navigate = useNavigate()

    const { getToken } = useAuth()
    const { isSignedIn } = useUser()
    const { openSignIn } = useClerk()

    // const loadCreditsData = async () => {
    //     try {
    //         const token = await getToken()
    //         const {data} = await axios.get(backendUrl+'/api/user/credits',{headers:{token}})
    //         if(data.success){
    //             setCredit(data.credits)
    //             console.log(data.credits)
    //         }

    //     } catch (error) {
    //         console.log(error)
    //         toast.error(error.message)
    //     }
    // }

    const loadCreditsData = async () => {
        try {
            const token = await getToken()
            if (!token) {
                toast.error("No token found. Please login again.")
                return
            }

            const { data } = await axios.get(
                backendUrl + '/api/user/credits',
                {headers:{token}})
                // { headers: { Authorization: `Bearer ${token}` } })
            

            if (data.success) {
                setCredit(data.credits)
                console.log("Credits:", data.credits)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const removeBg = async (image) => {
        try {
            if (!isSignedIn) {
                return openSignIn()
            }

            setImage(image)
            setResultImage(false)
            setTransparentImage(false)

            navigate('/result')

            const token = await getToken()

            const formData = new FormData()
            image && formData.append('image', image)
            const { data } = await axios.post(backendUrl + '/api/image/remove-bg', formData, { headers: { token } })

            if (data.success) {
                setTransparentImage(data.resultImage)
                setResultImage(data.resultImage)
                if (data.creditBalance !== undefined) setCredit(data.creditBalance)
            } else {
                toast.error(data.message)
                if (data.creditBalance !== undefined) setCredit(data.creditBalance)

                if (data.creditBalance === 0) {
                    navigate('/buy')
                }
            }


        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    const applyBackground = async (backgroundType, customFile = null) => {
        if (!transparentImage) return

        if (backgroundType === 'transparent') {
            setResultImage(transparentImage)
            return
        }

        try {
            setBgLoading(true)
            const token = await getToken()

            if (customFile) {
                const formData = new FormData()
                formData.append('foregroundImage', transparentImage)
                formData.append('backgroundType', backgroundType)
                formData.append('backgroundImage', customFile)

                const { data } = await axios.post(
                    backendUrl + '/api/image/replace-bg-custom',
                    formData,
                    { headers: { token } }
                )

                if (data.success) {
                    setResultImage(data.resultImage)
                } else {
                    toast.error(data.message)
                }
            } else {
                const { data } = await axios.post(
                    backendUrl + '/api/image/replace-bg',
                    { foregroundImage: transparentImage, backgroundType },
                    { headers: { token } }
                )

                if (data.success) {
                    setResultImage(data.resultImage)
                } else {
                    toast.error(data.message)
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setBgLoading(false)
        }
    }


    const value = {
        credit, setCredit,
        loadCreditsData,
        backendUrl,
        image, setImage,
        removeBg, resultImage,
        setResultImage,
        transparentImage,
        applyBackground,
        bgLoading,
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider


