import { useEffect } from 'react'
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";

let datosTemporales = { nombre: "", dni: "" };

const validarNombre = (n) => /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]{3,50}$/.test(n.trim());
const validarDNI = (d) => /^\d{8}$/.test(d);
const validarCelular = (c) => /^9\d{8}$/.test(c);
const validarCorreo = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const plantillas = {
    registro_1: `
        <h2>Únete a la red de donantes de flux</h2>
        <label>Nombres y Apellidos</label>
        <input type="text" id="nombre">
        <div style="display:flex; gap:10px;">
            <div style="flex:1;"><label>DNI</label><input type="text" id="dni"></div>
            <div style="flex:1;"><label>Grupo Sanguíneo</label>
                <select id="tipo">
                    <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                    <option>O+</option><option>O-</option><option>AB+</option><option>AB-</option>
                </select>
            </div>
        </div>
        <label>¿Has donado antes?</label>
        <div style="display:flex; gap:20px; margin-bottom:15px;">
            <label><input type="radio" name="donado"> Sí</label>
            <label><input type="radio" name="donado"> No</label>
        </div>
        <button class="btn-flux" onclick="window.validarPaso1()">Siguiente</button>
    `,
    registro_2: `
        <h2>Configura tu acceso a flux</h2>
        <label>Correo electrónico</label>
        <input type="email" id="reg_email" placeholder="ejemplo@correo.com">
        <label>Contraseña</label>
        <input type="password" id="reg_pass">
        <label>Confirmar contraseña</label>
        <input type="password" id="reg_pass_confirm">
        <div style="display:flex; gap:10px; margin-top:15px;">
            <button class="btn-volver" onclick="window.cargarFormulario('registro_1')">Volver</button>
            <button class="btn-flux" onclick="window.ejecutarRegistro()">Finalizar Registro</button>
        </div>
    `,
    confirmar_1: (d) => `
        <h2>Confirma tu ayuda para ${d.paciente}</h2>
        <div class="confirmacion-info">
            <p><strong>Lugar:</strong> ${d.lugar}</p>
            <p><strong>Tipo:</strong> ${d.tipo}</p>
            <p><strong>Horario:</strong> 08:00 AM - 04:00 PM</p>
        </div>
        <button class="btn-flux" onclick="window.cargarFormulario('confirmar_2')" style="margin: 20px;">
        Confirmar que iré a donar
        </button>
    `,
    confirmar_2: (d) => `
        <h2>¡Gracias por el primer paso!</h2>
        <p>Tu voluntad de ayudar ha sido notificada al familiar y al hospital.</p>
        <ol style="text-align: left; margin: 15px;">
            <li>Lleva tu DNI físico.</li>
            <li>Acude al ${d.lugar}.</li>
            <li>Indica que vienes por ${d.paciente}.</li>
        </ol>
        <button class="btn-flux" onclick="window.cerrarModal()" >Volver a inicio</button>
    `,
    alerta_1: `
        <h2>NUEVA ALERTA DE EMERGENCIA</h2>
        <label>Nombres y Apellidos del Paciente</label>
        <input type="text" id="paciente_nombre">
        <div style="display:flex; gap:10px;">
            <div style="flex:1;"><label>DNI</label><input type="text" id="paciente_dni"></div>
            <div style="flex:1;"><label>Grupo Sanguíneo</label>
                <select id="paciente_tipo">
                    <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                    <option>O+</option><option>O-</option><option>AB+</option><option>AB-</option>
                </select>
            </div>
        </div>
        <div style="display:flex; gap:10px;">
            <div style="flex:1;"><label>Celular de contacto</label><input type="tel" id="contacto_celular"></div>
            <div style="flex:1;"><label>Correo de contacto</label><input type="email" id="contacto_email"></div>
        </div>
        <label>Hospital</label><input type="text" id="hospital">
        <button class="btn-flux" onclick="window.validarPasoAlerta1()">SIGUIENTE</button>
    `,
    alerta_2: `
        <h2>NUEVA ALERTA DE EMERGENCIA</h2>
        <label>Nombre del Médico Tratante</label>
        <input type="text" id="medico_nombre" placeholder="Ej: Dr. Juan Pérez">
        <div style="display:flex; gap:10px;">
        <div style="flex:1;"><label>Nro. de Colegiatura CMP</label><input type="text" id="medico_cmp"></div>
        <div style="flex:1;"><label>Código de atención hospitalaria</label><input type="text" id="codigo_atencion"></div>
        </div>
        <label>Nota médica breve</label>
        <textarea id="nota_medica" style="width:100%; height:80px; border-radius:5px; border:1px solid #ccc; padding:10px;"></textarea>
        <label style="display:flex; gap:10px; align-items:center; margin: 15px 0; font-size: 0.9em;">
        <input type="checkbox" id="certificacion_real"> Certifico que esta solicitud de sangre es real y urgente.
        </label>
        <button class="btn-flux" onclick="window.publicarAlertaFinal()">PUBLICAR ALERTA</button>
    `,

    alerta_3: `
        <h2>¡Alerta publicada con éxito!</h2>
        <p>Hemos notificado a todos los donantes compatibles.</p>
        <button class="btn-flux" onclick="window.cerrarModal()">Volver a inicio</button>

    `,
    login: `
        <h1>¡Bienvenido, Héroe!</h1>
        <label>Correo electrónico</label>
        <input type="email" id="login_email">
        <label>Contraseña</label>
        <input type="password" id="login_pass">
        <button class="btn-flux" onclick="window.ejecutarLogin()">Ingresar a Flux</button>
        <div style="margin-top:10px;">
        <a href="#" onclick="window.cargarFormulario('registro_1')">¿Aún no eres donante? Regístrate</a>
        </div>

    `
};

export default function Modal() {
    useEffect(() => {
        let datosConfirmacion = null;

        window.cargarFormulario = (tipo, datos = null) => {
            if (tipo === 'alerta_1' && !auth.currentUser) {
                alert("Inicia sesión para publicar una alerta.");
                return window.cargarFormulario('login');
            }
            const modal = document.getElementById('modal-dinamico');
            const contenido = document.getElementById('contenido-formulario');
            if (tipo === 'confirmar_1' && datos) datosConfirmacion = datos;
            let plantilla = plantillas[tipo];
            let html = typeof plantilla === 'function' ? plantilla(datos || datosConfirmacion) : plantilla;
            if (html) {
                contenido.innerHTML = html;
                modal.classList.add('active');
            }
        };

        window.cerrarModal = () => {
            document.getElementById('modal-dinamico').classList.remove('active');
            datosConfirmacion = null; 
        };

        window.validarPaso1 = () => {
            const nombre = document.getElementById('nombre')?.value.trim() || '';
            const dni = document.getElementById('dni')?.value.trim() || '';
            const tipo = document.getElementById('tipo')?.value;

            if (!nombre) return alert("Por favor, ingresa tu nombre completo.");
            if (!validarNombre(nombre)) return alert("El nombre debe tener solo letras (mínimo 3 caracteres).");
            
            if (!dni) return alert("Por favor, ingresa tu número de DNI.");
            if (!validarDNI(dni)) return alert("El DNI debe tener exactamente 8 dígitos numéricos.");

            datosTemporales = { nombre, dni, tipo };
            window.cargarFormulario('registro_2');
        };

        let datosAlerta = {}; 
        window.validarPasoAlerta1 = () => {
            const pNombre = document.getElementById('paciente_nombre')?.value.trim() || '';
            const pDni = document.getElementById('paciente_dni')?.value.trim() || '';
            const pCelular = document.getElementById('contacto_celular')?.value.trim() || '';
            const pCorreo = document.getElementById('contacto_email')?.value.trim() || '';
            const pHospital = document.getElementById('hospital')?.value.trim() || '';

            if (!pNombre) return alert("Ingresa el nombre del paciente.");
            if (!validarNombre(pNombre)) return alert("El nombre del paciente solo puede contener letras.");
            
            if (!pDni) return alert("Ingresa el DNI del paciente.");
            if (!validarDNI(pDni)) return alert("DNI inválido (deben ser 8 números).");
            
            if (!pCelular) return alert("Ingresa un número de celular.");
            if (!validarCelular(pCelular)) return alert("El celular debe empezar con 9 y tener 9 dígitos.");
            
            if (!pCorreo) return alert("Ingresa un correo de contacto.");
            if (!validarCorreo(pCorreo)) return alert("El formato de correo no es válido.");
            
            if (!pHospital) return alert("Debes indicar el hospital o centro de salud.");

            datosAlerta = { 
                paciente: pNombre, 
                dni: pDni, 
                celular: pCelular, 
                correo: pCorreo, 
                tipo: document.getElementById('paciente_tipo').value, 
                lugar: pHospital 
            };
            window.cargarFormulario('alerta_2');
        };

        window.publicarAlertaFinal = async () => {
            const medico = document.getElementById('medico_nombre')?.value.trim() || '';
            const cmp = document.getElementById('medico_cmp')?.value.trim() || '';
            const codigo = document.getElementById('codigo_atencion')?.value.trim() || '';
            const nota = document.getElementById('nota_medica')?.value.trim() || '';
            const check = document.getElementById('certificacion_real');
            const btn = document.querySelector('.btn-flux[onclick="window.publicarAlertaFinal()"]');

            if (!medico) return alert("Ingresa el nombre del médico tratante.");
            if (!validarNombre(medico)) return alert("El nombre del médico solo debe contener letras.");
            if (!cmp) return alert("El CMP es obligatorio.");
            if (!/^\d{4,6}$/.test(cmp)) return alert("El CMP debe ser un número válido (4 a 6 dígitos).");
            if (!codigo) return alert("Ingresa el código de atención hospitalaria.");
            if (!check?.checked) return alert("Es obligatorio certificar que la alerta es real y urgente.");

            try {
                btn.innerText = "PROCESANDO...";
                btn.disabled = true;
                
                await addDoc(collection(db, "alertas"), { 
                    ...datosAlerta, 
                    medico, 
                    cmp, 
                    codigo_atencion: codigo, 
                    nota_medica: nota, 
                    fecha: new Date() 
                });

                window.cargarFormulario('alerta_3');
            } catch (e) {
                btn.innerText = "PUBLICAR ALERTA";
                btn.disabled = false;
                alert("Hubo un problema al publicar: " + e.message);
            }
        };

        window.ejecutarRegistro = async () => {
            const email = document.getElementById('reg_email')?.value.trim() || '';
            const pass = document.getElementById('reg_pass')?.value || '';
            const confirm = document.getElementById('reg_pass_confirm')?.value;
            const btn = document.querySelector('.btn-flux[onclick="window.ejecutarRegistro()"]');

            if (!email) return alert("El correo es obligatorio.");
            if (!validarCorreo(email)) return alert("Por favor, ingresa un correo electrónico válido.");
            if (pass.length < 6) return alert("La contraseña debe tener al menos 6 caracteres.");
            if (pass !== confirm) return alert("Las contraseñas no coinciden.");

            try {
                btn.innerText = "PROCESANDO...";
                btn.disabled = true;
                const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
                await addDoc(collection(db, "usuarios"), {
                    uid: userCredential.user.uid,
                    ...datosTemporales,
                    email: email,
                    fecha: new Date()
                });
                alert("¡Cuenta creada con éxito! Bienvenido a la comunidad Flux.");
                window.cerrarModal();
            } catch (e) {
                btn.innerText = "Finalizar Registro";
                btn.disabled = false;
                if (e.code === 'auth/email-already-in-use') alert("Este correo ya está registrado.");
                else alert("Error al registrar: " + e.message);
            }
        };

        window.ejecutarLogin = async () => {
            const email = document.getElementById('login_email').value.trim();
            const pass = document.getElementById('login_pass').value;

            if (!email || !pass) return alert("Por favor, completa ambos campos para ingresar.");

            try {
                await signInWithEmailAndPassword(auth, email, pass);
                alert("¡Bienvenido de vuelta a Flux!");
                window.cerrarModal();
            } catch (e) { 
                if (e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') {
                    alert("Credenciales incorrectas. Verifica tu correo y contraseña.");
                } else {
                    alert("No se pudo iniciar sesión. Inténtalo de nuevo.");
                }
            }
        };
    }, []);
    return (
        <div id="modal-dinamico" className="modal-overlay">
            <div className="modal-content">
                <button onClick={() => window.cerrarModal()} style={{ float:'right', border:'none', background:'none', cursor:'pointer'}}>✕</button>
                <div id="contenido-formulario"></div>
            </div>
        </div>
    );
}