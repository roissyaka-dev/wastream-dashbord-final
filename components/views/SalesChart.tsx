import React from 'react';
import { SalesDataPoint } from '../../types';

interface SalesChartProps {
  data: SalesDataPoint[];
  timePeriod?: 'daily' | 'monthly';
}

const SalesChart: React.FC<SalesChartProps> = ({ data, timePeriod = 'daily' }) => {

  // CRITICAL FIX: Sanitize the data. The component was crashing when `sales` or `date`
  // properties were null or undefined in the data array. This filter ensures that
  // we only process valid data points, preventing the SVG rendering crash.
  const validData = (data || []).filter(d => d && d.date != null && typeof d.sales === 'number');

  if (validData.length === 0) {
    return <div className="flex items-center justify-center h-full text-gray-500">Pas de données de ventes disponibles.</div>;
  }
  
  const width = 500;
  const height = 200;
  const padding = 20;
  
  const maxSales = Math.max(...validData.map(d => d.sales), 0) || 1;
  
  const getX = (index: number) => {
    if (validData.length === 1) {
        return padding;
    }
    return padding + (index / (validData.length - 1)) * (width - padding * 2);
  };

  const getY = (sales: number) => {
    return height - padding - (sales / maxSales) * (height - padding * 2);
  };

  const linePath = validData.length > 1 ? validData.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.sales)}`).join(' ') : '';

  const areaPath = validData.length > 1 ? `${linePath} L ${getX(validData.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z` : '';
  
  const yAxisLabels = [0, maxSales / 2, maxSales];
    
  const xAxisLabels = validData.length > 2
    ? [validData[0], validData[Math.floor(validData.length / 2)], validData[validData.length - 1]]
    : validData;

  const formatLabel = (label: number): string => {
    if (label >= 1_000_000) return `${(label / 1_000_000).toFixed(1)}M`;
    if (label >= 1_000) return `${Math.round(label / 1000)}k`;
    return Math.round(label).toString();
  };


  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eab308" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {yAxisLabels.map(label => (
          <line
            key={`grid-${label}`}
            x1={padding}
            y1={getY(label)}
            x2={width-padding}
            y2={getY(label)}
            stroke="#374151"
            strokeWidth="0.5"
            strokeDasharray="3 3"
          />
      ))}

      {/* Area */}
      {areaPath && <path d={areaPath} fill="url(#areaGradient)" />}

      {/* Line */}
      {linePath && <path d={linePath} fill="none" stroke="#facc15" strokeWidth="2" />}

      {/* Points */}
      {validData.map((d, i) => (
         <circle key={`point-${i}`} cx={getX(i)} cy={getY(d.sales)} r="3" fill="#facc15" stroke="#1f2937" strokeWidth="1"/>
      ))}

      {/* Y-Axis Labels */}
      {yAxisLabels.map((label) => (
        <text
          key={`y-label-${label}`}
          x={padding - 5}
          y={getY(label) + 3}
          textAnchor="end"
          fontSize="10"
          fill="#9ca3af"
        >
          {formatLabel(label)}
        </text>
      ))}

      {/* X-Axis Labels */}
       {xAxisLabels.map((d, i) => {
           let index = validData.findIndex(item => item.date === d.date);
           const date = new Date(d.date);
           date.setUTCHours(12);
           
           const formattedDate = timePeriod === 'monthly'
              ? date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
              : date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

            return (
                <text
                    key={`x-label-${i}`}
                    x={getX(index)}
                    y={height - padding + 15}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#9ca3af"
                >
                    {formattedDate}
                </text>
            )
       })}

    </svg>
  );
};

export default SalesChart;
