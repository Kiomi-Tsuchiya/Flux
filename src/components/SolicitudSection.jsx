import img2 from '../assets/img2.jpeg'

export default function SolicitudSection({ abrirModal }) {
  return (
    <section className="solicitud-section">
      <div className="solicitud-container">
        <img className="solicitud-img" src={img2} alt="" />
      </div>
      <div className="solicitud-sub">
        <span>NO ESTÁS SOLO EN ESTA EMERGENCIA</span>
        <div>
          Registra los datos del paciente y permite que nuestra comunidad 
          de donantes te ayude a salvar una vida.
        </div>
        <button onClick={() => window.cargarFormulario('alerta_1')}>SOLICITAR DONACIÓN</button>
      </div>
    </section>
  )
}