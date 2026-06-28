import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import AnalyticsChart from '../components/AnalyticsChart'

const StatCard = ({ label, value, icon, accent }) => (
    <div className='bg-white rounded-lg px-5 py-4 drop-shadow-sm border border-gray-100'>
        <div className='flex items-center gap-3'>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${accent}`}>
                {icon}
            </div>
            <div>
                <p className='text-xs text-gray-500'>{label}</p>
                <p className='text-xl font-semibold text-gray-800'>{value}</p>
            </div>
        </div>
    </div>
)

const Dashboard = () => {
    const { backendUrl } = useContext(AppContext)
    const { getToken } = useAuth()
    const navigate = useNavigate()

    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true)
            const token = await getToken()
            const { data } = await axios.get(`${backendUrl}/api/analytics`, { headers: { token } })

            if (data.success) {
                setAnalytics(data.analytics)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setLoading(false)
        }
    }, [backendUrl, getToken])

    useEffect(() => {
        fetchAnalytics()
    }, [fetchAnalytics])

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

    if (loading) {
        return (
            <div className='mx-4 lg:mx-44 mt-14 min-h-[60vh] flex items-center justify-center'>
                <div className='border-4 border-violet-600 rounded-full h-12 w-12 border-t-transparent animate-spin' />
            </div>
        )
    }

    if (!analytics) return null

    const stats = [
        {
            label: 'Credits Remaining',
            value: analytics.creditsRemaining,
            accent: 'bg-blue-50',
            icon: <img className='w-5' src={assets.credit_icon} alt='' />,
        },
        {
            label: 'Images Processed',
            value: analytics.imagesProcessed,
            accent: 'bg-violet-50',
            icon: <span className='text-violet-600 text-lg'>🖼️</span>,
        },
        {
            label: 'Credits Used',
            value: analytics.creditsUsed,
            accent: 'bg-orange-50',
            icon: <span className='text-orange-500 text-lg'>⚡</span>,
        },
        {
            label: 'Money Spent',
            value: `₹${analytics.moneySpent}`,
            accent: 'bg-green-50',
            icon: <span className='text-green-600 text-lg'>₹</span>,
        },
        {
            label: 'Member Since',
            value: formatDate(analytics.memberSince),
            accent: 'bg-fuchsia-50',
            icon: <span className='text-fuchsia-600 text-lg'>📅</span>,
        },
    ]

    return (
        <div className='mx-4 lg:mx-44 mt-14 mb-16 min-h-[75vh]'>
            <div className='flex flex-wrap items-center justify-between gap-4 mb-8'>
                <div>
                    <h1 className='text-2xl md:text-3xl font-semibold bg-gradient-to-r from-gray-900 to-gray-400 bg-clip-text text-transparent'>
                        Processing Analytics
                    </h1>
                    <p className='text-sm text-gray-500 mt-1'>Your usage overview and trends</p>
                </div>
                <div className='flex gap-3'>
                    <button
                        onClick={() => navigate('/history')}
                        className='px-5 py-2 text-sm text-violet-600 border border-violet-600 rounded-full hover:scale-105 transition-all duration-300 cursor-pointer'
                    >
                        View History
                    </button>
                    <button
                        onClick={() => navigate('/buy')}
                        className='px-5 py-2 text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-500 rounded-full hover:scale-105 transition-all duration-300 cursor-pointer'
                    >
                        Buy Credits
                    </button>
                </div>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8'>
                {stats.map((stat) => (
                    <StatCard key={stat.label} {...stat} />
                ))}
            </div>

            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10'>
                <AnalyticsChart
                    title='Images Processed / Month'
                    data={analytics.charts.imagesPerMonth}
                    color='#7c3aed'
                    valueLabel='Images'
                />
                <AnalyticsChart
                    title='Credits Used / Month'
                    data={analytics.charts.creditsPerMonth}
                    color='#db2777'
                    valueLabel='Credits'
                />
            </div>

            <div className='flex items-center justify-between mb-5'>
                <h2 className='text-lg font-semibold text-gray-700'>Recent Processed Images</h2>
                <button
                    onClick={() => navigate('/history')}
                    className='text-sm text-violet-600 hover:underline cursor-pointer'
                >
                    View All
                </button>
            </div>

            {analytics.recentHistory.length === 0 ? (
                <div className='bg-white rounded-lg px-8 py-12 drop-shadow-sm text-center'>
                    <p className='text-gray-500'>No processed images yet.</p>
                </div>
            ) : (
                <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4'>
                    {analytics.recentHistory.map((item) => (
                        <div key={item._id} className='bg-white rounded-lg p-2 drop-shadow-sm border border-gray-100'>
                            <div className='bg-layer rounded-md overflow-hidden aspect-square'>
                                <img
                                    src={item.processedImage}
                                    alt='Processed'
                                    className='w-full h-full object-cover'
                                />
                            </div>
                            <p className='text-xs text-gray-400 mt-1.5 text-center'>
                                {formatDate(item.createdAt)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Dashboard
