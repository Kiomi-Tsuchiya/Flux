import React, { useState, useEffect } from 'react';
import { db, auth } from "../firebaseConfig";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

const alertasEstaticas = [
  { id: 'p1', tipo: 'A+', paciente: 'Lucía M.', lugar: 'Hospital Loayza', unidades: 2 },
  { id: 'p2', tipo: 'O-', paciente: 'Mateo G.', lugar: 'INSN', unidades: 3 },
  { id: 'p3', tipo: 'B+', paciente: 'Ricardo M.', lugar: 'H. Almenara', unidades: 3 },
  { id: 'p4', tipo: 'AB+', paciente: 'Carlos R.', lugar: 'Hospital Rebagliati', unidades: 2 },
];

export default function MuroAlertas() {
  const [listaAlertas, setListaAlertas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {};

    try {
      const q = query(collection(db, "alertas"), orderBy("fecha", "asc"));

      unsubscribe = onSnapshot(q, 
        (snapshot) => {
          const alertasFirebase = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setListaAlertas([...alertasEstaticas, ...alertasFirebase]);
          setCargando(false);
        },
        (error) => {
          console.warn("Error al conectar con Firebase. Cargando modo demostración (alertas estáticas).", error);
          setListaAlertas(alertasEstaticas);
          setCargando(false);
        }
      );
    } catch (err) {
      console.error("Firebase no está configurado correctamente.", err);
      setListaAlertas(alertasEstaticas);
      setCargando(false);
    }

    return () => unsubscribe();
  }, []);

  const moverDerecha = () => {
    const contenedor = document.getElementById('cardsWindow');
    if (contenedor) contenedor.scrollBy({ left: contenedor.offsetWidth, behavior: 'smooth' });
  };

  const moverIzquierda = () => {
    const contenedor = document.getElementById('cardsWindow');
    if (contenedor) contenedor.scrollBy({ left: -contenedor.offsetWidth, behavior: 'smooth' });
  };

  if (cargando) {
    return (
      <section className="muro-section" style={{ padding: '50px' }}>
        <p style={{ color: '#e63946', fontWeight: 'bold' }}>CARGANDO ALERTAS...</p>
      </section>
    );
  }

  return (
    <section className="muro-section">
      <h2 className="muro-titulo">MURO DE ALERTAS</h2>
      <div className="slider-container" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        <button className="arrow-btn btn-prev" onClick={moverIzquierda}>&#10094;</button>
        <div className="cards-window" id="cardsWindow" style={{ overflowX: 'hidden', display: 'flex', width: '100%' }}>
          <div className="cards-flex" style={{ display: 'flex', gap: '20px' }}>
            {listaAlertas.map((alerta) => (
              <article className="muro-card" key={alerta.id}>
                <span className={`urgencia-tag ${alerta.unidades >= 4 ? 'critica' : ''}`}>
                  URGENCIA {alerta.unidades >= 4 ? 'CRÍTICA' : alerta.unidades >= 2 ? 'ALTA' : 'MEDIA'}
                </span>
                <div className="card-info">
                  <p>Tipo: <strong>{alerta.tipo}</strong></p>
                  <p>Paciente: <strong>{alerta.paciente}</strong></p>
                  <p>Lugar: <strong>{alerta.lugar}</strong></p>
                  <p>Necesita: <strong>{alerta.unidades} unidades</strong></p>
                </div>
                <button className="btn-donar-card" onClick={() => window.cargarFormulario(auth && auth.currentUser ? 'confirmar_1' : 'login', auth && auth.currentUser ? alerta : null)}> Donar</button>
              </article>
            ))}
          </div>
        </div>
        <button className="arrow-btn btn-next" onClick={moverDerecha}>&#10095;</button>
      </div>
    </section>
  );
}