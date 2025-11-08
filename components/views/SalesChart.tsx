import React from 'react';

const SalesChart: React.FC<{ data: any[] }> = ({ data }) => {

  const processData = (rawData: any[]) => {
    if (!rawData || rawData.length === 0) return [];

    const salesByDate: { [key: string]: { total: number; count: number } } = {};

    rawData.forEach(sale => {
        // Ensure the date and amount are valid before processing
        if(sale && sale.date && sale.date._seconds && typeof sale.amount === 'number') {
            const date = new Date(sale.date._seconds * 1000).toISOString().split('T')[0];
            if (!salesByDate[date]) {
                salesByDate[date] = { total: 0, count: 0 };
            }
            salesByDate[date].total += sale.amount;
            salesByDate[date].count++;
        }
    });

    return Object.entries(salesByDate).map(([date, values]) => ({
        date,
        amount: values.total
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const chartData = processData(data);

  if (chartData.length === 0) {
    return <div className="flex items-center justify-center h-full text-gray-500">Pas de données de ventes disponibles.</div>;
  }
  
  const width = 500;
  const height = 200;
  const padding = 20;
  
  const maxAmount = Math.max(...chartData.map(d => d.amount), 0) || 1;
  
  const getX = (index: number) => {
    if (chartData.length === 1) {
        return padding;
    }
    return padding + (index / (chartData.length - 1)) * (width - padding * 2);
  };

  const getY = (amount: number) => {
    return height - padding - (amount / maxAmount) * (height - padding * 2);
  };

  const linePath = chartData.length > 1 ? chartData.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.amount)}`).join(' ') : '';

  const areaPath = chartData.length > 1 ? `${linePath} L ${getX(chartData.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z` : '';
  
  const yAxisLabels = [0, maxAmount / 2, maxAmount];
    
  const xAxisLabels = chartData.length > 2
    ? [chartData[0], chartData[Math.floor(chartData.length / 2)], chartData[chartData.length - 1]]
    : chartData;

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
      {chartData.map((d, i) => (
         <circle key={`point-${i}`} cx={getX(i)} cy={getY(d.amount)} r="3" fill="#facc15" stroke="#1f2937" strokeWidth="1"/>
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
           let index = chartData.findIndex(item => item.date === d.date);
           const date = new Date(d.date);
           date.setUTCHours(12);
           
           const formattedDate = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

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
