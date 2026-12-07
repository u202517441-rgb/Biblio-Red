# Biblio Red — Plataforma Municipal de Bibliotecas

Aplicación web orientada a mejorar la accesibilidad, reducir desplazamientos innecesarios y centralizar la disponibilidad de ejemplares y espacios de estudio en una red de bibliotecas municipales.

## Decisiones de Diseño (Enfoque HCI)

1. **Arquitectura Cromática 60 / 30 / 10:**
   - **60% Marrón Claro (`#C8AD8D`):** Reduce la fatiga visual en sesiones prolongadas frente a pantalla.
   - **30% Crema (`#F7F2E7`):** Genera superficies de alto confort para lectura de metadatos y catálogos.
   - **10% Negro (`#141414`):** Garantiza contraste óptimo (WCAG AAA) en botones de acción, bordes y tipografía.

2. **Jerarquía de Navegación:**
   - **Nivel Superior:** Gestión de cuenta (aislamiento de datos para terminales públicas o dispositivos compartidos) y controles de escalado tipográfico (`A-`, `A`, `A+`).
   - **Barra Principal:** Orden exacto `Inicio → Sede → Catálogo → Detección IA → Buscar`, colapsable en menú hamburguesa para dispositivos móviles.
   - **Nivel Inferior:** Panel dual de `Mis Reservas` (libros con fecha de reserva/entrega y salas) y `Consultas` directas por sede.

3. **Funcionalidades Clave:**
   - **Escáner IA:** Carga de imágenes desde galería o cámara nativa (`capture="environment"`) para identificar libros y verificar disponibilidad inmediata.
   - **Gestión de Salas Grupales:** Visualización de aforo actual y límite máximo de permanencia antes de acudir a la sede.
   - **Continuidad de Lectura:** Persistencia automática y manual del progreso de lectura vinculada al perfil activo.
   - **Taxonomía por Género:** Etiquetas visuales (`Romance`, `Terror`, `Ciencia Ficción`, `Historia`) para filtrado rápido.

## Instalación en Visual Studio Code

1. Crea una carpeta local llamada `biblio-red`.
2. Guarda `index.html`, `styles.css`, `app.js` y `README.md` en la raíz de dicha carpeta.
3. Abre `index.html` con la extensión **Live Server** de VS Code o directamente en tu navegador web.
