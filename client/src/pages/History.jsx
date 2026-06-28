import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContext'

const History = () => {
    const { backendUrl } = useContext(AppContext)
    const { getToken } = useAuth()

    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState(null)
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState({ totalPages: 1, total: 0 })

    const fetchHistory = useCallback(async () => {
        try {
            setLoading(true)
            const token = await getToken()
            const { data } = await axios.get(
                `${backendUrl}/api/history?page=${page}&limit=10`,
                { headers: { token } }
            )

            if (data.success) {
                setHistory(data.history)
                setPagination(data.pagination)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setLoading(false)
        }
    }, [backendUrl, getToken, page])

    useEffect(() => {
        fetchHistory()
    }, [fetchHistory])

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this history record?')) return

        try {
            setDeletingId(id)
            const token = await getToken()
            const { data } = await axios.delete(
                `${backendUrl}/api/history/${id}`,
                { headers: { token } }
            )

            if (data.success) {
                toast.success('History deleted')
                if (history.length === 1 && page > 1) {
                    setPage((p) => p - 1)
                } else {
                    fetchHistory()
                }
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        } finally {
            setDeletingId(null)
        }
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    if (loading) {
        return (
            <div className='mx-4 lg:mx-44 mt-14 min-h-[60vh] flex items-center justify-center'>
                <div className='border-4 border-violet-600 rounded-full h-12 w-12 border-t-transparent animate-spin' />
            </div>
        )
    }

    return (
        <div className='mx-4 lg:mx-44 mt-14 mb-16 min-h-[75vh]'>
            <div className='text-center mb-10'>
                <h1 className='text-2xl md:text-3xl lg:text-4xl font-semibold bg-gradient-to-r from-gray-900 to-gray-400 bg-clip-text text-transparent'>
                    Image History
                </h1>
                <p className='text-gray-500 mt-2 text-sm'>All your processed images in one place</p>
            </div>

            {history.length === 0 ? (
                <div className='bg-white rounded-lg px-8 py-16 drop-shadow-sm text-center'>
                    <p className='text-gray-500 text-lg'>No processed images yet.</p>
                </div>
            ) : (
                <>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        {history.map((item) => (
                            <div
                                key={item._id}
                                className='bg-white rounded-lg p-5 drop-shadow-sm border border-gray-100 hover:shadow-md transition-shadow'
                            >
                                <div className='grid grid-cols-2 gap-3 mb-4'>
                                    <div>
                                        <p className='text-xs font-semibold text-gray-500 mb-1.5'>Original</p>
                                        <img
                                            src={item.originalImage}
                                            alt='Original'
                                            className='w-full h-36 object-cover rounded-md border border-gray-200'
                                        />
                                    </div>
                                    <div>
                                        <p className='text-xs font-semibold text-gray-500 mb-1.5'>Processed</p>
                                        <div className='bg-layer rounded-md border border-gray-200 overflow-hidden h-36'>
                                            <img
                                                src={item.processedImage}
                                                alt='Processed'
                                                className='w-full h-36 object-cover'
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className='flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500 mb-4'>
                                    <span>{formatDate(item.createdAt)}</span>
                                    <span className='bg-violet-50 text-violet-600 px-3 py-0.5 rounded-full text-xs font-medium'>
                                        {item.creditsUsed} credit used
                                    </span>
                                </div>

                                <div className='flex gap-3'>
                                    <a
                                        href={item.processedImage}
                                        download={`processed-${item._id}.png`}
                                        className='flex-1 text-center px-4 py-2 text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-500 rounded-full hover:scale-105 transition-all duration-300'
                                    >
                                        Download
                                    </a>
                                    <button
                                        onClick={() => handleDelete(item._id)}
                                        disabled={deletingId === item._id}
                                        className='flex-1 px-4 py-2 text-sm text-red-600 border border-red-300 rounded-full hover:bg-red-50 transition-all duration-300 disabled:opacity-50 cursor-pointer'
                                    >
                                        {deletingId === item._id ? 'Deleting...' : 'Delete'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {pagination.totalPages > 1 && (
                        <div className='flex items-center justify-center gap-4 mt-10'>
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className='px-5 py-2 text-sm border border-gray-300 rounded-full hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                            >
                                Previous
                            </button>
                            <span className='text-sm text-gray-500'>
                                Page {page} of {pagination.totalPages}
                            </span>
                            <button
                                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                                disabled={page === pagination.totalPages}
                                className='px-5 py-2 text-sm border border-gray-300 rounded-full hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default History
