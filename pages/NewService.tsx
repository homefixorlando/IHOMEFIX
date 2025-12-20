import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createNewService } from '../services/mockService';
import { ServiceType, PriorityLevel, ServiceCategory } from '../types';

const NewService: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Category State
  const [category, setCategory] = useState<ServiceCategory>('HVAC');
  
  // Helper to get local date string in YYYY-MM-DDTHH:mm format
  const getLocalISOString = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  };

  const [formData, setFormData] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    type: ServiceType.MAINTENANCE, // Default changed from REPAIR
    priority: PriorityLevel.MEDIUM,
    date: getLocalISOString(),
    notes: '',
    // Dynamic Fields
    targetEquipment: '', // HVAC
    locationDetail: ''   // Electric
  });

  // Filtered Service Types based on Category
  const getServiceTypes = () => {
    if (category === 'HVAC') {
      return [
        ServiceType.MAINTENANCE,
        ServiceType.INSTALLATION,
        ServiceType.PREVENTIVE,
        ServiceType.EMERGENCY,
        ServiceType.INSPECTION
      ];
    } else {
      return [
        ServiceType.ELECTRICAL_REPAIR,
        ServiceType.PANEL_UPGRADE,
        ServiceType.LIGHTING,
        ServiceType.OUTLET_SWITCH,
        ServiceType.INSTALLATION,
        ServiceType.EMERGENCY,
        ServiceType.INSPECTION
      ];
    }
  };

  const handleCategoryChange = (newCat: ServiceCategory) => {
    setCategory(newCat);
    // Reset Type to the first option of the new category to avoid mismatch
    if (newCat === 'HVAC') {
      setFormData(prev => ({ ...prev, type: ServiceType.MAINTENANCE }));
    } else {
      setFormData(prev => ({ ...prev, type: ServiceType.ELECTRICAL_REPAIR }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newService = createNewService({
      category: category,
      customer: {
        name: formData.customerName,
        phone: formData.phone,
        email: formData.email,
        address: formData.address
      },
      type: formData.type,
      priority: formData.priority,
      scheduledFor: formData.date,
      notes: formData.notes,
      targetEquipment: category === 'HVAC' ? formData.targetEquipment : undefined,
      locationDetail: category === 'Electric' ? formData.locationDetail : undefined
    });

    setTimeout(() => {
      setLoading(false);
      navigate(`/service/${newService.id}`);
    }, 800);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button onClick={() => navigate(-1)} className="hover:text-brand-blue">
          <i className="fa-solid fa-arrow-left"></i> Voltar
        </button>
        <span>/</span>
        <span className="font-semibold text-gray-700">Novo Chamado</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Customer Info Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
            <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <i className="fa-solid fa-user text-gray-400"></i> Dados do Cliente
            </h1>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
              <input required type="text" name="customerName" value={formData.customerName} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none bg-white text-gray-900" placeholder="Ex: João da Silva" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none bg-white text-gray-900" placeholder="(407) 000-0000" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Endereço do Serviço</label>
              <input required type="text" name="address" value={formData.address} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none bg-white text-gray-900" placeholder="Rua, Número, Cidade, CEP" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (Opcional)</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:border-brand-blue outline-none bg-white text-gray-900" placeholder="cliente@email.com" />
            </div>
          </div>
        </div>

        {/* Category Selection */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <i className="fa-solid fa-layer-group text-gray-400"></i> Categoria do Serviço
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleCategoryChange('HVAC')}
                className={`relative p-6 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-3 ${
                  category === 'HVAC' 
                    ? 'border-brand-blue bg-blue-50 text-brand-blue shadow-md' 
                    : 'border-gray-100 bg-white text-gray-500 hover:border-blue-200 hover:bg-gray-50'
                }`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${category === 'HVAC' ? 'bg-brand-blue text-white' : 'bg-gray-100'}`}>
                  <i className="fa-solid fa-fan"></i>
                </div>
                <span className="font-bold text-lg">HVAC / Climatização</span>
                {category === 'HVAC' && <div className="absolute top-3 right-3 text-brand-blue"><i className="fa-solid fa-circle-check text-xl"></i></div>}
              </button>

              <button
                type="button"
                onClick={() => handleCategoryChange('Electric')}
                className={`relative p-6 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-3 ${
                  category === 'Electric' 
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-md' 
                    : 'border-gray-100 bg-white text-gray-500 hover:border-yellow-200 hover:bg-gray-50'
                }`}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${category === 'Electric' ? 'bg-yellow-500 text-white' : 'bg-gray-100'}`}>
                  <i className="fa-solid fa-bolt"></i>
                </div>
                <span className="font-bold text-lg">Elétrica</span>
                {category === 'Electric' && <div className="absolute top-3 right-3 text-yellow-600"><i className="fa-solid fa-circle-check text-xl"></i></div>}
              </button>
            </div>
          </div>
        </div>

        {/* Service Details (Dynamic) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <i className="fa-solid fa-briefcase text-gray-400"></i> Detalhes do Serviço ({category})
            </h3>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Serviço</label>
                <select name="type" value={formData.type} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue outline-none">
                  {getServiceTypes().map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prioridade</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-brand-blue outline-none">
                  {Object.values(PriorityLevel).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Dynamic Fields based on Category */}
            {category === 'HVAC' && (
              <div className="animate-fade-in">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Equipamento Afetado (Opcional)</label>
                 <input 
                    type="text" 
                    name="targetEquipment" 
                    value={formData.targetEquipment} 
                    onChange={handleChange} 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                    placeholder="Ex: AC Suite Master, Split Sala, etc."
                 />
              </div>
            )}

            {category === 'Electric' && (
              <div className="animate-fade-in">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Localização / Detalhe Elétrico (Opcional)</label>
                 <input 
                    type="text" 
                    name="locationDetail" 
                    value={formData.locationDetail} 
                    onChange={handleChange} 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                    placeholder="Ex: Quadro principal, Tomada Cozinha 110v, etc."
                 />
              </div>
            )}

            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Data do Agendamento</label>
               <input type="datetime-local" name="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição do Problema / Notas</label>
              <textarea name="notes" rows={3} value={formData.notes} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900" placeholder="Descreva o problema relatado pelo cliente..."></textarea>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/')} className="px-6 py-3 rounded-lg text-gray-600 hover:bg-gray-100 font-medium">Cancelar</button>
          <button type="submit" disabled={loading} className="px-8 py-3 rounded-lg bg-brand-blue text-white font-bold hover:bg-blue-700 shadow-lg transform active:scale-95 transition flex items-center gap-2">
            {loading && <i className="fa-solid fa-circle-notch fa-spin"></i>}
            Criar Ordem de Serviço
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewService;