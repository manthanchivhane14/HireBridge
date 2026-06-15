import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import './JobMarketInsights.css';

/* ── Colour palette ── */
const PIE_COLORS = [
  '#7b2ff7', '#2575fc', '#10b981', '#f59e0b',
  '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899',
  '#84cc16', '#f97316',
];

/* ── Role classifier ── */
function classifyRole(title = '') {
  const t = title.toLowerCase();
  if (t.includes('react'))                          return 'React Developer';
  if (t.includes('angular') || t.includes('vue'))  return 'Frontend Developer';
  if (t.includes('frontend') || t.includes('front end') || t.includes('ui')) return 'Frontend Developer';
  if (t.includes('node') || t.includes('express')) return 'Node.js Developer';
  if (t.includes('java') && !t.includes('javascript')) return 'Java Developer';
  if (t.includes('python') || t.includes('django') || t.includes('flask')) return 'Python Developer';
  if (t.includes('backend') || t.includes('back end') || t.includes('api')) return 'Backend Developer';
  if (t.includes('full stack') || t.includes('fullstack')) return 'Full Stack Developer';
  if (t.includes('data') || t.includes('ml') || t.includes('ai') || t.includes('machine')) return 'Data / AI';
  if (t.includes('devops') || t.includes('cloud') || t.includes('aws') || t.includes('docker')) return 'DevOps / Cloud';
  if (t.includes('mobile') || t.includes('android') || t.includes('ios') || t.includes('flutter')) return 'Mobile Developer';
  if (t.includes('qa') || t.includes('test'))      return 'QA / Testing';
  if (t.includes('design') || t.includes('ux'))    return 'UI/UX Designer';
  return 'Other';
}

/* ── Custom tooltip for bar chart ── */
const CityTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="jmi-tooltip">
      <p className="jmi-tooltip__city">{label}</p>
      <p className="jmi-tooltip__count">{payload[0].value} jobs</p>
    </div>
  );
};

/* ── Custom tooltip for pie chart ── */
const RoleTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="jmi-tooltip">
      <p className="jmi-tooltip__city">{payload[0].name}</p>
      <p className="jmi-tooltip__count">{payload[0].value} jobs</p>
    </div>
  );
};

/* ── Custom pie label ── */
const renderPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.04) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
function JobMarketInsights({ jobs }) {
  /* ── City data ── */
  const cityData = useMemo(() => {
    const map = {};
    jobs.forEach(j => {
      if (!j.location) return;
      // Take only the first part before comma/dash for cleaner labels
      const city = j.location.split(/[,\-]/)[0].trim();
      if (city) map[city] = (map[city] || 0) + 1;
    });
    return Object.entries(map)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // top 8 cities
  }, [jobs]);

  /* ── Role data ── */
  const roleData = useMemo(() => {
    const map = {};
    jobs.forEach(j => {
      const role = classifyRole(j.title);
      map[role] = (map[role] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 9); // top 9 roles
  }, [jobs]);

  if (jobs.length === 0) return null;

  return (
    <section className="jmi-section" aria-label="Job Market Insights">
      <div className="jmi-header">
        <span className="jmi-header__icon">📊</span>
        <div>
          <h2 className="jmi-header__title">Job Market Insights</h2>
          <p className="jmi-header__sub">Based on {jobs.length} active listings</p>
        </div>
      </div>

      <div className="jmi-charts">

        {/* ── Bar chart: Jobs by City ── */}
        <div className="jmi-card">
          <h3 className="jmi-card__title">Jobs by City</h3>
          {cityData.length === 0 ? (
            <p className="jmi-empty">No location data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={cityData} margin={{ top: 8, right: 8, left: -20, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis
                  dataKey="city"
                  tick={{ fontSize: 11, fill: '#6b7280' }}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} allowDecimals={false} />
                <Tooltip content={<CityTooltip />} cursor={{ fill: 'rgba(123,47,247,0.06)' }} />
                <Bar dataKey="count" name="Jobs" radius={[6, 6, 0, 0]}>
                  {cityData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i % 2 === 0 ? '#7b2ff7' : '#2575fc'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ── Pie chart: Popular Job Roles ── */}
        <div className="jmi-card">
          <h3 className="jmi-card__title">Popular Job Roles</h3>
          {roleData.length === 0 ? (
            <p className="jmi-empty">No role data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={roleData}
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  dataKey="value"
                  labelLine={false}
                  label={renderPieLabel}
                >
                  {roleData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<RoleTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>
    </section>
  );
}

export default JobMarketInsights;
