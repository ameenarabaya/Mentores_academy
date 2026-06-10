import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import type { ChartData } from '../../types';

interface TrackChartProps {
  data: ChartData[];
}

const TRACK_COLORS: Record<string, string> = {
  Trading: '#51CF66',
  AI: '#74C0FC',
  Cybersecurity: '#FFC078',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: ChartData;
  }>;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  const item = payload[0];
  return (
    <Box
      sx={{
        background: 'rgba(22, 37, 53, 0.95)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(116, 192, 252, 0.2)',
        borderRadius: '12px',
        px: 2,
        py: 1.5,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            bgcolor: item.payload.color,
          }}
        />
        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>
          {item.name}
        </Typography>
      </Box>
      <Typography variant="h6" sx={{ color: '#74C0FC', fontWeight: 700 }}>
        {item.value} Students
      </Typography>
    </Box>
  );
};

const renderCustomLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
}) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#fff"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={13}
      fontWeight={600}
      fontFamily="Inter, sans-serif"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomLegend = ({ payload }: { payload?: Array<{ value: string; color: string }> }) => {
  if (!payload) return null;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mt: 1, flexWrap: 'wrap' }}>
      {payload.map((entry) => (
        <Box key={entry.value} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '3px',
              bgcolor: entry.color,
            }}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {entry.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

const TrackChart: React.FC<TrackChartProps> = ({ data }) => {
  const chartData = data.map((item) => ({
    ...item,
    color: TRACK_COLORS[item.name] || item.color,
  }));

  const hasData = chartData.some((d) => d.value > 0);

  return (
    <Card
      className="animate-fade-in-up"
      sx={{ animationDelay: '500ms', height: '100%' }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}
        >
          Student Distribution by Track
        </Typography>

        {!hasData ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 300,
            }}
          >
            <Typography variant="body1" sx={{ color: 'text.disabled' }}>
              No data available yet
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="45%"
                innerRadius={70}
                outerRadius={120}
                paddingAngle={3}
                dataKey="value"
                animationBegin={200}
                animationDuration={800}
                labelLine={false}
                label={renderCustomLabel}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="transparent"
                    style={{
                      filter: `drop-shadow(0 0 6px ${entry.color}44)`,
                    }}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default TrackChart;
