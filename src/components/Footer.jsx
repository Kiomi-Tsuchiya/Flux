import { useEffect } from 'react'
import logo2 from '../assets/logo2.jpeg'

export default function Footer() {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.L && !window._mapInitialized) {
        window._mapInitialized = true

        const map = window.L.map('map').setView([-12.046374, -77.042793], 13)

        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map)

        const puntos = [
          { nombre: 'Hospital Loayza', lat: -12.0450, lng: -77.0428 },
          { nombre: 'Clínica Delgado', lat: -12.1122, lng: -77.0298 },
          { nombre: 'INSN Breña', lat: -12.0589, lng: -77.0485 },
          { nombre: 'Punto Flux - Miraflores', lat: -12.1213, lng: -77.0296 }
        ]

        puntos.forEach(p => {
          window.L.marker([p.lat, p.lng])
            .addTo(map)
            .bindPopup(`<b>${p.nombre}</b><br>Disponible para donar ahora.`)
        })
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-left">
          <img src={logo2} alt="Flux" className="logo-footer" />
          <span className="footer-msg">
            ENCUENTRA TU PUNTO DE DONACIÓN MÁS CERCANO EN LIMA.
          </span>
        </div>
        <div id="map" className="footer-right"></div>
      </div>

      <div className="footer-bottom">
        <hr className="footer-hr" />
        <p>2026 Flux - Cibertec</p>
      </div>
    </footer>
  )
}