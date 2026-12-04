import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { missingHostingOrigin } from './hosting'
import './index.css'

try { if (localStorage.getItem('ts-theme') === 'light') document.documentElement.dataset.theme = 'light' } catch { /* bỏ qua */ }

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {missingHostingOrigin ? <main className="container-x py-16">Hãy điền địa chỉ HTTPS của backend vào mục techstore-api-origin trong index.html để mở cửa hàng.</main> : <App />}
  </React.StrictMode>,
)
