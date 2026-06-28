import React from 'react'
import {Routes, Route} from 'react-router-dom'
import Home from './pages/Home'
import Result from './pages/Result'
import BuyCredit from './pages/BuyCredit'
import History from './pages/History'
import Dashboard from './pages/Dashboard'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
// import { SignInButton } from '@clerk/clerk-react'
import { ToastContainer, toast } from 'react-toastify';
// import 'react-toastify/dist/reactTostify.css';

const App = () => {
  return (
    <div className='min-h-screen bg-slate-50'>
      <ToastContainer position='bottom-right' />
      <Navbar />
      {/* <SignInButton /> */}
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/result' element={<Result/>} />
        <Route path='/buy' element={<BuyCredit/>} />
        <Route path='/history' element={<History/>} />
        <Route path='/dashboard' element={<Dashboard/>} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
