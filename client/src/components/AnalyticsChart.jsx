import React from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

const AnalyticsChart = ({ title, data, color, valueLabel }) => {
    return (
        <div className='bg-white rounded-lg p-5 drop-shadow-sm border border-gray-100'>
            <h3 className='text-sm font-semibold text-gray-700 mb-4'>{title}</h3>
            {data.every((d) => d.value === 0) ? (
                <div className='h-52 flex items-center justify-center text-sm text-gray-400'>
                    No data for this period
                </div>
            ) : (
                <ResponsiveContainer width='100%' height={220}>
                    <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis dataKey='label' tick={{ fontSize: 11, fill: '#9ca3af' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                        <Tooltip
                            formatter={(value) => [value, valueLabel]}
                            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                        />
                        <Bar dataKey='value' fill={color} radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}

export default AnalyticsChart
