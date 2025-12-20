import { ServiceOrder, ServiceStatus, ServiceType, PriorityLevel, CatalogItem } from '../types';
import { MOCK_MATERIALS } from '../constants';

// We now fetch from the relative API path provided by our server.js
const API_BASE = '/api';

export const getServices = async (): Promise<ServiceOrder[]> => {
  try {
    const response = await fetch(`${API_BASE}/services`);
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch services", error);
    return [];
  }
};

export const getServiceById = async (id: string): Promise<ServiceOrder | undefined> => {
  try {
    const response = await fetch(`${API_BASE}/services/${id}`);
    if (!response.ok) return undefined;
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch service", error);
    return undefined;
  }
};

export const saveService = async (service: ServiceOrder): Promise<void> => {
  try {
    await fetch(`${API_BASE}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(service)
    });
  } catch (error) {
    console.error("Failed to save service", error);
  }
};

export const deleteService = async (id: string): Promise<void> => {
  try {
    await fetch(`${API_BASE}/services/${id}`, {
      method: 'DELETE'
    });
  } catch (error) {
    console.error("Failed to delete service", error);
  }
};

export const createNewService = async (data: Partial<ServiceOrder>): Promise<ServiceOrder> => {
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
  
  await saveService(newService);
  return newService;
};

// Catalog Functions
export const getCatalog = async (): Promise<CatalogItem[]> => {
  try {
    const response = await fetch(`${API_BASE}/catalog`);
    let data = await response.json();
    
    // If empty, initialize with defaults
    if (!data || data.length === 0) {
      const initial: CatalogItem[] = MOCK_MATERIALS.map(m => ({
        ...m,
        available: true
      }));
      
      const initResponse = await fetch(`${API_BASE}/catalog/init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initial)
      });
      data = await initResponse.json();
    }
    return data;
  } catch (error) {
    console.error("Failed to get catalog", error);
    return [];
  }
};

export const updateCatalogItem = async (item: CatalogItem): Promise<void> => {
  try {
    await fetch(`${API_BASE}/catalog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
  } catch (error) {
    console.error("Failed to update catalog item", error);
  }
};