import { PieChart, Pie, Cell, Tooltip } from 'recharts';

const COLORS = ['#4f8cff', '#ff7c52'];

function formatCrore(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  return `₹${Number(num).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div style={{
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: '8px 14px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
        fontSize: 13,
      }}>
        <div style={{ color: item.payload.fill, fontWeight: 700 }}>{item.name}</div>
        <div style={{ color: '#1a2a3a', fontWeight: 600 }}>{formatCrore(item.value)}</div>
        <div style={{ color: '#6b7280' }}>{(item.payload.percent * 100).toFixed(1)}%</div>
      </div>
    );
  }
  return null;
}

function EmiGraph({ principal, interest }) {
  const total = principal + interest;
  const pieData = [
    { name: 'Principal', value: principal, percent: total ? principal / total : 0 },
    { name: 'Interest', value: interest, percent: total ? interest / total : 0 },
  ];

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 16,
      padding: '16px 8px 8px',
    }}>
      {/* Donut chart with center label */}
      <div style={{ position: 'relative', width: 200, height: 200 }}>
        <PieChart width={200} height={200}>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={3}
            startAngle={90}
            endAngle={-270}
          >
            {pieData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="none"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
        {/* Center text */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 500, lineHeight: 1.2 }}>Total</div>
          <div style={{ fontSize: 14, color: '#1a2a3a', fontWeight: 700, lineHeight: 1.3, whiteSpace: 'nowrap' }}>
            {formatCrore(total)}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 220 }}>
        {pieData.map((item, i) => (
          <div key={item.name} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: i === 0 ? '#eef4ff' : '#fff3ee',
            borderRadius: 8,
            padding: '8px 12px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                width: 10, height: 10, borderRadius: '50%',
                background: COLORS[i], display: 'inline-block', flexShrink: 0,
              }} />
              <span style={{ fontSize: 13, color: '#1a2a3a', fontWeight: 500 }}>{item.name}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS[i] }}>{formatCrore(item.value)}</div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>{(item.percent * 100).toFixed(1)}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EmiGraph;
