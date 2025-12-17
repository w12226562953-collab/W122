export enum VehicleType {
  CONTAINER = '裝櫃車',
  CRANE = '吊車',
  AERIAL = '高空車',
  CC_GOV = 'CC公務車',
  PICKUP_GOV = '皮卡公務車',
  TRAILER = '拖車',
  SUCTION = '吸盤車',
}

export enum TirePosition {
  ALL = '全車',
  FL = '左前 (FL)',
  FR = '右前 (FR)',
  RL = '左後 (RL)',
  RR = '右後 (RR)',
  F_BOTH = '前輪一對',
  R_BOTH = '後輪一對',
}

export enum TPMSStatus {
  HAS = '有',
  NONE = '無',
}

export enum ReplacementReason {
  WEAR = '磨耗',
  PUNCTURE = '刺破',
}

export enum InstalledTireStatus {
  NEW = '新胎',
  USED_USABLE = '堪用胎',
}

export interface TireRecord {
  id: string;
  vehicleId: string;
  date: string;
  odometer: number;
  brand: string;
  model: string;
  price: number;
  position: TirePosition;
  notes?: string;
  
  // New Fields
  tpms?: TPMSStatus;
  reason?: ReplacementReason;
  newTireId?: string;
  oldTireId?: string;
  installedStatus?: InstalledTireStatus;
}

export interface Vehicle {
  id: string;
  name: string;
  vehicleNumber: string; // Replaces 'make', serves as the main ID/Plate number
  year: number;
  type: VehicleType;
  currentOdometer: number;
}