import './index.css'
import Banner from './components/Banner'
import MuroAlertas from './components/MuroAlertas'
import Divisor from './components/Divisor'
import DonarSection from './components/DonarSection'
import SolicitudSection from './components/SolicitudSection'
import Footer from './components/Footer'
import Modal from './components/Modal'

function App() {
  return (
    <>
      <Banner />
      <MuroAlertas />
      <Divisor />
      <DonarSection/>
      <SolicitudSection/>
      <Footer />
      <Modal />
    </>
  )
}

export default App