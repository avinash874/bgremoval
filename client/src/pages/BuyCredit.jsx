import React, { useContext, useEffect } from 'react'
import { assets, plans } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@clerk/clerk-react'
import axios from 'axios'
import { toast } from 'react-toastify'

const BuyCredit = () => {

    const { backendUrl, loadCreditsData, credit, setCredit } = useContext(AppContext)

    const navigate = useNavigate()

    const { getToken } = useAuth()

    useEffect(() => {
        loadCreditsData()
    }, [])

    const initPay = async (order) => {
        const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID

        if (!razorpayKey) {
            toast.error('Razorpay key not configured. Check client .env file.')
            return
        }

        const options = {
            key: razorpayKey,
            amount: order.amount,
            currency: order.currency,
            name: 'Credit Payment',
            description: 'Credit Payment',
            order_id: order.id,
            handler: async (response) => {
                const token = await getToken()

                try {
                    const { data } = await axios.post(
                        backendUrl + '/api/user/verify-razor',
                        response,
                        { headers: { token } }
                    )

                    if (data.success) {
                        if (data.credits !== undefined) {
                            setCredit(data.credits)
                        } else {
                            await loadCreditsData()
                        }
                        toast.success(
                            data.creditsAdded
                                ? `${data.creditsAdded} credits added! Total: ${data.credits}`
                                : `Credits updated! Total: ${data.credits}`
                        )
                        navigate('/')
                    } else {
                        toast.error(data.message || 'Payment verification failed')
                    }
                } catch (error) {
                    console.log(error)
                    toast.error(error.response?.data?.message || error.message)
                }
            },
            modal: {
                ondismiss: () => {
                    toast.info('Payment cancelled')
                }
            }
        }
        const rzp = new window.Razorpay(options)
        rzp.on('payment.failed', (response) => {
            toast.error(response.error?.description || 'Payment failed')
        })
        rzp.open()
    }

    const paymentRazorpay = async (planId) => {
        try {
            const token = await getToken()
            const { data } = await axios.post(
                backendUrl + '/api/user/pay-razor',
                { planId },
                { headers: { token } }
            )

            if (data.success) {
                initPay(data.order)
            } else {
                toast.error(data.message || 'Failed to start payment')
            }

        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || error.message)
        }
    }

  return (
    <div className='min-h-[80vh] text-center pt-14 mb-10'>
        <button className='border border-gray-400 px-10 py-2 rounded-full mb-6'>Our Plans</button>
        <h1 className='text-center text-2xl md:text-3xl lg:text-4xl mt-4 font-semibold bg-gradient-to-r from-gray-900 to-gray-400 bg-clip-text text-transparent mb-6 sm:mb-10'>Choose the plan that’s right for you</h1>

        <div className='inline-flex items-center gap-2 bg-blue-100 px-6 py-2.5 rounded-full mb-8'>
            <img className='w-5' src={assets.credit_icon} alt="" />
            <p className='text-sm font-medium text-gray-600'>Your Credits: <span className='text-violet-600 font-semibold'>{credit}</span></p>
        </div>

        <div className='flex flex-wrap justify-center gap-10 text-left'>
            {plans.map((item,index)=>(
                <div className='bg-white drop-shadow-sm  border rounded-lg py-12 px-8 text-gray-700 hover:scale-105 transition-all duration-500' key={index}>
                    <img width={40} src={assets.logo_icon} alt="" />
                    <p className='mt-3 font-semibold'>{item.id}</p>
                    <p className='text-sm'>{item.desc}</p>
                    <p className='mt-6'>
                        <span className='text-3xl font-medium'>${item.price}</span>{item.credits} credits
                    </p>
                    <button onClick={()=>paymentRazorpay(item.id)} className='w-full bg-gray-800 text-white mt-8 text-sm rounded-md py-2.5 min-w-52'>Purchase</button>
                </div>
            ))}
        </div>
     
    </div>
  )
}

export default BuyCredit
