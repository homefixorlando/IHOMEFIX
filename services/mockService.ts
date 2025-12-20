import { ServiceOrder, ServiceStatus, ServiceType, PriorityLevel, CatalogItem, ServiceCategory } from '../types';
import { MOCK_MATERIALS } from '../constants';

const STORAGE_KEY = 'ihomefix_services_v1';
const CATALOG_KEY = 'ihomefix_catalog_v1';

const INITIAL_DATA: ServiceOrder[] = [
  {
    id: 'OS-1024',
    category: 'HVAC',
    createdAt: new Date().toISOString(),
    scheduledFor: new Date().toISOString(),
    customer: {
      name: 'Maria Rodrigues',
      address: '1200 Universal Blvd, Orlando, FL',
      phone: '(407) 555-0123',
      email: 'maria@example.com'
    },
    type: ServiceType.REPAIR,
    priority: PriorityLevel.HIGH,
    notes: 'Ar condicionado não está gelando. Fazendo barulho estranho.',
    status: ServiceStatus.PENDING,
    materials: [],
    costs: { labor: 0, travel: 0, taxRate: 6.5 }
  },
  {
    id: 'OS-1025',
    category: 'HVAC',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    scheduledFor: new Date(Date.now() + 3600000).toISOString(),
    customer: {
      name: 'Complexo Residencial Vista',
      address: '8500 International Dr, Orlando, FL',
      phone: '(407) 555-9988',
      email: 'manager@vista.com'
    },
    type: ServiceType.MAINTENANCE,
    priority: PriorityLevel.MEDIUM,
    notes: 'Manutenção preventiva trimestral. 3 Unidades no telhado.',
    status: ServiceStatus.DISPATCHED,
    technicianName: 'José Luiz',
    dispatchTime: new Date().toISOString(),
    materials: [],
    costs: { labor: 0, travel: 45.00, taxRate: 6.5 }
  }
];

export const getServices = (): ServiceOrder[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    return INITIAL_DATA;
  }
  return JSON.parse(stored);
};

export const getServiceById = (id: string): ServiceOrder | undefined => {
  const services = getServices();
  return services.find(s => s.id === id);
};

export const saveService = (service: ServiceOrder): void => {
  const services = getServices();
  const index = services.findIndex(s => s.id === service.id);
  if (index >= 0) {
    services[index] = service;
  } else {
    services.push(service);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
};

export const deleteService = (id: string): void => {
  const services = getServices();
  const filteredServices = services.filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredServices));
};

export const createNewService = (data: Partial<ServiceOrder>): ServiceOrder => {
  const newService: ServiceOrder = {
    id: `OS-${Math.floor(1000 + Math.random() * 9000)}`,
    category: data.category || 'HVAC',
    createdAt: new Date().toISOString(),
    scheduledFor: data.scheduledFor || new Date().toISOString(),
    customer: data.customer!,
    type: data.type || ServiceType.REPAIR,
    priority: data.priority || PriorityLevel.MEDIUM,
    notes: data.notes || '',
    targetEquipment: data.targetEquipment,
    locationDetail: data.locationDetail,
    status: ServiceStatus.PENDING,
    materials: [],
    costs: { labor: 0, travel: 0, taxRate: 6.5 },
    ...data
  };
  saveService(newService);
  return newService;
};

// --- Catalog Functions (Persistent Database Logic) ---

export const getCatalog = (): CatalogItem[] => {
  try {
    const stored = localStorage.getItem(CATALOG_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Safety check: ensure it is an array and has items
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Error loading catalog", e);
  }

  // First time load or empty storage: Initialize from constants
  const initial: CatalogItem[] = MOCK_MATERIALS.map(m => ({
    ...m,
    available: true
  }));
  localStorage.setItem(CATALOG_KEY, JSON.stringify(initial));
  return initial;
};

export const updateCatalogItem = (item: CatalogItem): void => {
  const items = getCatalog();
  const index = items.findIndex(i => i.id === item.id);
  
  if (index >= 0) {
    items[index] = item;
    localStorage.setItem(CATALOG_KEY, JSON.stringify(items));
  }
};

export const addCatalogItem = (item: Omit<CatalogItem, 'id'>): CatalogItem => {
  // 1. Load current database state
  const items = getCatalog();
  
  // 2. Create new record
  const newItem: CatalogItem = {
    ...item,
    id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`, // Robust Unique ID
    available: true
  };
  
  // 3. Append to memory
  items.push(newItem);
  
  // 4. Persist to database (localStorage)
  localStorage.setItem(CATALOG_KEY, JSON.stringify(items));
  
  return newItem;
};
