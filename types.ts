
export type ServiceCategory = 'HVAC' | 'Electric';

export enum ServiceType {
  // HVAC Types
  REPAIR = 'Reparo',
  INSTALLATION = 'Instalação',
  MAINTENANCE = 'Manutenção',
  PREVENTIVE = 'Preventiva',
  
  // Electric Types
  ELECTRICAL_REPAIR = 'Reparo Elétrico',
  PANEL_UPGRADE = 'Quadro de Distribuição',
  LIGHTING = 'Iluminação',
  OUTLET_SWITCH = 'Tomadas e Interruptores',
  
  // Shared / Other
  EMERGENCY = 'Emergência',
  INSPECTION = 'Inspeção Técnica'
}

export enum PriorityLevel {
  LOW = 'Baixa',
  MEDIUM = 'Média',
  HIGH = 'Alta',
  CRITICAL = 'Crítica'
}

export enum ServiceStatus {
  PENDING = 'Pendente',
  DISPATCHED = 'Em Deslocamento',
  IN_PROGRESS = 'Em Atendimento',
  COMPLETED = 'Concluído',
  CANCELED = 'Cancelado'
}

export interface Customer {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface Equipment {
  // Shared / HVAC
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  voltage: string;
  refrigerant?: string; // HVAC only

  // Electric Specific
  panelType?: string; // e.g., Main Breaker, Sub-panel
  amperage?: string; // e.g., 100A, 200A
  wiringType?: string; // e.g., Copper, Aluminum, Romex
  groundingStatus?: string; // e.g., Verified, Missing, Rod
  breakerManufacturer?: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

export interface Costs {
  labor: number;
  travel: number;
  taxRate: number; // percentage (0-100)
}

export interface Diagnosis {
  checklist: string[];
  notes: string;
  photos: string[]; // conceptual URLs
}

export interface ServiceOrder {
  id: string;
  category?: ServiceCategory; // New field to distinguish business line
  createdAt: string;
  scheduledFor: string;
  customer: Customer;
  type: ServiceType;
  priority: PriorityLevel;
  notes: string;
  status: ServiceStatus;
  
  // Specific Fields based on Category
  targetEquipment?: string; // For HVAC (e.g., "AC Suite Master")
  locationDetail?: string; // For Electric (e.g., "Kitchen Panel")
  
  // Technician Data
  technicianName?: string;
  dispatchTime?: string;
  arrivalTime?: string;
  completionTime?: string;
  
  // Technical Data
  customerReport?: string; // New field for Electric report
  equipment?: Equipment;
  diagnosis?: Diagnosis;
  materials: MaterialItem[];
  costs: Costs;
  
  // Closure
  paymentMethod?: 'Credit Card' | 'Cash' | 'Check' | 'Transfer';
  paymentStatus?: 'Paid' | 'Pending';
  customerSignatureUrl?: string; // Base64 Data URL
}
