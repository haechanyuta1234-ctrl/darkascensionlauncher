const $=id=>document.getElementById(id);
const show=id=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active')};
$('min-btn').onclick=()=>window.darkAscension.minimize();$('max-btn').onclick=()=>window.darkAscension.toggleMaximize();$('close-btn').onclick=()=>window.darkAscension.close();
let config={host:'',port:'25565',name:''};
(async()=>{try{config=await window.darkAscension.getConfig();$('server-host').value=config.host||'';$('server-port').value=config.port||'25565';if(config.name){$('offline-name').value=config.name;$('profile-name').textContent=config.name}serverLabel()}catch{}})();
function serverLabel(){const s=config.host?`${config.host}:${config.port||25565}`:'SERVIDOR SIN CONFIGURAR';$('landing-server').textContent=s;$('menu-server').textContent=s}
serverLabel();
$('enter-btn').onclick=()=>{show('game-menu');$('message').textContent='MENÚ PRINCIPAL · VISTA PREVIA'};
$('settings-btn').onclick=()=>{show('settings');$('message').textContent='CONFIGURACIÓN'};
$('back-btn').onclick=()=>{show('game-menu')};
$('save-settings').onclick=async()=>{const host=$('server-host').value.trim(),port=$('server-port').value.trim()||'25565';if(Number(port)<1||Number(port)>65535||!/^\d+$/.test(port)){$('settings-message').textContent='El puerto debe estar entre 1 y 65535.';return}config={...config,host,port};try{await window.darkAscension.saveConfig(config);serverLabel();$('settings-message').textContent='Configuración guardada en esta PC.'}catch(e){$('settings-message').textContent=e.message}};
$('offline-btn').onclick=async()=>{try{const r=await window.darkAscension.saveOffline($('offline-name').value.trim());config.name=r.name;$('profile-name').textContent=r.name;await window.darkAscension.saveConfig(config);$('message').textContent='Perfil offline guardado.'}catch(e){$('message').textContent=e.message}};
$('microsoft-btn').onclick=()=>{$('message').textContent='Inicio de sesión Microsoft: pendiente de integrar OAuth y autenticación Minecraft.'};
$('connect-btn').onclick=()=>{$('menu-hint').textContent=config.host?'Servidor configurado. Falta instalar/iniciar Minecraft y completar la autenticación.':'Primero configurá la IP y el puerto en CONFIGURACIÓN.';$('message').textContent='Conexión real todavía no habilitada en esta versión.'};
$('exit-btn').onclick=()=>window.darkAscension.close();$('folder-btn').onclick=()=>window.darkAscension.openFolder();
