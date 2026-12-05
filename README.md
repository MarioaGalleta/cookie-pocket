# Cookie Pocket

Abre `index.html` en el navegador (requiere internet para Tailwind, jsPDF y la fuente).

- `js/core/utils.js`: Utilidades generales: registro, formato de moneda, escape y avisos
- `js/core/dialogs.js`: Diálogos propios (formulario y confirmación)
- `js/core/icons.js`: Iconos SVG y logotipo
- `js/core/state.js`: Estado global, persistencia en localStorage y navegación
- `js/domain/config.js`: Valores por defecto y migración de la configuración
- `js/domain/calculos.js`: Motor de cálculo de tarifas, horas y cotización
- `js/features/cotizar.js`: Pestaña Cotizar: vista principal
- `js/features/cotizar-acciones.js`: Acciones del cotizador: pago, bloques, descuentos, adicionales, horas y gráfica
- `js/features/tarifas.js`: Editor de tarifas base y desgaste de equipo
- `js/features/catalogo.js`: Catálogo de servicios 1x1
- `js/features/entregables.js`: Entregables incluidos
- `js/features/clausulas.js`: Cláusulas y condiciones
- `js/features/pedidos.js`: Pedidos, pagos y estados
- `js/documentos/whatsapp.js`: Texto de cotización para WhatsApp
- `js/documentos/tickets.js`: Tickets HTML y desgloses
- `js/documentos/pdf.js`: Generación de PDF
- `js/ui/money-inputs.js`: Formato automático de campos de dinero
- `js/app.js`: Render principal y arranque
