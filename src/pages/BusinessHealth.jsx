// src/pages/BusinessHealth.jsx
import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HeartPulse, TrendingUp, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { getHealthData } from '../services/healthService';

export default function BusinessHealth() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const healthResult = await getHealthData();
        setData(healthResult);
      } catch (error) {
        console.error("Failed to load health data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading || !data) {
    return (
      <div className="flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-[#F5F7FA]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#16A34A]"></div>
      </div>
    );
  }

  // Calculate SVG stroke offset for the gauge
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (data.currentScore / 100) * circumference;

  return (
    <div className="p-6 md:p-8 bg-[#F5F7FA] min-h-[calc(100vh-4rem)] font-['Inter']">
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          <HeartPulse size={28} className="text-[#16A34A]" />
          Business Health
        </h1>
        <p className="text-gray-500 mt-1 text-sm">AI-driven diagnostics and actionable recommendations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* The Health Gauge */}
        <div className="bg-white rounded-[20px] p-8 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 flex flex-col items-center justify-center relative">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 absolute top-6 left-6">Overall Score</h2>
          
          <div className="relative flex items-center justify-center mt-6">
            <svg className="transform -rotate-90 w-48 h-48">
              <circle cx="96" cy="96" r={radius} stroke="#F3F4F6" strokeWidth="12" fill="transparent" />
              <circle 
                cx="96" cy="96" r={radius} 
                stroke="#16A34A" 
                strokeWidth="12" 
                fill="transparent" 
                strokeDasharray={circumference} 
                strokeDashoffset={strokeDashoffset} 
                strokeLinecap="round" 
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-black text-gray-900">{data.currentScore}</span>
              <span className="text-sm font-medium text-[#16A34A]">{data.status}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-4">Last updated: {data.lastUpdated}</p>
        </div>

        {/* The Trend Chart */}
        <div className="bg-white rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">6-Month Trend</h2>
            <div className="flex items-center gap-1 text-[#16A34A] text-sm font-medium">
              <TrendingUp size={16} /> +16 points
            </div>
          </div>
          <div className="flex-1 w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} dy={10} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Line type="monotone" dataKey="score" stroke="#16A34A" strokeWidth={3} dot={{r: 4, fill: '#16A34A', strokeWidth: 0}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Metric Breakdowns */}
        <div className="bg-white rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-6">Core Metrics</h2>
          <div className="space-y-5">
            {data.metrics.map((metric, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{metric.name}</span>
                  <span className="font-bold text-gray-900">{metric.score}/100</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${metric.score > 80 ? 'bg-[#16A34A]' : metric.score > 60 ? 'bg-[#F59E0B]' : 'bg-[#DC2626]'}`} 
                    style={{ width: `${metric.score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="lg:col-span-2 bg-white rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-gray-50">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-6">AI Recommendations</h2>
          <div className="space-y-4">
            {data.recommendations.map((rec) => (
              <div key={rec.id} className={`p-4 rounded-xl flex gap-4 items-start border ${
                rec.type === 'warning' ? 'bg-amber-50 border-amber-100' :
                rec.type === 'success' ? 'bg-green-50 border-green-100' :
                'bg-blue-50 border-blue-100'
              }`}>
                <div className="mt-0.5">
                  {rec.type === 'warning' ? <AlertTriangle size={20} className="text-amber-600" /> :
                   rec.type === 'success' ? <CheckCircle size={20} className="text-green-600" /> :
                   <Info size={20} className="text-blue-600" />}
                </div>
                <div>
                  <h3 className={`font-semibold text-sm ${
                    rec.type === 'warning' ? 'text-amber-900' :
                    rec.type === 'success' ? 'text-green-900' :
                    'text-blue-900'
                  }`}>{rec.title}</h3>
                  <p className={`text-sm mt-1 leading-relaxed ${
                    rec.type === 'warning' ? 'text-amber-800' :
                    rec.type === 'success' ? 'text-green-800' :
                    'text-blue-800'
                  }`}>{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}