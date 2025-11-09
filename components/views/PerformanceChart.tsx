
import React from 'react';

interface PerformanceChartProps {
    data: { date: string; amount: number }[];
}

const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {

    if (!data || data.length === 0) return null;

    const width = 500;
    const height = 300;
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxAmount = Math.max(...data.map(d => d.amount), 0) || 1;

    const getX = (index: number) => {
        if (data.length === 1) {
            return padding.left + chartWidth / 2;
        }
        return padding.left + (index / (data.length - 1)) * chartWidth;
    };

    const getY = (amount: number) => {
        return height - padding.bottom - (amount / maxAmount) * chartHeight;
    };

    const formatYLabel = (label: number): string => {
        if (label >= 1_000_000) return `${(label / 1_000_000).toFixed(1)}M`;
        if (label >= 1_000) return `${Math.round(label / 1000)}k`;
        return Math.round(label).toString();
    };

    const yAxisLabels = Array.from({ length: 5 }, (_, i) => maxAmount / 4 * i).reverse();

    const formatDateLabel = (dateString: string) => {
        const date = new Date(dateString);
        date.setUTCHours(12);
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    };

    const linePath = data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.amount)}`)
        .join(' ');

    const areaPath = `${linePath} L ${getX(data.length - 1)} ${height - padding.bottom} L ${getX(0)} ${height - padding.bottom} Z`;

    return (
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            {yAxisLabels.map((label, i) => (
                <g key={i} className="text-gray-600">
                    <line
                        x1={padding.left}
                        x2={width - padding.right}
                        y1={getY(label)}
                        y2={getY(label)}
                        stroke="currentColor"
                        strokeWidth="0.5"
                        strokeDasharray="2,4"
                    />
                    <text
                        x={padding.left - 8}
                        y={getY(label) + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="currentColor"
                        className="text-gray-400"
                    >
                        ${formatYLabel(label)}
                    </text>
                </g>
            ))}

            {data.map((d, i) => {
                if (data.length > 10 && i % Math.floor(data.length / 10) !== 0) {
                    return null;
                }
                return (
                    <text
                        key={i}
                        x={getX(i)}
                        y={height - padding.bottom + 15}
                        textAnchor="middle"
                        fontSize="10"
                        fill="currentColor"
                        className="text-gray-400"
                    >
                        {formatDateLabel(d.date)}
                    </text>
                );
            })}
            
            <path d={areaPath} className="text-yellow-500/10" fill="currentColor">
                 <animate attributeName="opacity" from="0" to="1" dur="1s" fill="freeze" />
            </path>

            <path
                d={linePath}
                fill="none"
                strokeWidth="2"
                className="text-yellow-400"
                stroke="currentColor"
                style={{
                    strokeDasharray: 1000,
                    strokeDashoffset: 1000,
                    animation: 'dash 1s ease-out forwards',
                }}
            />

            {data.map((d, i) => (
                <g key={i}>
                   <title>{`Date: ${formatDateLabel(d.date)}, Montant: $${d.amount.toFixed(2)}`}</title>
                    <circle
                        cx={getX(i)}
                        cy={getY(d.amount)}
                        r="3"
                        fill="currentColor"
                        className="text-yellow-400"
                    >
                        <animate attributeName="r" from="0" to="3" dur="0.5s" fill="freeze" begin={`${i * 50}ms`} />
                    </circle>
                </g>
            ))}

            <style>{`
                @keyframes dash {
                    to {
                        stroke-dashoffset: 0;
                    }
                }
            `}</style>
        </svg>
    );
};

export default PerformanceChart;
