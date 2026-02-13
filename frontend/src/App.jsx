import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './Pages/Dashboard';
import Details from './Pages/Details';
import Menu from './components/Menu';
import Login from './Pages/Login';
import Pending from './Pages/Pending';
import All from './Pages/All';
import Reco from './Pages/Reco';
import History from './Pages/History';
import Piechart from './Pages/Piechart';
import Protected from './components/Protected';
import NfoTransactions from './Pages/NfoTransactions';
import NfoSchemes from './Pages/NfoSchemes';
import MfTransForm from './Pages/MfTransForm';
import MfTransSuccess from './components/MfTransSuccess';

function App() {

  return (
    <>
      <Router>
        <div className='flex'>
          <Menu />
          <div className='flex-1 min-w-0'>
            <Routes>
            <Route path="/" element={<Protected><Dashboard /> </Protected>} />
            <Route path="/mf-trans-form" element={<Protected><MfTransForm /> </Protected>} />
            <Route path="/mf-trans-success" element={<Protected><MfTransSuccess /></Protected>} />
            <Route path="/pending-transaction/details/" element={<Protected><Details /></Protected>} />
            <Route path="/pending-transaction" element={<Protected><Pending /></Protected>} />
            <Route path="/all-transaction" element={<Protected><All /></Protected>} />
            <Route path="/transactions-reco" element={<Protected><Reco /></Protected>} />
            <Route path="/transaction-history" element={<Protected><History /></Protected>} />
            <Route path="/nfo-transactions" element={<Protected><NfoTransactions /></Protected>} />
            <Route path="/nfo-schemes" element={<Protected><NfoSchemes /></Protected>} />
            <Route path='/login' element={<Login />} />
            <Route path='/piechart' element={<Piechart />} />
            </Routes>
          </div>
        </div>
      </Router>
    </>
  );
}

export default App;
