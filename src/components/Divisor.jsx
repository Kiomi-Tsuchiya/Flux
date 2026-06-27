import { useEffect, useState } from 'react';
import { db } from "../firebaseConfig";
import { collection, onSnapshot } from "firebase/firestore";

export default function Divisor() {
  const [totalDonantes, setTotalDonantes] = useState(0);
  const CANTIDAD_BASE = 45; 

  useEffect(() => {
    const escuchaActiva = onSnapshot(collection(db, "usuarios"), (consulta) => {
      setTotalDonantes(CANTIDAD_BASE + consulta.size);
    });

    return () => escuchaActiva();
  }, []);

  return (
    <div className="divisor" style={{ textAlign: 'center', padding: '30px 0' }}>
      <div 
        className="divisor-donantes" 
        style={{ fontSize: '35px', fontWeight: 'bold', color: '#E63946' }}
      >
        {totalDonantes} USUARIOS REGISTRADOS ESTA SEMANA
      </div>
      <hr/>
    </div>
  );
}