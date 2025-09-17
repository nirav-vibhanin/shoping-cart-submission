import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import TestComponent from './TestComponent';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 p-8">
        <TestComponent />
        <Toaster position="top-right" />
      </div>
    </BrowserRouter>
  </React.StrictMode>,
);
