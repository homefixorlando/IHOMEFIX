import React, { useState } from 'react';
import { WIRE_GAUGE_AMPACITY } from '../constants';

const TechnicalCalculator: React.FC = () => {
  const [category, setCategory] = useState<'HVAC' | 'Electric'>('HVAC');
  const [activeTab, setActiveTab] = useState<'superheat' | 'deltat'>('superheat');

  // Superheat State
  const [indoorWB, setIndoorWB] = useState<string>('');
  const [outdoorDB, setOutdoorDB] = useState<string>('');
  const [targetSuperheat, setTargetSuperheat] = useState<number | null>(null);

  // Delta T State
  const [returnAir, setReturnAir] = useState<string>('');
  const [supplyAir, setSupplyAir] = useState<string>('');
  const [deltaT, setDeltaT] = useState<number | null>(null);

  // Electric State
  const [selectedWire, setSelectedWire] = useState<string>('');
  const [wireResult, setWireResult] = useState<any>(null);

  const calculateSuperheat = () => {
    const wb = parseFloat(indoorWB);
    const db = parseFloat(outdoorDB);

    if (isNaN(wb) || isNaN(db)) {
      alert("Por favor, insira valores numéricos válidos.");
      return;
    }

    // Formula: ((3 * Indoor WB) - 80 - Outdoor DB) / 2
    const result = ((3 * wb) - 80 - db) / 2;
    setTargetSuperheat(Math.round(result * 10) / 10);
  };

  const calculateDeltaT = () => {
    const ra = parseFloat(returnAir);
    const sa = parseFloat(supplyAir);

    if (isNaN(ra) || isNaN(sa)) {
      alert("Por favor, insira valores numéricos válidos.");
      return;
    }

    const result = ra - sa;
    setDeltaT(Math.round(result * 10) / 10);
  };

  const calculateWireAmpacity = (gauge: string) => {
    setSelectedWire(gauge);
    const found = WIRE_GAUGE_AMPACITY.find(w => w.gauge === gauge);
    setWireResult(found || null);
  };

  const resetSuperheat = () => {
    setIndoorWB('');
    setOutdoorDB('');
    setTargetSuperheat(null);
  };

  const resetDeltaT = () => {
    setReturnAir('');
    setSupplyAir('');
    setDeltaT(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
         <h1 className="text-2xl font-bold text-gray-800">
           {category === 'HVAC' ? 'Calculadora HVAC' : 'Calculadora Elétrica'}
         </h1>
         
         {/* Category Switcher */}
         <div className="bg-gray-200 p-1 rounded-lg flex text-xs font-bold">
            <button 
              onClick={() => setCategory('HVAC')}
              className={`px-3 py-1.5 rounded-md transition-all ${category === 'HVAC' ? 'bg-white shadow text-brand-blue' : 'text-gray-500 hover:text-gray-700'}`}
            >
              HVAC
            </button>
            <button 
              onClick={() => setCategory('Electric')}
              className={`px-3 py-1.5 rounded-md transition-all ${category === 'Electric' ? 'bg-white shadow text-brand-blue' : 'text-gray-500 hover:text-gray-700'}`}
            >
              ELÉTRICA
            </button>
         </div>
      </div>
      
      {category === 'HVAC' ? (
        <>
          {/* Tabs */}
          <div className="flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
            <button 
              onClick={() => setActiveTab('superheat')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${activeTab === 'superheat' ? 'bg-brand-blue text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              Superaquecimento (Superheat)
            </button>
            <button 
              onClick={() => setActiveTab('deltat')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${activeTab === 'deltat' ? 'bg-brand-blue text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              Delta T (Split Temp)
            </button>
          </div>

          {/* Superheat Calculator */}
          {activeTab === 'superheat' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800 mb-1">Target Superheat</h2>
                <p className="text-sm text-gray-500">Para sistemas de orifício fixo (piston/capillary). Não usar para TXV.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bulbo Úmido Interno (°F)</label>
                  <input 
                    type="number" 
                    value={indoorWB} 
                    onChange={(e) => setIndoorWB(e.target.value)} 
                    placeholder="Ex: 62"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                  />
                  <p className="text-xs text-gray-400 mt-1">Indoor Wet Bulb</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bulbo Seco Externo (°F)</label>
                  <input 
                    type="number" 
                    value={outdoorDB} 
                    onChange={(e) => setOutdoorDB(e.target.value)} 
                    placeholder="Ex: 85"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                  />
                  <p className="text-xs text-gray-400 mt-1">Outdoor Dry Bulb</p>
                </div>
              </div>

              <div className="flex gap-3 mb-6">
                <button onClick={resetSuperheat} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200 font-medium">Limpar</button>
                <button onClick={calculateSuperheat} className="flex-1 px-4 py-2 rounded-lg bg-brand-blue text-white font-bold hover:bg-blue-700 shadow-lg">Calculadora</button>
              </div>

              {targetSuperheat !== null && (
                <div className="bg-brand-light p-6 rounded-lg border border-gray-200 text-center">
                  <p className="text-gray-500 text-sm font-bold uppercase mb-2">Superaquecimento Alvo</p>
                  <div className="text-5xl font-black text-brand-blue">
                    {targetSuperheat}°F
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Margem de erro aceitável: ± 3°F</p>
                </div>
              )}
            </div>
          )}

          {/* Delta T Calculator */}
          {activeTab === 'deltat' && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800 mb-1">Delta T (Split de Temperatura)</h2>
                <p className="text-sm text-gray-500">Diferença de temperatura entre o ar de retorno e o ar de insuflamento.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ar de Retorno (°F)</label>
                  <input 
                    type="number" 
                    value={returnAir} 
                    onChange={(e) => setReturnAir(e.target.value)} 
                    placeholder="Ex: 75"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                  />
                  <p className="text-xs text-gray-400 mt-1">Return Air</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ar de Insuflamento (°F)</label>
                  <input 
                    type="number" 
                    value={supplyAir} 
                    onChange={(e) => setSupplyAir(e.target.value)} 
                    placeholder="Ex: 55"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue outline-none bg-white text-gray-900"
                  />
                  <p className="text-xs text-gray-400 mt-1">Supply Air</p>
                </div>
              </div>

              <div className="flex gap-3 mb-6">
                <button onClick={resetDeltaT} className="px-4 py-2 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200 font-medium">Limpar</button>
                <button onClick={calculateDeltaT} className="flex-1 px-4 py-2 rounded-lg bg-brand-blue text-white font-bold hover:bg-blue-700 shadow-lg">Calcular Split</button>
              </div>

              {deltaT !== null && (
                <div className={`p-6 rounded-lg border text-center ${deltaT >= 16 && deltaT <= 22 ? 'bg-green-50 border-green-200' : 'bg-brand-yellow/10 border-brand-yellow'}`}>
                  <p className="text-gray-500 text-sm font-bold uppercase mb-2">Delta T Atual</p>
                  <div className={`text-5xl font-black ${deltaT >= 16 && deltaT <= 22 ? 'text-green-600' : 'text-brand-blue'}`}>
                    {deltaT}°F
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {deltaT >= 16 && deltaT <= 22 
                      ? "Desempenho ideal (Faixa comum: 16°F - 22°F)" 
                      : "Fora da faixa ideal (Verificar fluxo de ar ou carga)"}
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* Electric Calculator */
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 animate-fade-in">
           <div className="mb-6">
             <h2 className="text-lg font-bold text-gray-800 mb-1">Capacidade do Cabo (Ampacity)</h2>
             <p className="text-sm text-gray-500">Selecione a bitola do cabo (AWG) para ver a amperagem suportada (Cobre, 75°C).</p>
           </div>

           <div className="mb-8">
             <label className="block text-sm font-medium text-gray-700 mb-2">Bitola do Cabo (AWG)</label>
             <select 
               value={selectedWire}
               onChange={(e) => calculateWireAmpacity(e.target.value)}
               className="w-full p-4 border border-gray-300 rounded-xl bg-white text-gray-900 text-lg font-medium focus:ring-2 focus:ring-brand-blue outline-none"
             >
               <option value="">Selecione o cabo...</option>
               {WIRE_GAUGE_AMPACITY.map((w) => (
                 <option key={w.gauge} value={w.gauge}>{w.gauge}</option>
               ))}
             </select>
           </div>

           {wireResult ? (
             <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-xl text-center animate-fade-in">
               <p className="text-yellow-800 text-sm font-bold uppercase mb-2">Suporta Até</p>
               <div className="text-6xl font-black text-brand-blue mb-2">
                 {wireResult.amps} <span className="text-2xl text-gray-500 font-bold">Amperes</span>
               </div>
               <div className="inline-block bg-white px-3 py-1 rounded-full text-xs text-gray-500 font-medium border border-gray-200 shadow-sm mt-2">
                 Aplicação Comum: {wireResult.desc}
               </div>
             </div>
           ) : (
             <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl text-center text-gray-400">
               <i className="fa-solid fa-bolt text-3xl mb-2"></i>
               <p>Selecione um cabo para ver a capacidade.</p>
             </div>
           )}
        </div>
      )}
    </div>
  );
};

export default TechnicalCalculator;