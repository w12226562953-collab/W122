import React, { useState, useMemo } from 'react';
import { TireRecord, Vehicle } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { DollarSign, Wrench, Calendar, Filter } from 'lucide-react';

interface DashboardProps {
  vehicles: Vehicle[];
  records: TireRecord[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const Dashboard: React.FC<DashboardProps> = ({ vehicles, records }) => {
  const [selectedYear, setSelectedYear] = useState<string>('all');

  // Extract available years from records
  const availableYears = useMemo(() => {
    const years = new Set(records.map(r => new Date(r.date).getFullYear().toString()));
    return Array.from(years).sort().reverse();
  }, [records]);

  // Filter records based on selected year
  const displayedRecords = useMemo(() => {
    if (selectedYear === 'all') return records;
    return records.filter(r => new Date(r.date).getFullYear().toString() === selectedYear);
  }, [records, selectedYear]);
  
  // Calculate total cost
  const totalCost = displayedRecords.reduce((sum, record) => sum + record.price, 0);
  
  // Calculate cost per vehicle
  const costPerVehicle = vehicles.map(v => {
    const vRecords = displayedRecords.filter(r => r.vehicleId === v.id);
    const cost = vRecords.reduce((sum, r) => sum + r.price, 0);
    return {
      name: v.name,
      value: cost
    };
  }).filter(item => item.value > 0);

  // Prepare data for chronological spending (Monthly)
  // Group by Month (YYYY-MM)
  const spendingByMonthMap = new Map<string, number>();
  displayedRecords.forEach(r => {
    const date = new Date(r.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const current = spendingByMonthMap.get(key) || 0;
    spendingByMonthMap.set(key, current + r.price);
  });
  
  const spendingData = Array.from(spendingByMonthMap.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Prepare data for Annual spending (Yearly)
  const spendingByYearMap = new Map<string, number>();
  // For the annual chart, if we are filtering by year, it will only show one bar. 
  // This is expected behavior for "viewing that year's page".
  displayedRecords.forEach(r => {
    const date = new Date(r.date);
    const key = `${date.getFullYear()}`;
    const current = spendingByYearMap.get(key) || 0;
    spendingByYearMap.set(key, current + r.price);
  });

  const spendingYearData = Array.from(spendingByYearMap.entries())
    .map(([year, amount]) => ({ year, amount }))
    .sort((a, b) => a.year.localeCompare(b.year));

  return (
    <div className="space-y-6">
      {/* Year Filter */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 text-slate-600">
           <Filter size={20} />
           <span className="font-medium text-sm">篩選年份</span>
        </div>
        <div className="relative">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-blue-500 text-sm font-medium shadow-sm transition-colors cursor-pointer"
          >
            <option value="all">全部年份</option>
            {availableYears.map(year => (
              <option key={year} value={year}>{year} 年</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
            <Calendar size={16} />
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
               {selectedYear === 'all' ? '總花費金額' : `${selectedYear}年 總花費`}
            </p>
            <h3 className="text-2xl font-bold text-slate-800">${totalCost.toLocaleString()}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full">
            <Wrench size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              {selectedYear === 'all' ? '總更換次數' : `${selectedYear}年 更換次數`}
            </p>
            <h3 className="text-2xl font-bold text-slate-800">{displayedRecords.length} 次</h3>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Annual Spending Trend - Show only if viewing All or if data exists */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
             {selectedYear === 'all' ? '年度支出趨勢' : `${selectedYear}年 支出總計`}
          </h3>
          <div className="h-64">
             {spendingYearData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendingYearData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{fontSize: 12}} stroke="#64748b" />
                  <YAxis tick={{fontSize: 12}} stroke="#64748b" />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => `$${value.toLocaleString()}`}
                  />
                  <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} name="金額" />
                </BarChart>
              </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-slate-400">該年份尚無資料</div>
             )}
          </div>
        </div>

        {/* Cost Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            {selectedYear === 'all' ? '車輛花費佔比' : `${selectedYear}年 車輛花費佔比`}
          </h3>
          <div className="h-64">
            {costPerVehicle.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costPerVehicle}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {costPerVehicle.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-slate-400">該年份尚無資料</div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {costPerVehicle.map((entry, index) => (
              <div key={index} className="flex items-center text-xs text-slate-600">
                <div className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Spending Trend (Full Width) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
             {selectedYear === 'all' ? '月度支出趨勢 (全時期)' : `${selectedYear}年 月度支出趨勢`}
          </h3>
          <div className="h-64">
             {spendingData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={spendingData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{fontSize: 12}} 
                    stroke="#64748b" 
                    tickFormatter={(value) => selectedYear !== 'all' ? value.split('-')[1] + '月' : value}
                  />
                  <YAxis tick={{fontSize: 12}} stroke="#64748b" />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => `$${value.toLocaleString()}`}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} name="金額" />
                </BarChart>
              </ResponsiveContainer>
             ) : (
               <div className="h-full flex items-center justify-center text-slate-400">該年份尚無資料</div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
};