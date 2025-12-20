import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? 'bg-brand-blue text-white' : 'text-gray-600 hover:bg-gray-100';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-white shadow-sm p-4 flex justify-between items-center z-20 no-print">
        <div className="flex items-center gap-2">
           {/* Conceptual Logo */}
           <div className="text-brand-blue text-2xl font-black tracking-tighter">
             <i className="fa-solid fa-house-chimney mr-1 text-brand-yellow"></i>
             IHOMEFIX
           </div>
        </div>
        <button className="text-gray-600 focus:outline-none">
          <i className="fa-solid fa-bars text-xl"></i>
        </button>
      </div>

      {/* Sidebar (Desktop) / Bottom Nav (Mobile - Simplified as sidebar for responsive purity in this demo) */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 no-print">
        <div className="p-6 border-b border-gray-100">
           <div className="text-brand-blue text-3xl font-black tracking-tighter">
             <i className="fa-solid fa-house-chimney mr-2 text-brand-yellow"></i>
             IHOMEFIX
           </div>
           <p className="text-xs text-gray-500 mt-1 font-semibold">SISTEMA OPERACIONAL</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link to="/" className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${isActive('/')}`}>
            <i className="fa-solid fa-table-columns w-5 text-center"></i>
            Painel de Controle
          </Link>
          <Link to="/new" className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${isActive('/new')}`}>
            <i className="fa-solid fa-plus w-5 text-center"></i>
            Novo Chamado
          </Link>
          <div className="pt-4 mt-4 border-t border-gray-100">
            <p className="px-4 text-xs font-bold text-gray-400 uppercase mb-2">Ferramentas</p>
            <Link to="/calculator" className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive('/calculator')}`}>
              <i className="fa-solid fa-calculator w-5 text-center"></i>
              Calculadoras
            </Link>
            <Link to="/catalog" className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${isActive('/catalog')}`}>
              <i className="fa-solid fa-book w-5 text-center"></i>
              Catálogo de Peças
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center text-white font-bold">
              JL
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">José Luiz</p>
              <p className="text-xs text-gray-500">Técnico Líder</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-60px)] md:h-screen p-4 md:p-8 print:p-0 print:overflow-visible print:h-auto print:block">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-3 z-10 no-print">
        <Link to="/" className="flex flex-col items-center text-gray-600">
          <i className="fa-solid fa-list text-lg"></i>
          <span className="text-[10px] mt-1">Serviços</span>
        </Link>
        <Link to="/new" className="flex flex-col items-center text-brand-blue">
          <div className="bg-brand-blue text-white w-10 h-10 rounded-full flex items-center justify-center -mt-6 shadow-lg border-4 border-gray-50">
            <i className="fa-solid fa-plus"></i>
          </div>
          <span className="text-[10px] mt-1 font-bold">Novo</span>
        </Link>
        <Link to="/calculator" className="flex flex-col items-center text-gray-600">
          <i className="fa-solid fa-calculator text-lg"></i>
          <span className="text-[10px] mt-1">Calc</span>
        </Link>
      </div>
    </div>
  );
};

export default Layout;