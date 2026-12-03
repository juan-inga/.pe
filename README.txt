SoporTEC - Soporte técnico de laptops y PCs (Comas, Lima, Perú)
Proyecto Final de Diseño Web 2026-II - Universidad de Ciencias y Humanidades

URL del sitio publicado: (https://juan-inga.github.io/site.com/)

DESCRIPCIÓN
Sitio web dinámico y responsivo para un servicio técnico de computadoras.
Permite ver servicios y tarifas, consultar en línea el estado de una reparación
(diagnóstico, cotización, espera de repuestos, reparación y entrega) y
solicitar una cotización con un formulario validado.

INTEGRANTES
- Sthiven Piero León Porras (26101013)
- Juan Carlos Inga (26101030)
- Josue Reyes (26101040)

ESTRUCTURA
index.html, servicios.html, seguimiento.html, nosotros.html, contacto.html
css/styles.css                 Estilos globales, responsivo y animaciones
js/main.js                     jQuery (slider, menú, slideToggle), DOM, validación
                               con regex y AJAX + JSON (servicios y seguimiento)
data/                          Archivos JSON (servicios.json, reparaciones.json)
img/                           Imágenes y logo (logo-soportec.svg también es el favicon)

NOTA: el catálogo y el seguimiento leen archivos JSON con AJAX, por lo que
deben abrirse con un servidor (Live Server de VS Code o GitHub Pages),
no con doble clic sobre el archivo.
