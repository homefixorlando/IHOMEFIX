import React, { useState, useEffect } from 'react';
import { getCatalog, updateCatalogItem } from '../services/mockService';
import { CatalogItem } from '../types';

const PartsCatalog: React.FC = () => {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [loading, setLoading] = useState(true);
  
  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<string>('');
  const [editAvailable, setEditAvailable] = useState<boolean>(true);

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      const data = await getCatalog();
      setItems(data);
      setLoading(false);
    };
    fetchCatalog();
  }, []);

  const handleEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setEditPrice(item.price.toString());
    setEditAvailable(item.available);
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  const handleSave = async (item: CatalogItem) => {
    const newPrice = parseFloat(editPrice);
    if (isNaN(newPrice) || newPrice < 0) {
      alert("Por favor, insira um preço válido.");
      return;
    }

    const updatedItem = {
      ...item,
      price: newPrice,
      available: editAvailable
    };

    // Update in DB
    await updateCatalogItem(updatedItem);
    
    // Update local state
    setItems(items.map(i => i.id === item.id ? updatedItem : i));
    setEditingId(null);
  };

  const categories = ['Todos', ...Array.from(new Set(items.map(m => m.category || 'Outros')))];

  const filteredMaterials = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Catálogo de Peças</h1>
          <p className="text-gray-500 text-sm">Gerencie preços e disponibilidade de materiais.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center">
          
          <div className="relative w-full md:w-96">
            <i className="fa-solid fa-search absolute left-3 top-3 text-gray-400"></i>
            <input 
              type="text" 
              placeholder="Buscar por nome da peça..." 
              className="w-full pl-10 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat 
                    ? 'bg-brand-blue text-white' 
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
           <div className="p-10 text-center text-gray-500">
             <i className="fa-solid fa-circle-notch fa-spin text-2xl mb-2"></i>
             <p>Carregando catálogo...</p>
           </div>
        ) : (
          <div className="divide-y divide-gray-100">
            <div className="hidden md:grid grid-cols-12 gap-4 p-4 text-xs font-bold text-gray-500 uppercase bg-gray-50/50">
              <div className="col-span-5">Item / Descrição</div>
              <div className="col-span-2 text-center">Categoria</div>
              <div className="col-span-2 text-center">Disponibilidade</div>
              <div className="col-span-2 text-right">Preço Unit.</div>
              <div className="col-span-1 text-center">Ações</div>
            </div>

            {filteredMaterials.map((item) => {
              const isEditing = editingId === item.id;

              return (
                <div key={item.id} className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center transition-colors ${isEditing ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                  
                  <div className="col-span-5 flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isEditing ? 'bg-white text-brand-blue shadow-sm' : 'bg-blue-50 text-brand-blue'}`}>
                      {item.category === 'Elétrica' && <i className="fa-solid fa-bolt"></i>}
                      {item.category === 'Refrigerante' && <i className="fa-solid fa-snowflake"></i>}
                      {item.category === 'Hardware' && <i className="fa-solid fa-wrench"></i>}
                      {item.category === 'Manutenção' && <i className="fa-solid fa-filter"></i>}
                      {!item.category && <i className="fa-solid fa-box"></i>}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{item.name}</h3>
                      <p className="text-xs text-gray-500 md:hidden">{item.category}</p>
                    </div>
                  </div>
                  
                  <div className="col-span-2 text-center hidden md:block">
                    <span className="px-2 py-1 rounded-full bg-gray-100 text-xs text-gray-600 border border-gray-200">
                      {item.category || 'Geral'}
                    </span>
                  </div>

                  <div className="col-span-2 flex justify-between md:justify-center items-center">
                    <span className="md:hidden text-sm text-gray-500">Estoque:</span>
                    
                    {isEditing ? (
                      <label className="flex items-center gap-2 cursor-pointer select-none bg-white px-3 py-1 rounded border border-gray-300">
                        <input 
                          type="checkbox" 
                          checked={editAvailable} 
                          onChange={(e) => setEditAvailable(e.target.checked)}
                          className="w-4 h-4 text-brand-blue rounded focus:ring-brand-blue"
                        />
                        <span className="text-sm font-medium">{editAvailable ? 'Disponível' : 'Indisponível'}</span>
                      </label>
                    ) : (
                      <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${item.available ? 'bg-green-50' : 'bg-red-50'}`}>
                          <div className={`w-2 h-2 rounded-full ${item.available ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm font-medium ${item.available ? 'text-green-700' : 'text-red-700'}`}>
                            {item.available ? 'Disponível' : 'Indisponível'}
                          </span>
                      </div>
                    )}
                  </div>

                  <div className="col-span-2 flex justify-between md:justify-end items-center">
                    <span className="md:hidden text-sm text-gray-500">Preço:</span>
                    {isEditing ? (
                      <div className="flex items-center justify-end w-24">
                        <span className="text-gray-500 mr-1">$</span>
                        <input 
                          type="number" 
                          step="0.01"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-full p-1 border border-brand-blue rounded text-right font-bold outline-none"
                          autoFocus
                        />
                      </div>
                    ) : (
                      <span className="font-bold text-lg text-gray-900">${item.price.toFixed(2)}</span>
                    )}
                  </div>

                  <div className="col-span-1 flex justify-end md:justify-center gap-2">
                    {isEditing ? (
                      <>
                        <button onClick={() => handleSave(item)} className="w-8 h-8 rounded-full bg-green-500 text-white hover:bg-green-600 flex items-center justify-center shadow transition-transform hover:scale-110" title="Salvar">
                          <i className="fa-solid fa-check"></i>
                        </button>
                        <button onClick={handleCancel} className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center transition-transform hover:scale-110" title="Cancelar">
                          <i className="fa-solid fa-xmark"></i>
                        </button>
                      </>
                    ) : (
                      <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-full bg-gray-50 text-gray-400 hover:bg-brand-blue hover:text-white flex items-center justify-center transition-colors" title="Editar">
                        <i className="fa-solid fa-pen"></i>
                      </button>
                    )}
                  </div>

                </div>
              );
            })}

            {filteredMaterials.length === 0 && (
              <div className="p-10 text-center text-gray-500">
                <i className="fa-solid fa-box-open text-4xl mb-3 text-gray-300"></i>
                <p>Nenhum item encontrado para sua busca.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PartsCatalog;