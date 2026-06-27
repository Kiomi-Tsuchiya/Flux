import React, { useState } from 'react';
import img1 from '../assets/img1.jpeg';

export default function DonarSection({ abrirModal }) {
  const [verGuia, setVerGuia] = useState(false);
  const [claseAnimacion, setClaseAnimacion] = useState('animacion-entrada');

  const toggleContenido = () => {
    setClaseAnimacion('animacion-salida');

    setTimeout(() => {
      setVerGuia(!verGuia);
      setClaseAnimacion('animacion-entrada');
    }, 300); 
  };

  return (
    <section className="donar-section">
      <div className="donar-container">
        <div className="donar-left">
          <div className="img-anchor">
            <img src={img1} alt="" className="donar-img" />
            <div className="donar-boton">
              <span>EL PERÚ TE NECESITA EN SUS VENAS.</span>
              <button id="btn-intercambio" onClick={toggleContenido}>
                {verGuia ? "SOBRE NOSOTROS" : "GUÍA DEL DONANTE"}
              </button>
            </div>
          </div>
        </div>

        <div className="donar-right">
          <span>{verGuia ? "REQUISITOS PARA DONAR" : "SOBRE NOSOTROS"}</span>
          <div className={`donar-presentacion ${claseAnimacion}`}>
            {!verGuia ? (
              <>
                Flux nace como una respuesta digital a la escasez de donantes voluntarios. 
                A través de un sistema de validación médica riguroso, centralizamos las 
                alertas de emergencia para que la ayuda llegue exactamente donde más se 
                necesita, sin demoras ni intermediarios.
              </>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '1.6' }}>
                <li>• Estar en ayunas (mínimo 4 horas).</li>
                <li>• Ser mayor de 18 y menor de 65 años.</li>
                <li>• Pesar más de 50 kilos y sentirte bien hoy.</li>
                <li>• No haber tomado medicamentos en las últimas 24h.</li>
                <li>• No haber consumido alcohol en las últimas 48h.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}