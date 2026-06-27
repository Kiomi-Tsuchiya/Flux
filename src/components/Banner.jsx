import React, { useEffect, useState } from 'react';
import { auth } from "../firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import logo from '../assets/logo.png'
import corazon from '../assets/corazon.png'
import banner1 from '../assets/banner1.png'
import banner2 from '../assets/banner2.png'
import banner3 from '../assets/banner3.png'

export default function Banner() {
  const [usuario, setUsuario] = useState(null);
  const [indiceImagen, setIndiceImagen] = useState(0);
  
  const imagenes = [banner1, banner2, banner3];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
    });

    
    const timer = setInterval(() => {
      setIndiceImagen((prev) => (prev + 1) % imagenes.length);
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [imagenes.length]);

  const cerrarSesion = () => {
    signOut(auth).then(() => {
      alert("Sesión cerrada");
    });
  };

  return (
    <header className="banner-container" style={{ position: 'relative', overflow: 'hidden', height: '400px' }}>
      
      
      {imagenes.map((img, i) => (
        <img
          key={i}
          className="banner-img"
          src={img}
          alt=""
          style={{
            position: 'absolute', 
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: indiceImagen === i ? 1 : 0,
            transition: 'opacity 1s ease-in-out',
            zIndex: indiceImagen === i ? 1 : 0
          }}
        />
      ))}
      
      
      <div className="banner-overlay" style={{ zIndex: 5, position: 'relative', pointerEvents: 'none' }}>
        <div className="logo-wrapper">
          <img className="logo-img" src={logo} alt="Flux" />
        </div>
        <img className="corazon-img" src={corazon} alt="" />
      </div>

    
      {usuario && (
        <button 
          className="btn-logout-header" 
          onClick={cerrarSesion}
          style={{ 
            zIndex: 20,             
            position: 'absolute',    
            top: '20px',             
            right: '20px',          
          
            backgroundColor: 'rgba(255, 255, 255, 0.6)', 
            color: '#E34744',                           
            border: '2px solid #ffffff',                 

            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: 'bold',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease' 
          }}
        >
          Cerrar Sesión
        </button>
      )}
    </header>
  );
}