# Hoy — Trabajo (Thawing Room PCB, FFA, Tote)

- [ ] TR PCB: congelar esquema con pines correctos ESP32-S3 + header SPI @est:35 @impact:9 @dread:5 @deadline:2025-09-10T12:00 @context:work,pcb,tr @domino:Abrir schematic y etiquetar MOSI/MISO/SCLK/CS en pines S3
- [ ] TR PCB: revisión ERC/DRC y footprints críticos @est:25 @impact:8 @dread:4 @deadline:2025-09-10T12:20 @context:work,pcb,tr @domino:Correr ERC y anotar 3 advertencias prioritarias
- [ ] TR PCB: generar Gerbers/BOM/CPL y carpeta para compra @est:20 @impact:8 @dread:4 @deadline:2025-09-10T12:40 @context:work,pcb,tr @domino:Abrir exportador y seleccionar capas obligatorias
- [ ] TR PCB: actualizar pinmap (pins.h / README) @est:9 @impact:6 @dread:3 @context:work,fw,tr @domino:Abrir pins.h y documentar SPI + strapping EN/BOOT

- [ ] FFA: organizar cableado estación (ruteo y bridas) @est:30 @impact:8 @dread:5 @context:work,hw,ffa,lab @domino:Agrupar por trayecto y colocar 3 bridas iniciales
- [ ] FFA: cablear LASER (V+, GND, EN/trigger) @est:25 @impact:7 @dread:5 @context:work,hw,ffa @domino:Identificar terminales y estañar puntas
- [ ] FFA: calibrar 2 básculas de peso @est:35 @impact:9 @dread:6 @deadline:2025-09-10T16:00 @context:work,lab,ffa @domino:Colocar peso patrón 1 kg y abrir script de calibración
- [ ] FFA: calibrar campos de visión (FoV) cámaras @est:25 @impact:7 @dread:4 @context:work,lab,ffa @domino:Abrir UI de cámara y definir ROI provisional
- [ ] FFA: prueba de validación para Yann @est:20 @impact:9 @dread:4 @deadline:2025-09-10T17:00 @context:work,lab,ffa,report @domino:Crear checklist y hoja de resultados con hora

- [ ] Tote inbound: terminar cableado interno gabinete 40×40 @est:60 @impact:8 @dread:6 @context:work,hw,tote @domino:Listar 3 conexiones faltantes con plumón
- [ ] Tote inbound: perforar 2 agujeros para switches @est:15 @impact:6 @dread:3 @context:work,hw,tote @domino:Marcar centros con punzón (verificar 2×)
- [ ] Tote inbound: conseguir 2 switches de 2 posiciones (SPDT) @est:8 @impact:7 @dread:3 @context:work,procurement,tote @domino:Verificar stock/sku en almacén y anotar código
- [ ] Tote outbound: solicitar gabinete adicional a Mantenimiento @est:8 @impact:7 @dread:2 @context:work,maintenance,tote,admin @domino:Redactar mensaje con dimensiones y ubicación
- [ ] Tote: solicitar 2 válvulas electro-neumáticas a Mantenimiento @est:8 @impact:8 @dread:2 @context:work,maintenance,tote,admin @domino:Agregar especificación y cantidad al mismo mensaje
