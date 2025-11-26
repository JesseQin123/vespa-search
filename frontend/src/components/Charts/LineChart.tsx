import React from 'react';
import { ChartProps } from '../../types';

export const LineChart: React.FC<ChartProps> = ({ data }) => {
  const height = 220;
  const width = 800;
  const padding = 40;
  const maxY = 70;

  const getX = (index: number) => padding + (index * ((width - padding * 2) / (data.length - 1)));
  const getY = (value: number) => height - padding - (value / maxY) * (height - padding * 2);

  const pointsViews = data.map((d, i) => `${getX(i)},${getY(d.views)}`).join(' ');
  const pointsDownloads = data.map((d, i) => `${getX(i)},${getY(d.downloads)}`).join(' ');

  const areaViews = `${pointsViews} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;
  const areaDownloads = `${pointsDownloads} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full min-w-[600px]">
        {/* Grid Lines */}
        {[0, 20, 40, 60].map((val, i) => (
          <line
            key={i}
            x1={padding}
            y1={getY(val)}
            x2={width - padding}
            y2={getY(val)}
            stroke="#F3F4F6"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        {/* Y Labels */}
        {[0, 10, 20, 30, 40, 50, 60].map((val, i) => (
          <text key={i} x={10} y={getY(val) + 4} className="text-[10px] font-medium fill-gray-400">
            {val}
          </text>
        ))}

        {/* X Labels */}
        {data.map((d, i) => (
          <text
            key={i}
            x={getX(i)}
            y={height - 15}
            textAnchor="middle"
            className="text-[10px] font-medium fill-gray-400"
          >
            {d.date}
          </text>
        ))}

        <defs>
          {/* Purple Gradient (Views) */}
          <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </linearGradient>
          {/* Pink Gradient (Downloads) */}
          <linearGradient id="gradDownloads" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path d={areaViews} fill="url(#gradViews)" />
        <path d={areaDownloads} fill="url(#gradDownloads)" />

        <polyline
          points={pointsViews}
          fill="none"
          stroke="#818CF8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={pointsDownloads}
          fill="none"
          stroke="#F472B6"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data Points */}
        {data.map((d, i) => (
          <g key={i}>
            <circle
              cx={getX(i)}
              cy={getY(d.views)}
              r="4"
              fill="white"
              stroke="#818CF8"
              strokeWidth="2"
            />
            <circle
              cx={getX(i)}
              cy={getY(d.downloads)}
              r="4"
              fill="white"
              stroke="#F472B6"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>

      <div className="flex justify-center gap-8 mt-1">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <div className="w-2.5 h-2.5 border-2 border-[#818CF8] bg-[#E0E7FF] rounded-full"></div>
          Views
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <div className="w-2.5 h-2.5 border-2 border-[#F472B6] bg-[#FCE7F3] rounded-full"></div>
          Downloads
        </div>
      </div>
    </div>
  );
};
