# Dark Ascension Launcher — base 0.1.0

Launcher Windows para Dark Ascension (Minecraft Java 1.20.1 / Forge).

## Estado de esta base

Incluye:
- Interfaz inicial con identidad Dark Ascension.
- Perfil local offline (nombre guardado localmente).
- Sincronizador de archivos por manifiesto y verificación SHA-256.
- Infraestructura de actualización del launcher mediante GitHub Releases.
- Carpeta de juego separada en `%AppData%/.dark-ascension`.

**Todavía no es una versión jugable completa:** faltan conectar el flujo real de autenticación Microsoft, la instalación de Forge/Java y el arranque del cliente. El botón actual prepara y verifica archivos; no inicia Minecraft todavía. No distribuir como versión final.

## Requisitos de desarrollo

- Windows 10/11 de 64 bits
- Node.js 20 LTS o superior
- Git

## Ejecutar en modo desarrollo

```bash
npm install
npm start
```

## Configuración necesaria antes de compilar

1. Crear un repositorio público para el launcher: `DarkAscensionLauncher`.
2. Crear otro repositorio público para el paquete: `DarkAscension-Pack` (recomendado separar código y binarios).
3. Reemplazar `TU_USUARIO_GITHUB` en `src/main.cjs` por el usuario/organización real.
4. Copiar `manifest.example.json` como `manifest.json` en la raíz del repositorio del paquete.
5. Cada archivo del paquete debe tener URL HTTPS directa y SHA-256 real.
6. Configurar `owner` y `repo` en `package.json`.
7. Crear y configurar la aplicación Microsoft (Client ID y redirect flow) antes de habilitar el botón Microsoft. Nunca subir secretos ni tokens al repositorio.

## Crear instalador

```bash
npm run dist
```

El instalador se genera en `release/`. Para publicar actualizaciones, crear una GitHub Release con los artefactos generados y publicar el `latest.yml` junto con el instalador.

## Diseño de distribución

- Repositorio del launcher: código fuente y GitHub Releases del `.exe`.
- Repositorio del modpack: `manifest.json` y archivos del modpack.
- No subir archivos `.jar` de mods con licencias que prohíban redistribución. Para esos mods, el manifiesto debe apuntar a una fuente autorizada o usar un método de descarga permitido.
- El manifiesto debe contener hashes SHA-256 reales; el launcher rechaza archivos cuyo hash no coincida.

## Próximo hito

Integrar EML Lib / motor de lanzamiento en el proceso principal, validar instalación Forge 1.20.1 + Java 17, implementar Microsoft OAuth y el perfil offline, y recién entonces habilitar **JUGAR**.
