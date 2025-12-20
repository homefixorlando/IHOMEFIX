import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getServiceById, saveService, getCatalog } from '../services/mockService';
import { ServiceOrder, ServiceStatus, MaterialItem, Equipment, Diagnosis, CatalogItem } from '../types';
import { 
  SYSTEM_TYPES, BRANDS, REFRIGERANTS, DIAGNOSTIC_CHECKLIST, 
  ELECTRICAL_CHECKLIST 
} from '../constants';

// We will handle the tab name dynamically inside the component
const BASE_TABS = ['Visão Geral', 'Equipamento', 'Diagnóstico', 'Custos', 'Relatório'];

const ServiceExecution: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Single source of truth: 'service'. All inputs update this state directly.
  const [service, setService] = useState<ServiceOrder | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  
  // Material Search State using Dynamic Catalog
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [materialSearch, setMaterialSearch] = useState('');

  // Signature State
  const [isSigning, setIsSigning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Photo Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load Service Data
  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        const data = await getServiceById(id);
        if (data) {
          setService(data);
        } else {
          navigate('/');
        }
      };
      fetchData();
    }
  }, [id, navigate]);

  // Load Catalog Data (whenever tab changes to Custos or on mount)
  useEffect(() => {
    setCatalogItems(getCatalog());
  }, [activeTab]);

  // Generic Save Handler
  const handleSave = async () => {
    if (!service) return;
    setIsSaving(true);
    await saveService(service);
    setTimeout(() => setIsSaving(false), 500);
  };

  // Status Update Handler - Saves state immediately
  const updateStatus = async (newStatus: ServiceStatus) => {
    if (!service) return;
    const updated = { ...service, status: newStatus };
    
    const now = new Date().toISOString();

    // Auto-timestamp logic
    if (newStatus === ServiceStatus.DISPATCHED && !updated.dispatchTime) {
      updated.dispatchTime = now;
    }
    if (newStatus === ServiceStatus.IN_PROGRESS && !updated.arrivalTime) {
      updated.arrivalTime = now;
    }
    if (newStatus === ServiceStatus.COMPLETED && !updated.completionTime) {
      updated.completionTime = now;
    }
    
    setService(updated);
    await saveService(updated);
  };

  // Helper: Calculate Duration between two ISO dates
  const calculateDuration = (start?: string, end?: string): string => {
    if (!start || !end) return '--';
    
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    
    if (isNaN(startTime) || isNaN(endTime)) return '--';
    
    const diffMs = Math.max(0, endTime - startTime);
    const diffMins = Math.floor(diffMs / 60000);
    
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes} min`;
  };

  // Generic updater for deep nested objects (Equipment, Diagnosis)
  const updateNestedField = (section: 'equipment' | 'diagnosis', field: string, value: any) => {
    if (!service) return;
    
    const currentSection = service[section] || {} as any;
    const updatedService = {
      ...service,
      [section]: { ...currentSection, [field]: value }
    };
    
    setService(updatedService);
  };

  // Photo Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && service) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const currentPhotos = service.diagnosis?.photos || [];
        updateNestedField('diagnosis', 'photos', [...currentPhotos, base64String]);
      };
      
      reader.readAsDataURL(file);
    }
    // Reset input value to allow selecting the same file again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    if (!service) return;
    const currentPhotos = service.diagnosis?.photos || [];
    const newPhotos = [...currentPhotos];
    newPhotos.splice(index, 1);
    updateNestedField('diagnosis', 'photos', newPhotos);
  };

  // Material Handlers
  const addMaterial = (item: CatalogItem) => {
    if (!service) return;
    // Map CatalogItem to MaterialItem (ensure clean ID and default qty)
    const newItem: MaterialItem = { 
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1 
    };
    
    const updatedMaterials = [...(service.materials || []), newItem];
    const updatedService = { ...service, materials: updatedMaterials };
    setService(updatedService);
    saveService(updatedService); // Explicit save for financial items
    setMaterialSearch('');
  };

  const removeMaterial = (index: number) => {
    if (!service) return;
    const updatedMaterials = [...service.materials];
    updatedMaterials.splice(index, 1);
    const updatedService = { ...service, materials: updatedMaterials };
    setService(updatedService);
    saveService(updatedService);
  };

  const updateMaterialPrice = (index: number, newPrice: number) => {
    if (!service) return;
    const updatedMaterials = [...service.materials];
    updatedMaterials[index] = { ...updatedMaterials[index], price: newPrice };
    const updatedService = { ...service, materials: updatedMaterials };
    setService(updatedService);
    // Saving immediately to persist price changes
    saveService(updatedService);
  };

  const updateCost = (field: 'labor' | 'travel', value: number) => {
     if (!service) return;
     const updatedService = { ...service, costs: { ...service.costs, [field]: value } };
     setService(updatedService);
     // Debounce could be added here, but explicit save works for now
  };

  const toggleChecklistItem = (item: string) => {
    if (!service) return;
    const currentList = service.diagnosis?.checklist || [];
    const newList = currentList.includes(item) 
      ? currentList.filter((i: string) => i !== item)
      : [...currentList, item];
    
    updateNestedField('diagnosis', 'checklist', newList);
  };

  const finalizeService = async () => {
    if (!service) return;
    
    // Robust Logic to handle potential undefined diagnosis
    const diagnosisData = service.diagnosis || { notes: '', checklist: [] };
    const hasNotes = diagnosisData.notes && diagnosisData.notes.trim().length > 0;
    const hasChecklist = diagnosisData.checklist && diagnosisData.checklist.length > 0;
    
    // 1. Validation: Must have at least notes OR checklist
    if (!hasNotes && !hasChecklist) {
      alert("Para finalizar, é necessário preencher o Diagnóstico ou marcar itens no Checklist.");
      setActiveTab(2); // Jump to Diagnosis tab
      return;
    }

    // 2. Validation: Signature Warning
    if (!service.customerSignatureUrl) {
      if(!window.confirm("Atenção: O cliente ainda não assinou. Deseja finalizar mesmo assim?")) {
        return;
      }
    }

    // 3. Execution Logic with Timestamp Safety
    const now = new Date().toISOString();
    const updatedService = { ...service, status: ServiceStatus.COMPLETED, completionTime: now };
    
    // Fallback: If technician forgot to click 'Start Route', set dispatchTime to now
    if (!updatedService.dispatchTime) {
       updatedService.dispatchTime = now;
    }
    // Fallback: If technician forgot to click 'Start Service', set arrivalTime to now
    if (!updatedService.arrivalTime) {
       updatedService.arrivalTime = now; 
    }

    setService(updatedService);
    await saveService(updatedService);
    
    // 4. Navigate
    navigate('/');
  };

  // --- Signature Logic ---
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getEventPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getEventPos(e, canvas);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getEventPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const saveSignature = async () => {
    const canvas = canvasRef.current;
    if (canvas && service) {
      const dataUrl = canvas.toDataURL('image/png');
      const updated = { ...service, customerSignatureUrl: dataUrl };
      setService(updated);
      await saveService(updated);
      setIsSigning(false);
    }
  };

  // Initialize Canvas when modal opens
  useEffect(() => {
    if (isSigning && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, [isSigning]);


  if (!service) return <div className="p-10 text-center">Carregando dados da OS...</div>;

  // Render Helpers
  const materialTotal = service.materials.reduce((acc, m) => acc + (m.price * (m.quantity || 1)), 0);
  const subtotal = materialTotal + service.costs.labor + service.costs.travel;
  const taxAmount = subtotal * (service.costs.taxRate / 100);
  const grandTotal = subtotal + taxAmount;
  const safeEquipment = service.equipment || {} as Equipment;
  const safeDiagnosis = service.diagnosis || { checklist: [], notes: '', photos: [] } as Diagnosis;
  const isElectric = service.category === 'Electric';
  const currentChecklist = isElectric ? ELECTRICAL_CHECKLIST : DIAGNOSTIC_CHECKLIST;
  
  // Dynamic Tabs
  const currentTabs = [...BASE_TABS];
  if (isElectric) {
    currentTabs[1] = 'Relato do Cliente';
  }

  // Duration Calculations
  const travelDuration = calculateDuration(service.dispatchTime, service.arrivalTime);
  const workDuration = calculateDuration(service.arrivalTime, service.completionTime || (service.status === ServiceStatus.IN_PROGRESS ? new Date().toISOString() : undefined));


  return (
    <div className="pb-20 md:pb-0 relative">
      {/* Hidden File Input for Photos */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handlePhotoUpload} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Signature Modal */}
      {isSigning && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Assinatura do Cliente</h3>
              <button onClick={() => setIsSigning(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <div className="p-4 bg-gray-50 flex-1">
              <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden touch-none">
                <canvas 
                  ref={canvasRef}
                  className="w-full h-64 block touch-none cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                ></canvas>
              </div>
              <p className="text-center text-xs text-gray-400 mt-2">Assine acima usando o dedo ou mouse</p>
            </div>
            <div className="p-4 border-t border-gray-100 flex gap-3">
              <button onClick={clearSignature} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium text-sm">
                Limpar
              </button>
              <button onClick={saveSignature} className="flex-1 bg-brand-blue text-white py-2 rounded-lg font-bold shadow hover:bg-blue-700 transition">
                Confirmar Assinatura
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <button onClick={() => navigate('/')}><i className="fa-solid fa-arrow-left"></i> Voltar</button>
            <span>/</span>
            <span>{service.id}</span>
             {isElectric ? (
              <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded border border-yellow-300 font-bold ml-2">ELÉTRICA</span>
            ) : (
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded border border-blue-300 font-bold ml-2">HVAC</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-800">{service.customer.name}</h1>
          <p className="text-gray-500 text-sm"><i className="fa-solid fa-location-dot mr-1"></i> {service.customer.address}</p>
        </div>
        <div className="flex items-center gap-2">
          {isSaving && <span className="text-sm text-green-600 font-medium animate-pulse">Salvo!</span>}
          
          <button onClick={handleSave} className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors shadow-sm">
            <i className="fa-solid fa-floppy-disk mr-2"></i> Salvar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-t-xl border-b border-gray-200 overflow-x-auto no-print">
        <div className="flex min-w-full md:min-w-0">
          {currentTabs.map((tab, idx) => (
            <button
              key={tab}
              onClick={() => setActiveTab(idx)}
              className={`flex-1 px-4 md:px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 focus:outline-none ${
                activeTab === idx 
                  ? 'border-brand-blue text-brand-blue bg-blue-50/50' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="hidden md:inline">{idx + 1}. </span>{tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-b-xl shadow-sm border border-gray-200 min-h-[500px]">
        
        {/* TAB 0: OVERVIEW & DISPATCH */}
        {activeTab === 0 && (
          <div className="p-6 space-y-8 animate-fade-in">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">Status Atual</p>
                <div className="text-xl font-bold text-blue-900 mt-1">{service.status}</div>
              </div>
              <div className="flex gap-2">
                {service.status === ServiceStatus.PENDING && (
                  <button onClick={() => updateStatus(ServiceStatus.DISPATCHED)} className="bg-brand-blue text-white px-4 py-2 rounded-lg font-bold shadow hover:bg-blue-700 transition">
                    <i className="fa-solid fa-truck-fast mr-2"></i> Iniciar Rota
                  </button>
                )}
                {service.status === ServiceStatus.DISPATCHED && (
                  <button onClick={() => updateStatus(ServiceStatus.IN_PROGRESS)} className="bg-brand-yellow text-gray-900 px-4 py-2 rounded-lg font-bold shadow hover:bg-yellow-400 transition">
                    <i className="fa-solid fa-user-clock mr-2"></i> Iniciar Atendimento
                  </button>
                )}
                {service.status === ServiceStatus.IN_PROGRESS && (
                   <span className="text-green-600 font-bold bg-white px-4 py-2 rounded border border-green-200 flex items-center">
                     <i className="fa-solid fa-circle-check mr-2"></i> Em andamento
                   </span>
                )}
                {service.status === ServiceStatus.COMPLETED && (
                   <span className="text-gray-600 font-bold bg-gray-100 px-4 py-2 rounded border border-gray-200 flex items-center">
                     <i className="fa-solid fa-lock mr-2"></i> Finalizado
                   </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Informações do Cliente</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-400 font-bold uppercase">Telefone</label>
                    <div className="flex items-center gap-2">
                      <a href={`tel:${service.customer.phone}`} className="text-lg text-brand-blue font-medium hover:underline">{service.customer.phone}</a>
                      <a href={`tel:${service.customer.phone}`} className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200">
                        <i className="fa-solid fa-phone"></i>
                      </a>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 font-bold uppercase">Endereço</label>
                    <div className="flex items-center gap-2">
                       <p className="text-gray-800">{service.customer.address}</p>
                       <a href={`https://maps.google.com/?q=${service.customer.address}`} target="_blank" rel="noreferrer" className="text-brand-blue hover:text-blue-800">
                         <i className="fa-solid fa-map-location-dot text-xl"></i>
                       </a>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 font-bold uppercase">Notas Iniciais</label>
                    <p className="text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-200 italic">
                      "{service.notes}"
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Detalhes de Tempo</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-gray-50 p-3 rounded-lg text-center">
                      <label className="text-xs text-gray-500 block mb-1">Saída</label>
                      <span className="font-mono font-bold text-gray-800 text-sm block">
                        {service.dispatchTime ? new Date(service.dispatchTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                      </span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg text-center">
                      <label className="text-xs text-gray-500 block mb-1">Chegada</label>
                      <span className="font-mono font-bold text-gray-800 text-sm block">
                        {service.arrivalTime ? new Date(service.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                      </span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg text-center">
                      <label className="text-xs text-gray-500 block mb-1">Fim</label>
                      <span className="font-mono font-bold text-gray-800 text-sm block">
                         {service.completionTime ? new Date(service.completionTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="border border-gray-100 p-2 rounded flex justify-between items-center">
                        <span className="text-xs text-gray-500">Tempo Desloc.</span>
                        <span className="font-bold text-gray-700">{travelDuration}</span>
                    </div>
                    <div className="border border-gray-100 p-2 rounded flex justify-between items-center">
                        <span className="text-xs text-gray-500">Tempo Serviço</span>
                        <span className="font-bold text-gray-700">{workDuration}</span>
                    </div>
                  </div>
                  
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Custo de Deslocamento ($)</label>
                     <div className="relative">
                        <span className="absolute left-3 top-2 text-gray-500">$</span>
                        <input 
                          type="number" 
                          value={service.costs.travel} 
                          onChange={(e) => updateCost('travel', parseFloat(e.target.value) || 0)}
                          className="w-full pl-7 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                        />
                     </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button onClick={() => { handleSave(); setActiveTab(1); }} className="bg-brand-blue text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
                Salvar e Continuar
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: EQUIPMENT / CUSTOMER REPORT (Dynamic based on Category) */}
        {activeTab === 1 && (
          <div className="p-6 animate-fade-in">
            <h3 className="text-lg font-bold text-gray-800 mb-6">
              {isElectric ? 'Relato do Cliente' : 'Informações do Sistema HVAC'}
            </h3>
            
            {/* Context Header */}
            <div className="bg-gray-50 p-3 mb-6 rounded border border-gray-200">
               <span className="text-xs font-bold text-gray-500 uppercase">
                 {isElectric ? 'Local do Problema / Foco' : 'Equipamento Alvo'}
               </span>
               <p className="font-medium text-gray-900">
                 {isElectric ? (service.locationDetail || 'Não especificado') : (service.targetEquipment || 'Não especificado')}
               </p>
            </div>

            {isElectric ? (
               // ELECTRIC: BRIEF REPORT
               <div className="animate-fade-in">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Breve Relatório</label>
                  <textarea 
                     className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none resize-none bg-white text-gray-900"
                     placeholder="Descreva o relato do cliente ou a situação inicial encontrada..."
                     value={service.customerReport || ''}
                     onChange={(e) => setService({...service, customerReport: e.target.value})}
                  ></textarea>
               </div>
            ) : (
               // HVAC: TECHNICAL FORM
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Tipo de Sistema</label>
                    <select 
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue outline-none"
                      value={safeEquipment.type || ''}
                      onChange={(e) => updateNestedField('equipment', 'type', e.target.value)}
                    >
                      <option value="">Selecione...</option>
                      {SYSTEM_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Marca</label>
                    <select 
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue outline-none"
                      value={safeEquipment.brand || ''}
                      onChange={(e) => updateNestedField('equipment', 'brand', e.target.value)}
                    >
                      <option value="">Selecione...</option>
                      {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Modelo</label>
                    <input 
                      type="text" 
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                      placeholder="Ex: 24ABC636"
                      value={safeEquipment.model || ''}
                      onChange={(e) => updateNestedField('equipment', 'model', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Número de Série</label>
                    <input 
                      type="text" 
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                      placeholder="Ex: 123456789"
                      value={safeEquipment.serialNumber || ''}
                      onChange={(e) => updateNestedField('equipment', 'serialNumber', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Refrigerante</label>
                    <select 
                      className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue outline-none"
                      value={safeEquipment.refrigerant || ''}
                      onChange={(e) => updateNestedField('equipment', 'refrigerant', e.target.value)}
                    >
                      <option value="">Selecione...</option>
                      {REFRIGERANTS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Voltagem</label>
                    <input 
                      type="text" 
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                      placeholder="Ex: 220V / 1Ph"
                      value={safeEquipment.voltage || ''}
                      onChange={(e) => updateNestedField('equipment', 'voltage', e.target.value)}
                    />
                  </div>
               </div>
            )}
            
            <div className="mt-6 flex justify-end">
              <button onClick={() => { handleSave(); setActiveTab(2); }} className="bg-brand-blue text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
                Salvar e Continuar
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: DIAGNOSIS (Dynamic Checklist) */}
        {activeTab === 2 && (
          <div className="p-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 border-r border-gray-100 pr-4">
                 <h3 className="text-lg font-bold text-gray-800 mb-4">
                   {isElectric ? 'Checklist Elétrico' : 'Checklist HVAC'}
                 </h3>
                 <div className="space-y-3">
                   {currentChecklist.map(item => (
                     <label key={item} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors">
                       <input 
                         type="checkbox" 
                         className="mt-1 w-5 h-5 text-brand-blue rounded border-gray-300 focus:ring-brand-blue cursor-pointer"
                         checked={safeDiagnosis.checklist?.includes(item)}
                         onChange={() => toggleChecklistItem(item)}
                       />
                       <span className="text-sm text-gray-700">{item}</span>
                     </label>
                   ))}
                 </div>
              </div>
              
              <div className="lg:col-span-2">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Notas Técnicas e Diagnóstico</h3>
                <textarea 
                  className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none resize-none bg-white text-gray-900"
                  placeholder="Descreva o problema encontrado, a causa raiz e a solução recomendada..."
                  value={safeDiagnosis.notes || ''}
                  onChange={(e) => updateNestedField('diagnosis', 'notes', e.target.value)}
                ></textarea>

                <div className="mt-6">
                   <h4 className="text-sm font-bold text-gray-700 mb-2">Fotos do Serviço</h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 rounded-lg h-24 flex flex-col items-center justify-center text-gray-400 hover:border-brand-blue hover:text-brand-blue transition bg-gray-50 hover:bg-blue-50"
                     >
                       <i className="fa-solid fa-camera mb-1 text-xl"></i>
                       <span className="text-xs font-bold">Adicionar Foto</span>
                     </button>
                     
                     {safeDiagnosis.photos && safeDiagnosis.photos.map((photo, index) => (
                       <div key={index} className="relative group rounded-lg h-24 overflow-hidden border border-gray-200 bg-gray-100">
                          <img src={photo} alt={`Foto ${index + 1}`} className="w-full h-full object-cover" />
                          <button 
                            onClick={() => removePhoto(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            title="Remover Foto"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="mt-6 flex justify-end">
                   <button onClick={() => { handleSave(); setActiveTab(3); }} className="bg-brand-blue text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
                     Salvar e Continuar
                   </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COSTS & MATERIALS */}
        {activeTab === 3 && (
          <div className="p-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Materials Search */}
              <div className="lg:col-span-2">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Materiais e Serviços Usados</h3>
                
                <div className="relative mb-6">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <i className="fa-solid fa-search absolute left-3 top-3 text-gray-400"></i>
                      <input 
                        type="text" 
                        placeholder="Buscar peça ou material..."
                        className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                        value={materialSearch}
                        onChange={(e) => setMaterialSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  {/* Dynamic Autocomplete Results from Catalog */}
                  {materialSearch.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-white shadow-xl border border-gray-200 rounded-lg mt-1 z-50 max-h-56 overflow-y-auto">
                      {catalogItems
                        .filter(m => m.name && m.name.toLowerCase().includes(materialSearch.toLowerCase()) && m.available)
                        .map(m => (
                        <button key={m.id} onClick={() => addMaterial(m)} className="w-full text-left p-3 hover:bg-gray-50 border-b border-gray-50 flex justify-between">
                          <span>{m.name}</span>
                          <span className="font-bold text-brand-blue">${m.price.toFixed(2)}</span>
                        </button>
                      ))}
                      {catalogItems.filter(m => m.name && m.name.toLowerCase().includes(materialSearch.toLowerCase()) && m.available).length === 0 && (
                        <div className="p-3 text-gray-500 text-sm italic">Nenhum material encontrado no catálogo.</div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {service.materials.length === 0 && (
                    <div className="text-center py-8 bg-gray-50 rounded border border-dashed border-gray-300 text-gray-400">
                      Nenhum material adicionado ainda.
                    </div>
                  )}
                  {service.materials.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                      <div className="flex items-center gap-3 flex-1">
                         <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs">{item.quantity}x</div>
                         <div className="flex-1">
                           <p className="font-medium text-gray-800">{item.name}</p>
                         </div>
                      </div>
                      
                      {/* Price Input Section */}
                      <div className="flex items-center gap-4">
                        <div className="w-24">
                          <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1 text-right">Unit ($)</label>
                          <input 
                            type="number"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => updateMaterialPrice(idx, parseFloat(e.target.value) || 0)}
                            className="w-full p-1.5 border border-gray-300 rounded text-right font-bold text-sm focus:ring-1 focus:ring-brand-blue outline-none bg-white text-black"
                          />
                        </div>
                        <div className="text-right w-20">
                          <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Total</label>
                          <span className="font-bold text-gray-800 block p-1.5">${(item.price * (item.quantity || 1)).toFixed(2)}</span>
                        </div>
                        <button onClick={() => removeMaterial(idx)} className="text-red-400 hover:text-red-600 mt-4">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cost Summary Panel */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Resumo de Custos</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600 block mb-1">Mão de Obra (Labor)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                      <input 
                        type="number" 
                        className="w-full pl-7 p-2 border border-gray-300 rounded bg-white text-gray-900 font-bold focus:ring-2 focus:ring-brand-blue outline-none"
                        value={service.costs.labor}
                        onChange={(e) => updateCost('labor', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Materiais</span>
                    <span className="font-medium">${materialTotal.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Deslocamento (Travel)</span>
                    <span className="font-medium">${service.costs.travel.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-bold">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-500 mb-2">
                      <span>Taxa ({service.costs.taxRate}%)</span>
                      <span>${taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-black text-brand-blue pt-2 border-t border-gray-300">
                      <span>Total</span>
                      <span>${grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                   <button onClick={() => { handleSave(); setActiveTab(4); }} className="w-full bg-brand-yellow text-gray-900 font-bold py-3 rounded-lg shadow hover:bg-yellow-400 transition">
                     Revisar e Finalizar
                   </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REPORT (Printable) */}
        {activeTab === 4 && (
          <div className="p-0 md:p-8 bg-gray-100 md:bg-gray-100 flex justify-center animate-fade-in">
            <div className="bg-white w-full max-w-[210mm] min-h-[297mm] p-8 shadow-lg print:shadow-none print:w-full print:max-w-none print:m-0">
              
              {/* Report Header */}
              <div className="flex justify-between items-start border-b-2 border-brand-blue pb-6 mb-6">
                <div className="flex items-center gap-3">
                    {/* Recreating logo in pure HTML/CSS for portability */}
                    <div className="text-brand-blue text-4xl font-black tracking-tighter">
                      <i className="fa-solid fa-house-chimney mr-2 text-brand-yellow"></i>
                      IHOMEFIX
                    </div>
                </div>
                <div className="text-right text-sm text-gray-600">
                  <p className="font-bold text-lg text-gray-800">407 954-5187</p>
                  <p>Ordem de Serviço #</p>
                  <p className="font-mono font-bold text-xl text-brand-blue">{service.id}</p>
                </div>
              </div>

              {/* Customer & Job Info */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h4 className="font-bold text-brand-blue uppercase text-xs mb-2">Cliente</h4>
                  <p className="font-bold text-lg">{service.customer.name}</p>
                  <p>{service.customer.address}</p>
                  <p>{service.customer.phone}</p>
                  <p>{service.customer.email}</p>
                </div>
                <div className="text-right">
                  <h4 className="font-bold text-brand-blue uppercase text-xs mb-2">Detalhes do Serviço</h4>
                  <p><span className="font-semibold">Categoria:</span> {isElectric ? 'ELÉTRICA' : 'HVAC'}</p>
                  <p><span className="font-semibold">Data:</span> {new Date(service.scheduledFor).toLocaleDateString()}</p>
                  <p><span className="font-semibold">Tipo:</span> {service.type}</p>
                  <p><span className="font-semibold">Técnico:</span> {service.technicianName || 'José Luiz'}</p>
                  <p className="mt-2"><span className="font-semibold bg-gray-100 px-2 py-1 rounded text-xs uppercase">{service.status}</span></p>
                </div>
              </div>

              {/* Time Logs Table in Report */}
              {(service.dispatchTime || service.arrivalTime) && (
                <div className="mb-8">
                   <h4 className="font-bold text-brand-blue uppercase text-xs mb-2 border-b border-gray-200 pb-1">Registro de Tempo</h4>
                   <div className="bg-gray-50 rounded-lg p-3 grid grid-cols-5 text-sm gap-2">
                      <div className="text-center">
                        <span className="block text-xs text-gray-500 font-bold uppercase">Saída</span>
                        <span className="font-mono">{service.dispatchTime ? new Date(service.dispatchTime).toLocaleTimeString([],{hour:'2-digit', minute:'2-digit'}) : '-'}</span>
                      </div>
                      <div className="text-center">
                        <span className="block text-xs text-gray-500 font-bold uppercase">Chegada</span>
                        <span className="font-mono">{service.arrivalTime ? new Date(service.arrivalTime).toLocaleTimeString([],{hour:'2-digit', minute:'2-digit'}) : '-'}</span>
                      </div>
                      <div className="text-center">
                        <span className="block text-xs text-gray-500 font-bold uppercase">Conclusão</span>
                        <span className="font-mono">{service.completionTime ? new Date(service.completionTime).toLocaleTimeString([],{hour:'2-digit', minute:'2-digit'}) : '-'}</span>
                      </div>
                      <div className="text-center border-l border-gray-200 pl-2">
                        <span className="block text-xs text-gray-500 font-bold uppercase">Deslocamento</span>
                        <span className="font-bold">{calculateDuration(service.dispatchTime, service.arrivalTime)}</span>
                      </div>
                      <div className="text-center">
                        <span className="block text-xs text-gray-500 font-bold uppercase">Execução</span>
                        <span className="font-bold">{calculateDuration(service.arrivalTime, service.completionTime)}</span>
                      </div>
                   </div>
                </div>
              )}

              {/* Equipment Info - Dynamic for Electric vs HVAC */}
              {isElectric ? (
                // ELECTRIC Report Block
                <div className="mb-8 p-4 bg-yellow-50/50 rounded-lg border border-yellow-100">
                  <h4 className="font-bold text-brand-blue uppercase text-xs mb-2">Dados da Instalação (Elétrica)</h4>
                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div>
                        <span className="text-gray-500 block text-xs font-bold uppercase mb-1">Local do Foco</span> 
                        {service.locationDetail || '-'}
                    </div>
                    {service.customerReport && (
                        <div className="mt-2">
                            <span className="text-gray-500 block text-xs font-bold uppercase mb-1">Relato Inicial</span> 
                            <p className="whitespace-pre-wrap">{service.customerReport}</p>
                        </div>
                    )}
                  </div>
                </div>
              ) : (
                // HVAC Report Block (Only if data exists)
                (service.equipment && (service.equipment.type || service.equipment.brand)) ? (
                  <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <h4 className="font-bold text-brand-blue uppercase text-xs mb-2">Equipamento (HVAC)</h4>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div><span className="text-gray-500 block">Tipo</span> {service.equipment.type || '-'}</div>
                      <div><span className="text-gray-500 block">Marca</span> {service.equipment.brand || '-'}</div>
                      <div><span className="text-gray-500 block">Modelo</span> {service.equipment.model || '-'}</div>
                      <div><span className="text-gray-500 block">Nº Série</span> {service.equipment.serialNumber || '-'}</div>
                    </div>
                  </div>
                ) : null
              )}

              {/* Diagnosis */}
              <div className="mb-8">
                <h4 className="font-bold text-brand-blue uppercase text-xs mb-2 border-b border-gray-200 pb-1">Diagnóstico & Notas</h4>
                <div className="mt-2 text-sm">
                   {service.diagnosis?.checklist && service.diagnosis.checklist.length > 0 && (
                     <div className="mb-3">
                       <p className="font-semibold text-gray-700 mb-1">Itens Verificados ({isElectric ? 'Elétrica' : 'HVAC'}):</p>
                       <ul className="list-disc pl-5 text-gray-600 grid grid-cols-2 gap-x-4">
                         {service.diagnosis.checklist.map(item => <li key={item}>{item}</li>)}
                       </ul>
                     </div>
                   )}
                   <p className="whitespace-pre-wrap">{service.diagnosis?.notes || 'Nenhuma nota registrada.'}</p>
                   
                   {/* Photos in Report */}
                   {service.diagnosis?.photos && service.diagnosis.photos.length > 0 && (
                     <div className="mt-4">
                       <p className="font-semibold text-gray-700 mb-2">Registro Fotográfico:</p>
                       <div className="grid grid-cols-4 gap-2">
                         {service.diagnosis.photos.map((photo, i) => (
                           <div key={i} className="h-24 border border-gray-200 rounded overflow-hidden">
                             <img src={photo} className="w-full h-full object-cover" alt="Foto Relatório" />
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                </div>
              </div>

              {/* Line Items */}
              <div className="mb-8">
                <h4 className="font-bold text-brand-blue uppercase text-xs mb-2 border-b border-gray-200 pb-1">Materiais & Serviços</h4>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500">
                      <th className="py-2">Descrição</th>
                      <th className="py-2 text-center">Qtd</th>
                      <th className="py-2 text-right">Preço Unit.</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="py-2">Mão de Obra Técnica (Labor)</td>
                      <td className="py-2 text-center">1</td>
                      <td className="py-2 text-right">${service.costs.labor.toFixed(2)}</td>
                      <td className="py-2 text-right">${service.costs.labor.toFixed(2)}</td>
                    </tr>
                    {service.costs.travel > 0 && (
                      <tr>
                        <td className="py-2">Taxa de Deslocamento</td>
                        <td className="py-2 text-center">1</td>
                        <td className="py-2 text-right">${service.costs.travel.toFixed(2)}</td>
                        <td className="py-2 text-right">${service.costs.travel.toFixed(2)}</td>
                      </tr>
                    )}
                    {service.materials.map((m, i) => (
                      <tr key={i}>
                        <td className="py-2">{m.name}</td>
                        <td className="py-2 text-center">{m.quantity}</td>
                        <td className="py-2 text-right">${m.price.toFixed(2)}</td>
                        <td className="py-2 text-right">${(m.price * (m.quantity || 1)).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end mb-12">
                <div className="w-64">
                   <div className="flex justify-between py-1 text-sm"><span className="text-gray-600">Subtotal:</span> <span>${subtotal.toFixed(2)}</span></div>
                   <div className="flex justify-between py-1 text-sm"><span className="text-gray-600">Taxa ({service.costs.taxRate}%):</span> <span>${taxAmount.toFixed(2)}</span></div>
                   <div className="flex justify-between py-2 border-t-2 border-gray-800 text-xl font-bold mt-2"><span>Total:</span> <span>${grandTotal.toFixed(2)}</span></div>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-12 mt-auto">
                 <div className="border-t border-gray-400 pt-2">
                   <p className="text-xs uppercase font-bold text-gray-500">Assinatura do Técnico</p>
                   <p className="font-script text-xl mt-1 text-blue-900">IHOMEFIX LLC</p>
                 </div>
                 <div className="border-t border-gray-400 pt-2">
                   <p className="text-xs uppercase font-bold text-gray-500">Assinatura do Cliente</p>
                   {service.customerSignatureUrl ? (
                      <div className="h-16 mt-1 flex items-center">
                        <img src={service.customerSignatureUrl} alt="Assinatura Cliente" className="max-h-full max-w-full" />
                      </div>
                   ) : (
                     <div 
                       onClick={() => setIsSigning(true)}
                       className="h-10 bg-gray-50 border border-gray-100 rounded mt-1 flex items-center justify-center text-gray-400 italic text-sm cursor-pointer hover:bg-gray-100 no-print"
                     >
                        <i className="fa-solid fa-pen-nib mr-2"></i> Clique para assinar
                     </div>
                   )}
                 </div>
              </div>
              
              <div className="mt-8 text-center text-xs text-gray-400">
                <p>Obrigado por escolher a IHOMEFIX. Todas as peças e serviços têm garantia de 30 dias.</p>
              </div>

              {/* Actions (Hidden on Print) */}
              <div className="mt-8 flex justify-center gap-4 no-print">
                 <button type="button" onClick={() => window.print()} className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold shadow hover:bg-gray-900 transition">
                   <i className="fa-solid fa-print mr-2"></i> Imprimir / PDF
                 </button>
                 <button type="button" onClick={finalizeService} className="bg-green-600 text-white px-6 py-3 rounded-lg font-bold shadow hover:bg-green-700 transition">
                   <i className="fa-solid fa-check mr-2"></i> Finalizar Serviço
                 </button>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceExecution;