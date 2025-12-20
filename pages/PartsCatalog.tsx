import React, { useState, useEffect } from 'react';
import { getCatalog, updateCatalogItem, addCatalogItem } from '../services/mockService';
import { CatalogItem } from '../types';

const PartsCatalog: React.FC = () => {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  
  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editPrice, setEditPrice] = useState<string>('');
  const [editAvailable, setEditAvailable] = useState<boolean>(true);

  // Add Item State
  const [isAdding, setIsAdding] = useState(false);
  const [newItemData, setNewItemData] = useState({
    name: '',
    category: 'Elétrica',
    price: '',
  });

  useEffect(() => {
    // Initial load from "database"
    loadItems();
  }, []);

  const loadItems = () => {
    setItems(getCatalog());
  };

  const handleEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(item.price.toString());
    setEditAvailable(item.available);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (item: CatalogItem) => {
    const newPrice = parseFloat(editPrice);
    if (isNaN(newPrice) || newPrice < 0) {
      alert("Por favor, insira um preço válido.");
      return;
    }

    if (!editName.trim()) {
      alert("O nome do item é obrigatório.");
      return;
    }

    const updatedItem = {
      ...item,
      name: editName,
      price: newPrice,
      available: editAvailable
    };

    updateCatalogItem(updatedItem);
    
    // Update local state immediately for UI responsiveness
    setItems(items.map(i => i.id === item.id ? updatedItem : i));
    setEditingId(null);
  };

  // Add Item Handlers
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemData.name || !newItemData.price) return;

    const price = parseFloat(newItemData.price);
    if (isNaN(price)) {
      alert("Preço inválido");
      return;
    }

    // Save to "Database"
    const newItem = addCatalogItem({
      name: newItemData.name,
      category: newItemData.category,
      price: price,
      available: true
    });

    // Update UI - Prepend to list or re-fetch to respect sort
    // We add it to state so the user sees it instantly
    setItems(prev => [...prev, newItem]);
    
    // Reset form
    setIsAdding(false);
    setNewItemData({ name: '', category: 'Elétrica', price: '' });
    
    // Optional: Clear search so they can see the new item if it was filtered out
    if (searchTerm) {
       if(!newItem.name.toLowerCase().includes(searchTerm.toLowerCase())) {
          setSearchTerm(''); 
       }
    }
    
    // Optional: Switch category filter if the new item is in a different category
    if (selectedCategory !== 'Todos' && selectedCategory !== newItemData.category) {
        setSelectedCategory('Todos');
    }
  };

  // Extract unique categories for filter
  const categories = ['Todos', ...Array.from(new Set(items.map(m => m.category || 'Outros')))];

  // Categories for the Add Modal
  const availableCategories = ['Elétrica', 'Refrigerante', 'Hardware', 'Manutenção', 'Ferramenta', 'Outro'];

  // Filter and SORT logic (Alphabetical Sort for Efficiency)
  const filteredMaterials = items
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="max-w-6xl mx-auto relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Catálogo de Peças</h1>
          <p className="text-gray-500 text-sm">Gerencie preços e disponibilidade de materiais.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-brand-blue text-white px-4 py-2 rounded-lg font-bold shadow hover:bg-blue-700 transition flex items-center gap-2"
        >
          <i className="fa-solid fa-plus"></i> Novo Item
        </button>
      </div>

      {/* Add Item Modal */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-800">Adicionar Novo Item</h3>
              <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nome do Item</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                  placeholder="Ex: Disjuntor 50A"
                  value={newItemData.name}
                  onChange={e => setNewItemData({...newItemData, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Categoria</label>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                    value={newItemData.category}
                    onChange={e => setNewItemData({...newItemData, category: e.target.value})}
                  >
                    {availableCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Preço ($)</label>
                  <input 
                    type="number" 
                    required
                    step="0.01"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                    placeholder="0.00"
                    value={newItemData.price}
                    onChange={e => setNewItemData({...newItemData, price: e.target.value})}
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsAdding(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-brand-blue text-white rounded-lg font-bold hover:bg-blue-700 shadow"
                >
                  Salvar e Adicionar ao Banco
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Search Bar */}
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

          {/* Category Filter */}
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

        {/* List of Parts */}
        <div className="divide-y divide-gray-100">
          <div className="hidden md:grid grid-cols-12 gap-4 p-4 text-xs font-bold text-gray-500 uppercase bg-gray-50/50">
            <div className="col-span-4">Item / Descrição</div>
            <div className="col-span-3 text-center">Categoria</div>
            <div className="col-span-2 text-center">Disponibilidade</div>
            <div className="col-span-2 text-right">Preço Unit.</div>
            <div className="col-span-1 text-center">Ações</div>
          </div>

          {filteredMaterials.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <div key={item.id} className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center transition-colors ${isEditing ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                
                {/* Name & Icon */}
                <div className="col-span-4 flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isEditing ? 'bg-white text-brand-blue shadow-sm' : 'bg-blue-50 text-brand-blue'}`}>
                     {item.category === 'Elétrica' && <i className="fa-solid fa-bolt"></i>}
                     {item.category === 'Refrigerante' && <i className="fa-solid fa-snowflake"></i>}
                     {item.category === 'Hardware' && <i className="fa-solid fa-wrench"></i>}
                     {item.category === 'Manutenção' && <i className="fa-solid fa-filter"></i>}
                     {!item.category && <i className="fa-solid fa-box"></i>}
                  </div>
                  <div className="flex-1">
                    {isEditing ? (
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full p-1 border border-brand-blue rounded font-bold text-gray-800 outline-none text-sm bg-white"
                          autoFocus
                          placeholder="Nome do Item"
                        />
                    ) : (
                        <h3 className="font-bold text-gray-800">{item.name}</h3>
                    )}
                    <p className="text-xs text-gray-500 md:hidden">{item.category}</p>
                  </div>
                </div>
                
                {/* Category Badge */}
                <div className="col-span-3 text-center hidden md:block">
                  <span className="px-2 py-1 rounded-full bg-gray-100 text-xs text-gray-600 border border-gray-200">
                    {item.category || 'Geral'}
                  </span>
                </div>

                {/* Availability */}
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

                {/* Price */}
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
                      />
                    </div>
                  ) : (
                    <span className="font-bold text-lg text-gray-900">${item.price.toFixed(2)}</span>
                  )}
                </div>

                {/* Actions */}
                <div className="col-span-1 flex justify-end md:justify-center gap-2">
                  {isEditing ? (
                    <>
                      <button onClick={() => handleSaveEdit(item)} className="w-8 h-8 rounded-full bg-green-500 text-white hover:bg-green-600 flex items-center justify-center shadow transition-transform hover:scale-110" title="Salvar">
                        <i className="fa-solid fa-check"></i>
                      </button>
                      <button onClick={handleCancelEdit} className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center transition-transform hover:scale-110" title="Cancelar">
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
      </div>
    </div>
  );
};

export default PartsCatalog;