import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import { getServices } from '../services/mockService';
import { ServiceOrder, ServiceStatus, PriorityLevel } from '../types';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadServices = async () => {
    setIsLoading(true);
    const data = await getServices();
    setServices(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleRowClick = (id: string) => {
    navigate(`/service/${id}`);
  };

  // Filter and Sort Logic
  const activeServices = services
    .filter(s => s.status !== ServiceStatus.COMPLETED && s.status !== ServiceStatus.CANCELED)
    .sort((a, b) => new Date(b.scheduledFor).getTime() - new Date(a.scheduledFor).getTime());

  const completedServices = services
    .filter(s => s.status === ServiceStatus.COMPLETED)
    .sort((a, b) => {
      const timeA = a.completionTime ? new Date(a.completionTime).getTime() : new Date(a.scheduledFor).getTime();
      const timeB = b.completionTime ? new Date(b.completionTime).getTime() : new Date(b.scheduledFor).getTime();
      return timeB - timeA;
    });

  // Calculate Total Estimated Revenue
  const totalRevenue = services.reduce((total, service) => {
    const materialTotal = service.materials.reduce((acc, m) => acc + (m.price * (m.quantity || 1)), 0);
    const subtotal = materialTotal + service.costs.labor + service.costs.travel;
    const tax = subtotal * (service.costs.taxRate / 100);
    return service.status !== ServiceStatus.CANCELED ? total + subtotal + tax : total;
  }, 0);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case PriorityLevel.LOW: return 'bg-gray-100 text-gray-600 border-gray-200';
      case PriorityLevel.MEDIUM: return 'bg-blue-50 text-blue-600 border-blue-200';
      case PriorityLevel.HIGH: return 'bg-orange-50 text-orange-600 border-orange-200';
      case PriorityLevel.CRITICAL: return 'bg-red-50 text-red-600 border-red-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const renderServiceCard = (service: ServiceOrder) => (
    <div 
      key={service.id} 
      className="relative block border-b last:border-b-0 border-gray-100 group hover:bg-gray-50 transition-colors"
    >
      {/* Clickable Overlay for Navigation - Z-0 */}
      <div 
        className="absolute inset-0 cursor-pointer z-0" 
        onClick={() => handleRowClick(service.id)}
      ></div>

      {/* Content Container - Z-10. pointer-events-none allows clicks to pass to overlay, 
          but interactive children re-enable pointer-events */}
      <div className="relative z-10 p-4 pointer-events-none flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-mono text-xs text-gray-500 font-bold">{service.id}</span>
            <StatusBadge status={service.status} />
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded border">{service.type}</span>
            <span className={`text-xs px-2 py-0.5 rounded border font-medium ${getPriorityColor(service.priority)}`}>
              {service.priority}
            </span>
          </div>
          <h3 className="font-bold text-gray-900">{service.customer.name}</h3>
          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
            <i className="fa-solid fa-location-dot text-gray-400"></i>
            {service.customer.address}
          </p>
        </div>
        
        <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto">
            <div className="text-right">
              <div className="text-xs text-gray-400 font-medium uppercase">
                {service.status === ServiceStatus.COMPLETED ? 'Finalizado' : 'Agendado'}
              </div>
              <div className="text-sm font-semibold text-gray-700">
                {service.status === ServiceStatus.COMPLETED && service.completionTime 
                  ? new Date(service.completionTime).toLocaleDateString('pt-BR')
                  : new Date(service.scheduledFor).toLocaleDateString('pt-BR')
                }
              </div>
              <div className="text-xs text-gray-500">
                  {service.status === ServiceStatus.COMPLETED && service.completionTime 
                  ? new Date(service.completionTime).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})
                  : new Date(service.scheduledFor).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})
                }
              </div>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="text-gray-400">
                 <i className="fa-solid fa-chevron-right"></i>
               </div>
            </div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return <div className="p-10 text-center text-gray-500"><i className="fa-solid fa-circle-notch fa-spin text-2xl mb-2"></i><p>Carregando dados...</p></div>;
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Painel de Controle</h1>
        <Link to="/new" className="bg-brand-blue hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition flex items-center gap-2">
          <i className="fa-solid fa-plus"></i> Novo Chamado
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-xs font-semibold uppercase">Pendentes</div>
          <div className="text-2xl font-bold text-gray-800 mt-1">
            {services.filter(s => s.status === ServiceStatus.PENDING).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-xs font-semibold uppercase">Em Andamento</div>
          <div className="text-2xl font-bold text-brand-blue mt-1">
             {services.filter(s => s.status === ServiceStatus.IN_PROGRESS || s.status === ServiceStatus.DISPATCHED).length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-xs font-semibold uppercase">Concluídos (Total)</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
             {completedServices.length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-gray-500 text-xs font-semibold uppercase">Receita Est.</div>
          <div className="text-2xl font-bold text-gray-800 mt-1">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Active Service List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-700 flex items-center gap-2">
            <i className="fa-solid fa-clock text-brand-yellow"></i> Ordens de Serviço Recentes
          </h2>
          <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{activeServices.length}</span>
        </div>
        <div className="divide-y divide-gray-100">
          {activeServices.length > 0 ? (
            activeServices.map(renderServiceCard)
          ) : (
             <div className="p-8 text-center text-gray-500">
                <i className="fa-solid fa-check-circle text-gray-300 text-3xl mb-2"></i>
                <p>Nenhuma ordem de serviço pendente.</p>
             </div>
          )}
        </div>
      </div>

      {/* Completed Service List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden opacity-90">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-700 flex items-center gap-2">
            <i className="fa-solid fa-clipboard-check text-green-500"></i> Ordens de Serviço Concluídas
          </h2>
          <span className="text-xs font-bold bg-gray-200 text-gray-600 px-2 py-1 rounded-full">{completedServices.length}</span>
        </div>
        <div className="divide-y divide-gray-100">
          {completedServices.length > 0 ? (
            completedServices.map(renderServiceCard)
          ) : (
             <div className="p-8 text-center text-gray-400 italic">
                Nenhum serviço finalizado ainda.
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;