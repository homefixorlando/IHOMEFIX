import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewService from './pages/NewService';
import ServiceExecution from './pages/ServiceExecution';
import HvacCalculator from './pages/HvacCalculator';
import PartsCatalog from './pages/PartsCatalog';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new" element={<NewService />} />
          <Route path="/service/:id" element={<ServiceExecution />} />
          <Route path="/calculator" element={<HvacCalculator />} />
          <Route path="/catalog" element={<PartsCatalog />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;