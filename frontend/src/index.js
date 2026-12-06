import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Automatically attach JWT token to all backend API requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const url = config.url || '';
  if (
    token &&
    !config.headers.Authorization &&
    (url.includes('ruh-dance-project.onrender.com') || url.includes('localhost:5000') || url.startsWith('/api'))
  ) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
