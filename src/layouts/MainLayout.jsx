// src/layouts/MainLayout.jsx
// Shell for public pages (Landing, Login, Register).
// These pages manage their own headers, so this layout is a transparent pass-through.
import { Outlet } from 'react-router-dom'

function MainLayout() {
  return <Outlet />
}

export default MainLayout
