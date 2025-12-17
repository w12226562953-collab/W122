import React, { useState } from 'react';
import { TirePosition, TireRecord, TPMSStatus, ReplacementReason, InstalledTireStatus } from '../types';
import { Save, X } from 'lucide-react';

interface RecordFormProps {
  vehicleId: string;
  onSave: (record: Omit<TireRecord, 'id'>) => void;
  onCancel: () => void;
}

export const RecordForm: React.FC<RecordFormProps> = ({ vehicleId, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    odometer: '',
    brand: '',
    model: '',
    price: '',
    position: TirePosition.ALL,
    notes: '',
    // New fields defaults
    tpms: TPMSStatus.HAS,
    reason: ReplacementReason.WEAR,
    newTireId: '',
    oldTireId: '',
    installedStatus: InstalledTireStatus.NEW,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      vehicleId,
      date: formData.date,
      odometer: Number(formData.odometer),
      brand: formData.brand,
      model: formData.model,
      price: Number(formData.price),
      position: formData.position as TirePosition,
      notes: formData.notes,
      tpms: formData.tpms as TPMSStatus,
      reason: formData.reason as ReplacementReason,
      newTireId: formData.newTireId,
      oldTireId: formData.oldTireId,
      installedStatus: formData.installedStatus as InstalledTireStatus,
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Basic Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">更換日期</label>
          <input
            type="date"
            name="date"
            required
            value={formData.date}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">里程數 (km)</label>
          <input
            type="number"
            name="odometer"
            required
            placeholder="例如: 50000"
            value={formData.odometer}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Tire Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">輪胎品牌</label>
          <input
            type="text"
            name="brand"
            required
            placeholder="例如: Michelin"
            value={formData.brand}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">輪胎型號</label>
          <input
            type="text"
            name="model"
            required
            placeholder="例如: PS4"
            value={formData.model}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* IDs */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">新輪胎編號</label>
          <input
            type="text"
            name="newTireId"
            placeholder="輸入編號"
            value={formData.newTireId}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">舊輪胎編號</label>
          <input
            type="text"
            name="oldTireId"
            placeholder="輸入編號"
            value={formData.oldTireId}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Details 1 */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">更換位置</label>
          <select
            name="position"
            value={formData.position}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(TirePosition).map((pos) => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>
        </div>
         <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">換上輪胎狀態</label>
          <select
            name="installedStatus"
            value={formData.installedStatus}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(InstalledTireStatus).map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Details 2 */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">更換原因</label>
          <select
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(ReplacementReason).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">胎壓偵測器</label>
          <select
            name="tpms"
            value={formData.tpms}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.values(TPMSStatus).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">價格 (NT$)</label>
          <input
            type="number"
            name="price"
            required
            placeholder="4500"
            value={formData.price}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">備註 (選填)</label>
        <textarea
          name="notes"
          rows={2}
          value={formData.notes}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        ></textarea>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
        >
          <X size={16} /> 取消
        </button>
        <button
          type="submit"
          className="flex-1 flex items-center justify-center gap-2 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
        >
          <Save size={16} /> 儲存紀錄
        </button>
      </div>
    </form>
  );
};