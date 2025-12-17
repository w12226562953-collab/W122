import React, { useState, useEffect } from 'react';
import { Vehicle, TireRecord, VehicleType } from './types';
import { Dashboard } from './components/Dashboard';
import { VehicleCard } from './components/VehicleCard';
import { Plus, LayoutDashboard, CarFront, Gauge, Menu, X } from 'lucide-react';

const LOCAL_STORAGE_KEY_VEHICLES = 'tiretrack_vehicles';
const LOCAL_STORAGE_KEY_RECORDS = 'tiretrack_records';

const App: React.FC = () => {
  // --- State ---
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [records, setRecords] = useState<TireRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'vehicles'>('dashboard');
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // New Vehicle Form State
  const [newVehicle, setNewVehicle] = useState<Partial<Vehicle>>({
    type: VehicleType.CONTAINER,
    vehicleNumber: '',
    year: new Date().getFullYear(),
    currentOdometer: 0,
    name: ''
  });

  // --- Effects ---
  useEffect(() => {
    const savedVehicles = localStorage.getItem(LOCAL_STORAGE_KEY_VEHICLES);
    const savedRecords = localStorage.getItem(LOCAL_STORAGE_KEY_RECORDS);
    
    if (savedVehicles) setVehicles(JSON.parse(savedVehicles));
    if (savedRecords) setRecords(JSON.parse(savedRecords));
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_VEHICLES, JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_RECORDS, JSON.stringify(records));
  }, [records]);

  // --- Handlers ---
  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicle.name || !newVehicle.vehicleNumber) return;

    const vehicle: Vehicle = {
      id: crypto.randomUUID(),
      name: newVehicle.name!,
      vehicleNumber: newVehicle.vehicleNumber!,
      year: newVehicle.year || new Date().getFullYear(),
      type: newVehicle.type || VehicleType.CONTAINER,
      currentOdometer: newVehicle.currentOdometer || 0
    };

    setVehicles([...vehicles, vehicle]);
    setShowAddVehicleModal(false);
    setNewVehicle({ type: VehicleType.CONTAINER, vehicleNumber: '', year: new Date().getFullYear(), currentOdometer: 0, name: '' });
  };

  const handleAddRecord = (newRecordData: Omit<TireRecord, 'id'>) => {
    const record: TireRecord = {
      id: crypto.randomUUID(),
      ...newRecordData
    };
    setRecords([record, ...records]);
  };

  const handleUpdateVehicle = (updatedVehicle: Vehicle) => {
    setVehicles(vehicles.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
  };

  // --- Components ---
  const AddVehicleModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800">新增車輛</h3>
          <button onClick={() => setShowAddVehicleModal(false)} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleAddVehicle} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">車輛暱稱</label>
            <input 
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="例如: 1號吊車"
              value={newVehicle.name}
              onChange={e => setNewVehicle({...newVehicle, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">種類</label>
              <select 
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none"
                value={newVehicle.type}
                onChange={e => setNewVehicle({...newVehicle, type: e.target.value as VehicleType})}
              >
                {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">年份</label>
              <input 
                type="number"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={newVehicle.year}
                onChange={e => setNewVehicle({...newVehicle, year: Number(e.target.value)})}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">車輛編號</label>
            <input 
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="例如: KKA-1234 或 編號 001"
              value={newVehicle.vehicleNumber}
              onChange={e => setNewVehicle({...newVehicle, vehicleNumber: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">目前里程 (km)</label>
            <input 
              type="number"
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={newVehicle.currentOdometer}
              onChange={e => setNewVehicle({...newVehicle, currentOdometer: Number(e.target.value)})}
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors mt-2">
            新增車輛
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-30 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Gauge className="text-blue-600" />
          <h1 className="font-bold text-lg">TireTrack AI</h1>
        </div>
        <button onClick={() => setShowAddVehicleModal(true)} className="p-2 bg-slate-100 rounded-full text-slate-600">
          <Plus size={20} />
        </button>
      </div>

      <div className="flex">
        {/* Sidebar (Desktop) */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0 p-4">
          <div className="flex items-center gap-3 px-2 mb-8 mt-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Gauge className="text-white" size={24} />
            </div>
            <h1 className="font-bold text-xl tracking-tight">TireTrack AI</h1>
          </div>
          
          <nav className="flex-1 space-y-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <LayoutDashboard size={20} />
              儀表板
            </button>
            <button 
              onClick={() => setActiveTab('vehicles')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'vehicles' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <CarFront size={20} />
              我的車庫
              <span className="ml-auto bg-slate-100 text-slate-600 text-xs py-0.5 px-2 rounded-full">{vehicles.length}</span>
            </button>
          </nav>

          <button 
            onClick={() => setShowAddVehicleModal(true)}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white px-4 py-3 rounded-xl font-medium transition-colors mt-auto"
          >
            <Plus size={18} /> 新增車輛
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' ? (
             <div className="space-y-6">
               <div className="mb-6">
                 <h2 className="text-2xl font-bold text-slate-800">統計概覽</h2>
                 <p className="text-slate-500">檢視所有車輛的輪胎消耗與維護成本</p>
               </div>
               <Dashboard vehicles={vehicles} records={records} />
             </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">我的車庫</h2>
                  <p className="text-slate-500">管理車輛與詳細維修紀錄</p>
                </div>
              </div>

              {vehicles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-slate-300 text-center">
                  <div className="p-4 bg-slate-50 rounded-full mb-4">
                    <CarFront className="text-slate-400" size={48} />
                  </div>
                  <h3 className="text-lg font-medium text-slate-700 mb-2">尚無車輛</h3>
                  <p className="text-slate-500 mb-6 max-w-xs">開始追蹤您的第一台愛車，紀錄輪胎更換歷程與花費。</p>
                  <button 
                    onClick={() => setShowAddVehicleModal(true)}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    立即新增
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {vehicles.map(vehicle => (
                    <VehicleCard 
                      key={vehicle.id} 
                      vehicle={vehicle} 
                      records={records}
                      onAddRecord={handleAddRecord}
                      onUpdateVehicle={handleUpdateVehicle}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-2 z-30 flex justify-around items-center">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-medium mt-1">統計</span>
        </button>
        <button 
          onClick={() => setActiveTab('vehicles')}
          className={`flex flex-col items-center p-2 rounded-lg ${activeTab === 'vehicles' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <CarFront size={24} />
          <span className="text-[10px] font-medium mt-1">車庫</span>
        </button>
      </div>

      {/* Modals */}
      {showAddVehicleModal && <AddVehicleModal />}
    </div>
  );
};

export default App;