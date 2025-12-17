import React, { useState } from 'react';
import { Vehicle, TireRecord, VehicleType, ReplacementReason } from '../types';
import { Car, Truck, Plus, History, ChevronDown, ChevronUp, Construction, AlertCircle, RefreshCw } from 'lucide-react';
import { RecordForm } from './RecordForm';

interface VehicleCardProps {
  vehicle: Vehicle;
  records: TireRecord[];
  onAddRecord: (record: Omit<TireRecord, 'id'>) => void;
  onUpdateVehicle: (updatedVehicle: Vehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ 
  vehicle, 
  records, 
  onAddRecord,
  onUpdateVehicle
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const vehicleRecords = records
    .filter(r => r.vehicleId === vehicle.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getIcon = () => {
    switch (vehicle.type) {
      case VehicleType.CONTAINER: return <Truck size={24} />;
      case VehicleType.TRAILER: return <Truck size={24} />;
      case VehicleType.SUCTION: return <Truck size={24} />;
      case VehicleType.CRANE: return <Construction size={24} />;
      case VehicleType.AERIAL: return <Construction size={24} />;
      case VehicleType.PICKUP_GOV: return <Car size={24} />;
      case VehicleType.CC_GOV: return <Car size={24} />;
      default: return <Car size={24} />;
    }
  };

  const handleSaveRecord = (record: Omit<TireRecord, 'id'>) => {
    onAddRecord(record);
    // Update vehicle odometer if new record is higher
    if (record.odometer > vehicle.currentOdometer) {
      onUpdateVehicle({
        ...vehicle,
        currentOdometer: record.odometer
      });
    }
    setIsAdding(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md">
      {/* Header */}
      <div className="p-5 flex items-start justify-between">
        <div className="flex gap-4">
          <div className="p-3 bg-slate-100 text-slate-600 rounded-lg h-fit">
            {getIcon()}
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800">{vehicle.name}</h3>
            <p className="text-sm text-slate-500">編號: {vehicle.vehicleNumber} ({vehicle.year})</p>
            <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
              里程: {vehicle.currentOdometer.toLocaleString()} km
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {vehicle.type}
            </div>
          </div>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-slate-400 hover:text-slate-600 p-1"
        >
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-4">
          
          {/* Action Bar */}
          <div className="flex gap-2 mb-4">
             <button
              onClick={() => setIsAdding(true)}
              disabled={isAdding}
              className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={16} /> 新增紀錄
            </button>
          </div>

          {/* Form */}
          {isAdding && (
            <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <RecordForm 
                vehicleId={vehicle.id}
                onSave={handleSaveRecord}
                onCancel={() => setIsAdding(false)}
              />
            </div>
          )}

          {/* History List */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <History size={14} /> 歷史紀錄
            </h4>
            
            {vehicleRecords.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-4">尚無更換紀錄</p>
            ) : (
              <div className="space-y-3">
                {vehicleRecords.map((record) => (
                  <div key={record.id} className="flex flex-col p-4 bg-white border border-slate-100 rounded-lg shadow-sm hover:border-blue-200 transition-colors group">
                    {/* Top Row: Date, Odometer, Price */}
                    <div className="flex justify-between items-start mb-2 border-b border-slate-50 pb-2">
                       <div className="text-xs text-slate-500 font-mono">
                        {new Date(record.date).toLocaleDateString()} · {record.odometer.toLocaleString()} km
                      </div>
                      <div className="font-bold text-slate-800">${record.price.toLocaleString()}</div>
                    </div>

                    {/* Main Info: Position, Brand, Model, Reason */}
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                         <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-md font-medium">{record.position}</span>
                         <span className="font-semibold text-slate-700">{record.brand} {record.model}</span>
                      </div>
                      <div className="flex gap-2">
                         {record.reason === ReplacementReason.PUNCTURE && (
                           <span className="flex items-center gap-1 text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                             <AlertCircle size={10} /> 刺破
                           </span>
                         )}
                         {record.installedStatus && (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                              <RefreshCw size={10} /> {record.installedStatus}
                            </span>
                         )}
                      </div>
                    </div>

                    {/* Details Grid (IDs, TPMS) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1 gap-x-4 text-xs text-slate-500 mt-1 bg-slate-50 p-2 rounded">
                      <div>新胎: <span className="text-slate-700">{record.newTireId || '-'}</span></div>
                      <div>舊胎: <span className="text-slate-700">{record.oldTireId || '-'}</span></div>
                      <div>TPMS: <span className="text-slate-700">{record.tpms || '-'}</span></div>
                    </div>

                    {record.notes && <div className="mt-2 text-xs text-slate-400 italic">備註: {record.notes}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};