# Flux

Red web de donación de sangre: conecta a personas que necesitan sangre con donantes dispuestos a ayudar.

Estado: MVP de portafolio, desarrollado en el segundo ciclo de la carrera. Todos los datos de la demo son ficticios.

Demo en vivo: (https://flux-psi-eight.vercel.app)

![Página principal](docs/captura-inicio.PNG)
![Formulario de alerta](docs/captura-alerta.PNG)

## Qué se puede hacer

- Registrarse como donante con nombre, DNI, grupo sanguíneo, correo y contraseña.
- Iniciar sesión con correo y contraseña.
- Solicitar una donación publicando una alerta de emergencia: datos del paciente, contacto, hospital, médico tratante (nombre, CMP y código de atención), nota médica y certificación de que la solicitud es real y urgente.
- Ver el muro de alertas, actualizado en tiempo real.
- Confirmar asistencia para donar desde una alerta.

## Cuenta de prueba

Para probar sin registrarte puedes entrar con:

- Correo: test@gmail.com
- Contraseña: 123456

Es una cuenta creada solo para la demo. Por favor, no ingreses datos reales de nadie.

## Tecnologías

- React y Vite
- Firebase Authentication (correo y contraseña)
- Cloud Firestore (base de datos NoSQL)
- Vercel (despliegue)

## Cómo funciona

- Los formularios (registro, login, alerta y confirmación) se muestran en un modal dinámico con plantillas y validaciones de nombre, DNI (8 dígitos), celular (9 dígitos, empieza con 9), correo y CMP.
- El registro crea el usuario en Authentication y guarda su perfil en la colección usuarios.
- Publicar una alerta guarda un documento en la colección alertas.
- El muro de alertas escucha los cambios de Firestore en tiempo real. Si la conexión falla, muestra alertas de ejemplo en modo demostración, para que la página no se rompa.

| Colección | Contenido |
|-----------|-----------|
| usuarios | Perfil del donante: uid, nombre, DNI, grupo sanguíneo, correo y fecha |
| alertas | Datos del paciente y de contacto, hospital, médico tratante, nota médica y fecha |

## Cómo correrlo en tu computadora

Cada persona necesita su propio proyecto de Firebase: la base de datos de la demo no es de acceso libre.

1. Instala [Node.js](https://nodejs.org/) (versión LTS).
2. Clona el repositorio e instala las dependencias:
   ```bash
   git clone [URL-DE-ESTE-REPOSITORIO]
   cd [NOMBRE-DE-LA-CARPETA]
   npm install
   ```
3. En la [consola de Firebase](https://console.firebase.google.com):
   - Crea un proyecto.
   - En Authentication, Sign-in method, activa Correo electrónico/contraseña.
   - En Firestore Database, crea la base de datos y pega las reglas de seguridad de la sección siguiente.
   - En Configuración del proyecto, Tus apps, registra una app web y copia su configuración.
4. Crea un archivo `.env` en la raíz (puedes copiar `.env.example`) y completa tus valores:
   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```
5. Inicia el proyecto:
   ```bash
   npm run dev
   ```
   Se abrirá en `http://localhost:5173`.

Si cambias el `.env`, detén el servidor (Ctrl + C) y vuelve a ejecutar `npm run dev`: Vite solo lee las variables al arrancar.

## Reglas de seguridad de Firestore

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /usuarios/{docId} {
      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid;
      allow read: if request.auth != null
                  && resource.data.uid == request.auth.uid;
      allow update, delete: if false;
    }

    match /alertas/{alertaId} {
      allow create: if request.auth != null;
      allow read: if true;
      allow update, delete: if false;
    }

  }
}
```

- usuarios: solo se puede crear un perfil con sesión iniciada y a nombre de uno mismo (el uid del documento debe coincidir con el de quien lo crea). Cada persona lee únicamente su propio perfil. Nadie edita ni borra desde la app.
- alertas: crear exige sesión iniciada y leer es público (es el muro). Nadie edita ni borra desde la app.
- Todo lo que no está en las reglas queda bloqueado por defecto.

## Decisiones de seguridad

- La configuración web de Firebase no es secreta. Viaja al navegador de cualquiera que abra la página, así que se puede ver. La seguridad real la dan las reglas de Firestore y la autenticación. Se usan variables de entorno (`.env`) para mantener el repositorio limpio y poder cambiar de proyecto sin tocar el código, no para ocultar la clave.
- Las validaciones del formulario sirven para la experiencia de usuario, no para la seguridad: quien no use la página puede saltárselas. Por eso la autorización se impone en las reglas.
- Se sigue el principio de mínimo privilegio: cada persona accede solo a lo que necesita.
- Los archivos `.env` y `dist` están en `.gitignore`.

## Limitaciones conocidas

- La verificación del médico es declarativa. La app pide un CMP y datos de atención, pero no los comprueba contra ningún registro oficial. Una versión real necesitaría convenios con hospitales o validación del CMP.
- Las alertas son públicas y guardan datos de contacto del paciente. En esta demo son ficticios; en producción habría que separar la información pública de la privada.
- Para publicar una alerta hace falta iniciar sesión (lo exigen las reglas), pero el formulario todavía no avisa de forma clara a quien no ha ingresado.

## Mejoras futuras

- Avisar y pedir login antes de abrir el formulario de alerta.
- Roles de usuario y moderación de alertas por un administrador.
- Verificación del CMP del médico.
- Separar en dos colecciones los datos públicos (grupo sanguíneo, hospital, fecha) de los privados (contacto del paciente).
- Validar campos dentro de las reglas de Firestore.
- Restringir la API key por dominio (Google Cloud) y activar Firebase App Check.
- Escapar o sanear los datos al renderizar los formularios dinámicos.
- Notificaciones a donantes compatibles.
- Reducir el tamaño del paquete con code splitting.

## Autoría

Proyecto desarrollado en equipo por tres integrantes durante el segundo ciclo de la carrera.
Mi aporte: Interfaz en React, integración con Firebase, despliegue.

Contacto: [GitHub](https://github.com/Kiomi-Tsuchiya) | [LinkedIn](https://www.linkedin.com/in/kiomi-tsuchiya-3993a6330/)
