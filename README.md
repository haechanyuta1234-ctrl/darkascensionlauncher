# Dark Ascension Launcher 0.7.0 — vista previa funcional

## Ejecutar en Windows

1. Instalar Node.js 22 LTS.
2. Abrir PowerShell dentro de esta carpeta.
3. Ejecutar:

```powershell
npm.cmd install
npm.cmd start
```

## Qué se puede probar

- Ventana sin marco: minimizar, maximizar y cerrar.
- Pantalla inicial y transición al menú principal.
- Menú principal con JUGAR, CONFIGURACIÓN y SALIR.
- Pantalla de configuración: guardar IP/dominio y puerto localmente.
- Guardar un perfil offline local.
- Abrir la carpeta de datos del launcher.

## Qué todavía NO está implementado

Esta versión es una prueba de interfaz y persistencia local; no inicia Minecraft ni conecta al servidor todavía.

- Login Microsoft real (OAuth + autenticación de Minecraft).
- Instalación de Minecraft 1.20.1, Forge 47.4.28 y Java 17.
- Descarga/sincronización real del modpack (falta recibir el ZIP definitivo y definir el manifiesto).
- Conexión al servidor desde el botón JUGAR y contador real de jugadores (falta IP/puerto definitivo y el módulo de lanzamiento).
- Actualizaciones del launcher: necesitan publicar una release válida en GitHub.

El fondo es una imagen de un Cherry Grove con shaders servida desde i.ytimg.com; requiere internet. Antes de publicar el launcher, verificar los derechos de uso de esa imagen o reemplazarla por una captura propia/con licencia adecuada.
