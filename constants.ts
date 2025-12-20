import { ServiceType, PriorityLevel } from './types';

export const SYSTEM_TYPES = [
  'Split System',
  'Package Unit',
  'Mini-split',
  'Rooftop Unit (RTU)',
  'Heat Pump',
  'Furnace',
  'Air Handler',
  'Chiller'
];

export const BRANDS = [
  'Carrier',
  'Trane',
  'Lennox',
  'Goodman',
  'Rheem',
  'York',
  'Daikin',
  'Mitsubishi',
  'LG',
  'Samsung',
  'Outra'
];

export const REFRIGERANTS = [
  'R-410A',
  'R-22',
  'R-32',
  'R-134a',
  'R-404A',
  'Outro'
];

export const DIAGNOSTIC_CHECKLIST = [
  'Verificação do Termostato',
  'Filtro de Ar (Sujo/Limpo)',
  'Dreno de Condensado',
  'Serpentina do Evaporador',
  'Serpentina do Condensador',
  'Voltagem e Amperagem',
  'Nível de Gás Refrigerante',
  'Capacitor de Partida',
  'Motor do Ventilador',
  'Contatoras e Relés',
  'Verificação de Vazamentos'
];

// --- Electric Specific Constants ---

export const ELECTRICAL_CHECKLIST = [
  'Tensão Entrada (Main Voltage)',
  'Teste de Carga (Load Test)',
  'Aperto de Conexões (Torque)',
  'Condição dos Cabos/Fios',
  'Aterramento (Grounding)',
  'Teste de Disjuntores (Breakers)',
  'Teste GFCI / AFCI',
  'Inspeção Visual (Queimado/Corrosão)',
  'Rotulagem do Painel',
  'Detector de Fumaça/CO',
  'Polaridade das Tomadas'
];

export const PANEL_TYPES = [
  'Painel Principal (Main Service)',
  'Sub-Painel (Sub-panel)',
  'Caixa de Fusíveis',
  'Transfer Switch (Gerador)',
  'Desconexão Externa',
  'Medidor (Meter Can)'
];

export const WIRING_TYPES = [
  'Cobre (Copper)',
  'Alumínio (Aluminum)',
  'Romex (NM-B)',
  'Conduit (THHN)',
  'Knob and Tube (Antigo)',
  'Cloth Covered (Tecido)'
];

export const AMPERAGE_RATINGS = [
  '60A',
  '100A',
  '125A',
  '150A',
  '200A',
  '400A',
  'Outro'
];

export const BREAKER_BRANDS = [
  'Square D (Schneider)',
  'Siemens',
  'Eaton / Cutler-Hammer',
  'GE',
  'Murray',
  'Zinsco (Obsol.)',
  'Federal Pacific (Obsol.)',
  'Outra'
];

// Wire Gauge Ampacity (Copper 75°C Col)
export const WIRE_GAUGE_AMPACITY = [
  { gauge: '14 AWG', amps: 15, desc: 'Iluminação, Tomadas 15A' },
  { gauge: '12 AWG', amps: 20, desc: 'Tomadas Cozinha, AC pequeno' },
  { gauge: '10 AWG', amps: 30, desc: 'Secadora, Aquecedor Água, AC' },
  { gauge: '8 AWG', amps: 50, desc: 'Fogão Elétrico, AC Médio' },
  { gauge: '6 AWG', amps: 65, desc: 'Forno Grande, AC Central' },
  { gauge: '4 AWG', amps: 85, desc: 'Entrada Serviço 100A (Sub)' },
  { gauge: '3 AWG', amps: 100, desc: 'Entrada Serviço 100A' },
  { gauge: '2 AWG', amps: 115, desc: 'Entrada Serviço' },
  { gauge: '1 AWG', amps: 130, desc: 'Entrada Serviço' },
  { gauge: '1/0 AWG', amps: 150, desc: 'Entrada Serviço 150A' },
  { gauge: '2/0 AWG', amps: 175, desc: 'Entrada Serviço 200A' },
  { gauge: '4/0 AWG', amps: 230, desc: 'Entrada Serviço' }
];

export const MOCK_MATERIALS = [
  // Electrical
  { id: 'm1', name: 'Capacitor 35/5 uF', price: 25.00, category: 'Elétrica' },
  { id: 'm2', name: 'Contatora 2 Polos 30A', price: 35.00, category: 'Elétrica' },
  { id: 'm7', name: 'Capacitor 45/5 uF', price: 28.00, category: 'Elétrica' },
  { id: 'm8', name: 'Contatora 1 Polo 30A', price: 22.00, category: 'Elétrica' },
  { id: 'm9', name: 'Transformador 24V 40VA', price: 45.00, category: 'Elétrica' },
  { id: 'm10', name: 'Hard Start Kit (Compressor Saver)', price: 65.00, category: 'Elétrica' },
  { id: 'm5', name: 'Fusível 3A/5A (Placa)', price: 5.00, category: 'Elétrica' },
  { id: 'e1', name: 'Disjuntor 20A 1-Polo', price: 12.00, category: 'Elétrica' },
  { id: 'e2', name: 'Disjuntor 20A 2-Polos', price: 25.00, category: 'Elétrica' },
  { id: 'e3', name: 'Tomada GFCI 15A', price: 28.00, category: 'Elétrica' },
  { id: 'e4', name: 'Interruptor Simples', price: 4.50, category: 'Elétrica' },
  { id: 'e5', name: 'Cabo Romex 12/2 (pé)', price: 1.20, category: 'Elétrica' },
  
  // Refrigerant
  { id: 'm3', name: 'Gás R-410A (lb)', price: 40.00, category: 'Refrigerante' },
  { id: 'm11', name: 'Gás R-22 (lb)', price: 120.00, category: 'Refrigerante' },
  { id: 'm12', name: 'Nitrogênio (Teste de Vazamento)', price: 15.00, category: 'Refrigerante' },
  
  // Maintenance / Hardware
  { id: 'm4', name: 'Filtro de Ar 20x20x1', price: 12.00, category: 'Manutenção' },
  { id: 'm13', name: 'Filtro de Ar 16x25x1', price: 12.00, category: 'Manutenção' },
  { id: 'm6', name: 'Tubo de Isolação 3/4"', price: 8.00, category: 'Hardware' },
  { id: 'm14', name: 'Dreno PVC 3/4" (10ft)', price: 10.00, category: 'Hardware' },
  { id: 'm15', name: 'Sensor de Chama (Flame Sensor)', price: 32.00, category: 'Hardware' },
  { id: 'm16', name: 'Ignitor de Superfície Quente', price: 85.00, category: 'Hardware' },
  { id: 'm17', name: 'Limpeza de Serpentina (Químico)', price: 45.00, category: 'Manutenção' }
];