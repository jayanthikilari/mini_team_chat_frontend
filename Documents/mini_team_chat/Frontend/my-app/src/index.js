import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { getAuth } from './utils/auth';
import './styles.css';

getAuth(); // set token header on app start

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
