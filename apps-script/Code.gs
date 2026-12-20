/*** CODEK CRM - Conector de sincronizacion en la nube (v36) ***/
/*** v6 anade soporte de EQUIPO: entrenadores, asignaciones, partes. ***/
/*** v7: los leads que el CRM envía con _borrado:true se eliminan de verdad. ***/
/*** v8: BOLSA de leads. Jon marca leads con enBolsa; los entrenadores los cogen
    (action=coger_lead). Si el parte es "no cogió" y Jon lo aprueba, vuelve a la bolsa. ***/
/*** v9: clave obligatoria para los entrenadores (sin mayúsculas/tildes) y alta de Virginia y Alvarez. ***/
/*** v10: un solo parte por llamada (no se duplican) y aprobar un repetido lo descarta. ***/
/*** v11: franja (mañana/tarde), hora concreta e intentos sin respuesta en cada llamada; action=reintentar_asignacion. ***/
/*** v12: reagendar tras hablar cuenta como llamada; historial de llamadas por asignación y suma en llamadasTotales. ***/
/*** v13: favoritos del entrenador (estrella) en la columna 15 de Asignaciones; action=marcar_favorito.
    Las horas de los partes se leen como "HH:mm" (antes salían como "Sat Dec 30 1899 ...").
    Devuelve al CRM el estado de las invitaciones de calendario (pestaña "Calendario", la rellena
    el script de codek@codektr.com). ***/
/*** v14: DÚO (vienen dos personas). El parte lleva duo/duo_nombre (columnas 20-21 de Partes);
    al aprobarlo se marca el lead (duo, duoNombre). Los entrenadores lo ven en sus leads y en la bolsa. ***/
/*** v15: FAVORITOS compartidos entre el CRM y la app de llamadas, por lead (pestaña "Favoritos").
    La primera vez se crea con las estrellas que ya había en la app (columna 15 de Asignaciones).
    action=fav_lead (CRM) y action=marcar_favorito (app) escriben en el mismo sitio. ***/
/*** v16: "No cogió" -> MANDAR A LA BOLSA directamente desde la app (action=a_bolsa), sin
    esperar a que Jon apruebe el parte. Cierra la llamada, pone el lead en la bolsa, anota
    la llamada en el lead y guarda el parte ya aprobado (cuenta en el informe y en la bolsa). ***/
/*** v17: la landing de la SEMANA GRATIS (QR de la puerta) reserva con action=reservar y manda
    origen (p. ej. 'QR puerta'). Si el lead es nuevo entra con procedencia 'QR'; el origen
    queda en la nota. Sin origen todo sigue igual que antes (procedencia 'Web'). ***/
/*** v18: ENCUESTA de clientes (encuesta.codektraining.es). action=encuesta (POST) guarda una
    respuesta anónima en las pestañas "Encuesta" (gimnasio, 1 fila por respuesta) y
    "Encuesta entrenadores" (1 fila por respuesta y entrenador). action=encuesta_resultados
    (GET) las devuelve para la página de resultados, solo con la clave de la encuesta:
    ejecuta configurarEncuesta() una vez en el editor y mira la clave en el registro. ***/
/*** v19: VISITAS de la landing de la semana gratis (semana.codektraining.es). action=visita
    apunta cada visita (y los clics en reservar, WhatsApp, Maps e Instagram) en la pestaña
    "Visitas QR", con un resumen arriba a la derecha: escaneos, personas, reservas... ***/
/*** v20: SEGURIDAD. El TOKEN está en páginas públicas, así que ya solo abre lo público:
    huecos, reservar, lead, respuesta, visita, encuesta y la app del equipo (que además pide
    la clave de cada entrenador). Leer o guardar leads, partes, asignaciones y favoritos
    pide la CLAVE DE ADMIN (parámetro "clave"), que solo tiene el CRM de Jon. Aquí solo está
    su huella SHA-256 (ADMIN_HASH): la clave no aparece en el código ni en GitHub. ***/
/*** v21: ENCUESTA con los tramos de antigüedad nuevos (el gimnasio lleva menos de un año):
    menos3, 3a6, 6a9, 9a12. Se siguen aceptando los antiguos. ***/
/*** v22: ENCUESTA, preguntas de cada entrenador más suaves: nota de enfoque/concentración,
    "está pendiente" y "se acerca a corregirte" (siempre…pocas veces), exigencia (cuánto exige y
    cuánto le gustaría) y "qué te gustaría que hiciera más" (varias). Fuera móvil/distraído.
    borrarPruebasEncuesta() quita las respuestas de la ronda 0000-prueba y pone la cabecera nueva. ***/
/*** v23: ENCUESTA, cada dato va a su columna según la cabecera de la hoja (las columnas nuevas se
    añaden al final y las antiguas se quedan), se siguen aceptando las respuestas con las preguntas
    antiguas (movil, distraido, corregido) y la ronda se guarda como texto ("2026-12" se convertía
    en fecha); las que ya eran fecha se leen como "2026-12". ***/
/*** v24: ENCUESTA, comentario opcional en cada nota del 1 al 5 de los entrenadores (columnas
    <nota>_comentario) y un comentario adicional al final de cada entrenador (columna adicional). ***/
/*** v25: ENCUESTA, comentario libre al final de la parte del gimnasio (columna gimnasio_comentario). ***/
/*** v26: ENCUESTA con ENLACE PERSONAL de un solo uso (encuesta.codektraining.es/?c=CODIGO). Los códigos
    están en la pestaña "Encuesta envíos" (la rellena y envía el script de correos de codek@).
    Al guardar una respuesta con código se marca "contestado" en esa pestaña; el código NO se guarda
    con las respuestas (siguen siendo anónimas). action=encuesta_codigo (GET) dice si un código vale.
    activarCodigosEncuesta() hace obligatorio el código (sin él ya no se puede contestar).
    Los códigos que empiezan por PRUEBA guardan en la ronda 0000-prueba. ***/
/*** v27: PROMO NAVIDAD (semana.codektraining.es/navidad/). action=promo (GET): la persona elige el
    día y la hora en que quiere empezar y se apunta. Queda en la pestaña "Promo Navidad" (para darle
    la bienvenida) y su lead pasa a E7 Quiere contratar con ese día como visita. Sin límite de plazas. ***/
/*** v28: PROMO NAVIDAD, aviso en cuanto alguien PULSA el botón del correo. El botón lleva su código
    personal (?r=CODIGO, columna "codigo" de "Promo envíos") y la landing llama a action=promo_clic:
    se apunta la hora en la columna "clic", sale en "Promo Navidad" como "ha pulsado el botón" (con su
    teléfono) y llega un correo a PROMO_AVISO para llamarle aunque no termine. Si luego elige día, la
    misma fila pasa a "apuntado" y llega otro aviso. Ejecuta probarAvisoPromo() una vez en el editor
    para dar permiso de mandar correos. ***/
/*** v29: el entrenador puede CAMBIAR SU PARTE. action=editar_parte (app del equipo, con su clave).
    Si Jon aún no lo ha aprobado, se cambia ese mismo parte (columna editadoEn). Si ya estaba
    aprobado, se crea un parte de CORRECCIÓN (columna corrige_a = id del parte original) que
    Jon aprueba en Equipo como otro parte: cambia estado, visita y próximo contacto del lead (si
    la corrección no pone próximo contacto, se quita el que había) y no cuenta como llamada nueva.
    Si se rechaza una corrección, la llamada NO vuelve a la bandeja del entrenador. ***/
/*** v30: LANDING DEL ANUNCIO (codektraining.es/prueba). La abre el botón de la pantalla final del
    formulario de Meta. action=landing (GET) guarda cada paso según la persona lo contesta, buscando
    el lead por su teléfono (últimos 9 dígitos); si Make aún no lo ha traído, lo crea (procedencia Ads)
    y cuando llega el de Meta se le completan nombre y correo. Pasos: prefiere (reservar/llamar),
    franja (si quiere llamada), entrena y busca (cambia el interés). La reserva va por action=reservar
    con origen "Anuncio Meta". Cada paso queda también en la pestaña "Landing prueba" (embudo). ***/
/*** v31: LEADS DE META SIN MAKE. importarLeadsMeta() (disparador cada 5 min) pide a Meta los leads
    nuevos de todos los formularios activos de la página y los mete con anadirLead. Si Meta corta la
    conexión llega un correo a PROMO_AVISO. Se pone en marcha con configurarLeadsMeta(). ***/
/*** v32: si alguien que ya está en el CRM vuelve a rellenar un formulario de Meta, sube arriba
    (fechaGestion = día del formulario), se apunta en su nota y, si su ficha estaba parada
    (Antiguo, E3, E6, E9), vuelve a E0 (leadRepetidoMeta_). ***/
/*** v33: si un parte aprobado pide VOLVER A LLAMAR, la llamada sigue con el MISMO entrenador:
    se le crea una asignación nueva (origen 'seguimiento') para ese día y hora, en vez de quedar
    solo en la agenda de Jon sin nadie. Al aprobar una corrección se rehace (o se quita) ese
    seguimiento (seguimientoEntrenador_). Los mensajes y lo que vuelve a la bolsa no cambian. ***/
/*** v34: el aviso de "los leads de Meta no están entrando" solo llega si lleva más de 60 min
    fallando (META_MIN_AVISO); los cortes cortos de Meta (503) se arreglan solos. ***/
/*** v35: llega un correo a PROMO_AVISO cuando alguien de la landing del anuncio pide que le
    llamemos o reserva día y hora (avisarLanding_). ***/
/*** v36: mis_leads devuelve lead_creado (hora exacta de entrada del lead) para que la app de
    los entrenadores ordene lo más nuevo arriba también dentro del mismo día. ***/
/*** Pega este codigo COMPLETO en Apps Script (sustituye lo anterior). ***/

var TOKEN = 'codek-9fK2mP7qX4';   // PÚBLICO: está en las webs. No da acceso a los leads.
// Huella SHA-256 de la clave de admin del CRM (la clave está solo en CLAVE-CRM.txt de Jon).
// Para cambiar la clave: calcula el SHA-256 de la nueva y pégalo aquí.
var ADMIN_HASH = '23fac5ca879848e803a7ff0625574f93cef6da2cafed214a302bd489afcdb443';

// Lo que se puede pedir solo con el TOKEN público (el resto exige la clave de admin).
var PUBLICO_GET = {
  huecos:1, lead:1, respuesta:1, reservar:1, visita:1, landing:1, promo:1, promo_clic:1, encuesta_resultados:1, encuesta_codigo:1, entrenadores:1,
  // App del equipo: cada una comprueba además la clave del entrenador.
  login_team:1, mis_leads:1, detalle_lead:1, enviar_parte:1, descartar_asignacion:1,
  descartar_todas:1, reagendar_asignacion:1, informe_entrenador:1, bolsa:1,
  reintentar_asignacion:1, a_bolsa:1, coger_lead:1, marcar_favorito:1, editar_parte:1
};
var PUBLICO_POST = { respuesta:1, reservar:1, encuesta:1 };

function esAdmin_(clave){
  if(!clave) return false;
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(clave), Utilities.Charset.UTF_8);
  var hex = d.map(function(b){ return ('0' + (b < 0 ? b + 256 : b).toString(16)).slice(-2); }).join('');
  return hex === ADMIN_HASH;
}
var CAPACIDAD = { prueba: 5, llamada: 2 };
var VENTANA_DIAS = 30;
var LIMITE_BOLSA = 5; // leads cogidos de la bolsa sin parte que puede tener cada entrenador

// Entrenadores. Las CLAVES viven solo en la pestaña "Entrenadores" de la hoja (v20:
// se quitaron del código porque el repositorio era público).
var ENTRENADORES_INICIALES = [
  { id: 't1', nombre: 'Jesús',    pin: '',    activo: true },
  { id: 't2', nombre: 'Diego',    pin: '',     activo: true },
  { id: 't3', nombre: 'Zelai',    pin: '',    activo: true },
  { id: 't4', nombre: 'Edu',      pin: '',       activo: true },
  { id: 't5', nombre: 'Virginia', pin: '', activo: true },
  { id: 't6', nombre: 'Alvarez',  pin: '',   activo: true },
  { id: 't7', nombre: 'Rubén',    pin: '',    activo: true }, // alta 2026-11-18 (puesto a mano en la hoja)
  { id: 't8', nombre: 'Andrea',   pin: '',    activo: true }  // alta 2026-12-12, comercial (puesto a mano en la hoja)
];

// ============================================================
//   ROUTER
// ============================================================
function doGet(e){
  e = e || {};
  var p = e.parameter || {};
  if(!p.token && !p.callback){
    return HtmlService.createHtmlOutput('<h2>CODEK CRM - backend activo</h2><p>El conector de tu CRM funciona correctamente.</p>');
  }
  var out;
  try{
    var admin = esAdmin_(p.clave);
    if(String(p.token) === TOKEN || admin) asegurarEntrenadoresV9_();
    if(String(p.token) !== TOKEN && !admin){
      out = {ok:false, error:'token'};
    } else if(!admin && !PUBLICO_GET[p.action]){
      out = {ok:false, error:'clave'};
    } else if(p.action === 'ping_admin'){
      out = {ok:true, admin:true};
    } else if(p.action === 'huecos' && (p.tipo === 'prueba' || p.tipo === 'llamada')){
      out = {ok:true, tipo:p.tipo, huecos:todosLosHuecos(p.tipo)};
    } else if(p.action === 'lead' && p.id){
      out = getLeadBasico_(p.id);
    } else if(p.action === 'respuesta' && p.id){
      var lock = LockService.getScriptLock();
      try{ lock.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = actualizarRespuesta({id:p.id, opcion:p.opcion}); }
      finally{ lock.releaseLock(); }
    } else if(p.action === 'reservar' && p.tipo){
      var lk = LockService.getScriptLock();
      try{ lk.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{
        out = reservar({
          tipo: p.tipo, fecha: p.fecha, hora: p.hora,
          nombre: p.nombre, tel: p.tel, mail: p.mail, id_lead: p.id_lead,
          origen: p.origen
        });
      } finally{ lk.releaseLock(); }
    }
    // ----- EQUIPO -----
    else if(p.action === 'login_team'){
      if(!normPin_(p.pin)) out = {ok:false, error:'pin no valido'};
      else out = p.id_entrenador ? loginTeamId_(p.id_entrenador, p.pin) : loginTeam_(p.pin);
    } else if(p.action === 'mis_leads' && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else out = misLeads_(p.id_entrenador);
    } else if(p.action === 'detalle_lead' && p.id && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else out = detalleLead_(p.id);
    } else if(p.action === 'enviar_parte' && p.id_asignacion && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkp = LockService.getScriptLock();
        try{ lkp.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = enviarParte_(p); } finally{ lkp.releaseLock(); }
      }
    } else if(p.action === 'editar_parte' && p.id_parte && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkEp = LockService.getScriptLock();
        try{ lkEp.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = editarParte_(p); } finally{ lkEp.releaseLock(); }
      }
    } else if(p.action === 'partes_pendientes'){
      out = partesPendientes_();
    } else if(p.action === 'aprobar_parte' && p.id_parte){
      var lkA = LockService.getScriptLock();
      try{ lkA.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = aprobarParte_(p); } finally{ lkA.releaseLock(); }
    } else if(p.action === 'rechazar_parte' && p.id_parte){
      var lkR = LockService.getScriptLock();
      try{ lkR.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = rechazarParte_(p); } finally{ lkR.releaseLock(); }
    } else if(p.action === 'asignar_lead' && p.id_lead && p.id_entrenador){
      var lkAs = LockService.getScriptLock();
      try{ lkAs.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = asignarLead_(p); } finally{ lkAs.releaseLock(); }
    } else if(p.action === 'entrenadores'){
      out = {ok:true, entrenadores:listarEntrenadoresPublico_()};
    } else if(p.action === 'asignaciones_activas'){
      out = asignacionesActivas_();
    } else if(p.action === 'historial_asignaciones'){
      out = historialAsignaciones_();
    } else if(p.action === 'descartar_asignacion' && p.id_asignacion && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkD = LockService.getScriptLock();
        try{ lkD.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = descartarAsignacion_(p); } finally{ lkD.releaseLock(); }
      }
    } else if(p.action === 'descartar_todas' && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkT = LockService.getScriptLock();
        try{ lkT.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = descartarTodas_(p); } finally{ lkT.releaseLock(); }
      }
    } else if(p.action === 'reagendar_asignacion' && p.id_asignacion && p.id_entrenador && p.fecha_llamada){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkR2 = LockService.getScriptLock();
        try{ lkR2.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = reagendarAsignacion_(p); } finally{ lkR2.releaseLock(); }
      }
    } else if(p.action === 'informe_entrenador' && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else out = informeEntrenador_(p.id_entrenador, p.desde||'', p.hasta||'');
    } else if(p.action === 'bolsa' && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else out = bolsa_(p.id_entrenador);
    } else if(p.action === 'reintentar_asignacion' && p.id_asignacion && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkRi = LockService.getScriptLock();
        try{ lkRi.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = reintentarAsignacion_(p); } finally{ lkRi.releaseLock(); }
      }
    } else if(p.action === 'a_bolsa' && p.id_asignacion && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkB = LockService.getScriptLock();
        try{ lkB.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = mandarABolsa_(p); } finally{ lkB.releaseLock(); }
      }
    } else if(p.action === 'coger_lead' && p.id_lead && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkC = LockService.getScriptLock();
        try{ lkC.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = cogerLead_(p); } finally{ lkC.releaseLock(); }
      }
    } else if(p.action === 'fav_lead' && p.id_lead){
      var lkFl = LockService.getScriptLock();
      try{ lkFl.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = marcarFavLead_(p.id_lead, String(p.fav) === '1', 'crm'); } finally{ lkFl.releaseLock(); }
    } else if(p.action === 'marcar_favorito' && p.id_asignacion && p.id_entrenador){
      if(!validarTeam_(p.id_entrenador, p.pin||'')) out = {ok:false, error:'pin'};
      else {
        var lkF = LockService.getScriptLock();
        try{ lkF.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
        try{ out = marcarFavorito_(p); } finally{ lkF.releaseLock(); }
      }
    }
    // ----- VISITAS DE LA LANDING (v19) -----
    else if(p.action === 'visita'){
      out = registrarVisita_(p);
    }
    // ----- LANDING DEL ANUNCIO (v30) -----
    else if(p.action === 'landing'){
      var lkLa = LockService.getScriptLock();
      try{ lkLa.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = pasoLanding_(p); } finally{ lkLa.releaseLock(); }
    }
    // ----- PROMO NAVIDAD (v27) -----
    else if(p.action === 'promo'){
      var lkPr = LockService.getScriptLock();
      try{ lkPr.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = apuntarPromo_(p); } finally{ lkPr.releaseLock(); }
    }
    else if(p.action === 'promo_clic'){
      var lkPc = LockService.getScriptLock();
      try{ lkPc.waitLock(20000); }catch(err){ out = {ok:false, error:'ocupado'}; return salida_(p, out); }
      try{ out = clicPromo_(p); } finally{ lkPc.releaseLock(); }
    }
    // ----- ENCUESTA -----
    else if(p.action === 'encuesta_resultados'){
      out = resultadosEncuesta_(p.clave, p.ronda);
    }
    else if(p.action === 'encuesta_codigo'){
      out = estadoCodigoEncuesta_(p.codigo);   // ojo: Google rechaza un parámetro llamado "c"
    }
    // ----- DEFAULT (todos los leads): solo con la clave de admin -----
    else if(!admin){
      out = {ok:false, error:'clave'};
    }
    else {
      out = {ok:true, leads:readLeads(), plantillas:readPlantillas(), calendario:readCalendario_(), favoritos:readFavoritos_()};
    }
  }catch(err){ out = {ok:false, error:String(err)}; }
  return salida_(p, out);
}

function doPost(e){
  var lock = LockService.getScriptLock();
  try{ lock.waitLock(20000); }catch(err){ return salida_({}, {ok:false, error:'ocupado'}); }
  var out;
  try{
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var adminP = esAdmin_(data.clave);
    if(String(data.token) !== TOKEN && !adminP){
      out = {ok:false, error:'token'};
    } else if(!adminP && !PUBLICO_POST[data.action]){
      out = {ok:false, error:'clave'};
    } else if(data.action === 'add' && data.lead){
      out = anadirLead(data.lead);
    } else if(data.action === 'respuesta' && data.id){
      out = actualizarRespuesta({id:data.id, opcion:data.opcion});
    } else if(data.action === 'reservar' && data.tipo){
      out = reservar({
        tipo: data.tipo, fecha: data.fecha, hora: data.hora,
        nombre: data.nombre, tel: data.tel, mail: data.mail, id_lead: data.id_lead
      });
    } else if(data.action === 'aprobar_parte' && data.id_parte){
      out = aprobarParte_(data);
    } else if(data.action === 'rechazar_parte' && data.id_parte){
      out = rechazarParte_(data);
    } else if(data.action === 'asignar_lead' && data.id_lead && data.id_entrenador){
      out = asignarLead_(data);
    } else if(data.action === 'encuesta'){
      out = guardarEncuesta_(data);
    } else if(!adminP){
      out = {ok:false, error:'clave'};
    } else {
      if(data.leads){ writeLeads(data.leads, false); }
      if(data.plantillas){ writePlantillas(data.plantillas); }
      out = {ok:true, count:(data.leads ? data.leads.length : 0)};
    }
  }catch(err){ out = {ok:false, error:String(err)}; }
  finally{ lock.releaseLock(); }
  return salida_({}, out);
}

function salida_(p, o){
  var body = JSON.stringify(o);
  if(p && p.callback){
    return ContentService.createTextOutput(p.callback + '(' + body + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

// ============================================================
//   EQUIPO - ENTRENADORES
// ============================================================
// Las claves se comparan sin mayúsculas, tildes ni espacios: el móvil suele
// poner la primera letra en mayúscula ("Jesus10") y eso no debe fallar.
function normPin_(s){
  return String(s==null?'':s).toLowerCase()
    .replace(/[áàäâ]/g,'a').replace(/[éèëê]/g,'e').replace(/[íìïî]/g,'i')
    .replace(/[óòöô]/g,'o').replace(/[úùüû]/g,'u').replace(/\s+/g,'');
}

function loginTeam_(pin){
  var ents = readEntrenadores_();
  for(var i=0;i<ents.length;i++){
    if(ents[i].activo && ents[i].pin && normPin_(ents[i].pin) === normPin_(pin)){
      return {ok:true, entrenador:{id:ents[i].id, nombre:ents[i].nombre, pin:ents[i].pin}};
    }
  }
  return {ok:false, error:'pin no valido'};
}

// Login eligiendo el nombre y escribiendo la clave
function loginTeamId_(id, pin){
  if(!validarTeam_(id, pin)) return {ok:false, error:'pin no valido'};
  var ents = readEntrenadores_();
  for(var i=0;i<ents.length;i++){
    if(String(ents[i].id) === String(id)) return {ok:true, entrenador:{id:ents[i].id, nombre:ents[i].nombre, pin:ents[i].pin}};
  }
  return {ok:false, error:'pin no valido'};
}

// v9: la clave es OBLIGATORIA (antes una clave vacía se aceptaba).
function validarTeam_(id, pin){
  if(!normPin_(pin)) return false;
  var ents = readEntrenadores_();
  for(var i=0;i<ents.length;i++){
    if(!ents[i].activo) continue;
    if(String(ents[i].id) !== String(id)) continue;
    return !!ents[i].pin && normPin_(ents[i].pin) === normPin_(pin);
  }
  return false;
}

// v9: alta de Virginia y Alvarez y claves = nombre + posición de su primera
// letra en el abecedario español (con Ñ). Se aplica sola UNA vez tras publicar
// (marca en Propiedades del script); también se puede ejecutar a mano desde el editor.
function configurarEntrenadoresV9(){
  var s = hojaEntrenadores_();
  var data = s.getDataRange().getValues();
  var filaPorId = {};
  for(var i=1;i<data.length;i++){ if(data[i][0]) filaPorId[String(data[i][0])] = i+1; }
  ENTRENADORES_INICIALES.forEach(function(e){
    var fila = filaPorId[e.id] || (s.getLastRow()+1);
    // v20: las claves ya no están en el código; se conserva la que haya en la hoja.
    var pinHoja = fila <= s.getLastRow() ? String(s.getRange(fila,3).getValue() || '') : '';
    s.getRange(fila,1,1,4).setNumberFormat('@').setValues([[e.id, e.nombre, e.pin || pinHoja, 'true']]);
    filaPorId[e.id] = fila;
  });
  PropertiesService.getScriptProperties().setProperty('entrenadores_v9','1');
}
function asegurarEntrenadoresV9_(){
  var props = PropertiesService.getScriptProperties();
  if(props.getProperty('entrenadores_v9')) return;
  var lk = LockService.getScriptLock();
  try{ lk.waitLock(20000); }catch(e){ return; }
  try{ if(!props.getProperty('entrenadores_v9')) configurarEntrenadoresV9(); }
  finally{ lk.releaseLock(); }
}

function entrenadorExiste_(id){
  var ents = readEntrenadores_();
  for(var i=0;i<ents.length;i++){
    if(ents[i].activo && String(ents[i].id) === String(id)) return true;
  }
  return false;
}
function listarEntrenadoresPublico_(){
  var ents = readEntrenadores_();
  var out = [];
  for(var i=0;i<ents.length;i++){
    if(ents[i].activo) out.push({id:ents[i].id, nombre:ents[i].nombre});
  }
  return out;
}

function readEntrenadores_(){
  var s = hojaEntrenadores_();
  var data = s.getDataRange().getValues();
  var out = [];
  for(var i=1;i<data.length;i++){
    var r = data[i];
    if(!r[0]) continue;
    out.push({id:String(r[0]), nombre:String(r[1]||''), pin:String(r[2]||''), activo:r[3]!==false&&r[3]!=='false'&&r[3]!==''});
  }
  return out;
}

function hojaEntrenadores_(){
  var s = libro_().getSheetByName('Entrenadores');
  if(!s){
    s = libro_().insertSheet('Entrenadores');
    s.getRange(1,1,1,4).setValues([['id','nombre','pin','activo']]);
    var rows = ENTRENADORES_INICIALES.map(function(e){ return [e.id, e.nombre, e.pin, e.activo]; });
    s.getRange(2,1,rows.length,4).setValues(rows);
  }
  return s;
}

// ============================================================
//   EQUIPO - ASIGNACIONES (Jon -> entrenador)
// ============================================================
function asignarLead_(data){
  var id_lead = data.id_lead;
  var id_entrenador = data.id_entrenador;
  var nota = data.nota || '';
  var ents = readEntrenadores_();
  var ent = null;
  for(var i=0;i<ents.length;i++){ if(ents[i].id === id_entrenador){ ent = ents[i]; break; } }
  if(!ent) return {ok:false, error:'entrenador no existe'};

  var leads = readLeads();
  var lead = null;
  var coincidencias = 0;
  for(var j=0;j<leads.length;j++){ if(String(leads[j].id) === String(id_lead)){ if(!lead) lead = leads[j]; coincidencias++; } }
  if(!lead) return {ok:false, error:'lead no existe (id='+id_lead+')'};
  if(coincidencias > 1) return {ok:false, error:'ATENCION: hay '+coincidencias+' leads con el mismo id "'+id_lead+'". No asigno hasta arreglarlo.'};
  // Chequeo defensivo: si el frontend nos manda el nombre esperado, verificamos.
  if(data.nombre_lead_esperado){
    var esperado = String(data.nombre_lead_esperado).trim().toLowerCase();
    var real = String(lead.nombre||'').trim().toLowerCase();
    if(esperado && real && esperado !== real){
      return {ok:false, error:'Discrepancia: el CRM envió el nombre "'+data.nombre_lead_esperado+'" pero el lead con id "'+id_lead+'" se llama "'+lead.nombre+'". Refresca el CRM y reintenta.'};
    }
  }

  // IDEMPOTENCIA: si el usuario reintentó por timeout, es fácil que ya exista
  // una asignación reciente al MISMO lead+entrenador. En ese caso devolvemos la
  // existente en vez de crear otra duplicada.
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  var ahora = Date.now();
  for(var rC=1;rC<datos.length;rC++){
    if(String(datos[rC][1]) === String(id_lead)
       && String(datos[rC][2]) === String(id_entrenador)
       && ['pendiente','en_curso'].indexOf(String(datos[rC][4]))>=0){
      // Extraer timestamp del id (formato: "a" + Date.now() + random)
      var idExistente = String(datos[rC][0]);
      var mts = idExistente.match(/^a(\d{13})/);
      if(mts){
        var ts = parseInt(mts[1],10);
        if(ahora - ts < 120000){ // <2 min = probablemente reintento
          // Actualizar fecha_llamada y nota por si el usuario las cambió en el reintento
          if(data.fecha_llamada) s.getRange(rC+1, 9).setNumberFormat('@').setValue(data.fecha_llamada);
          if(nota) s.getRange(rC+1, 4).setValue(nota);
          return {ok:true, id_asignacion:idExistente, duplicado_evitado:true};
        }
      }
    }
  }

  // Cancelar asignaciones previas vivas del mismo lead (solo una activa por lead)
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][1]) === String(id_lead) && ['pendiente','en_curso'].indexOf(String(datos[r][4]))>=0){
      s.getRange(r+1, 5).setValue('reemplazada');
    }
  }

  var idAsig = crearAsignacion_(lead, id_entrenador, nota, data.fecha_llamada || '', '');
  return {ok:true, id_asignacion:idAsig};
}

function crearAsignacion_(lead, id_entrenador, nota, fechaLlamada, origen){
  var s = hojaAsignaciones_();
  var idAsig = 'a' + Date.now() + Math.floor(Math.random()*1000);
  var nextRow = s.getLastRow() + 1;
  s.getRange(nextRow, 1, 1, 14).setNumberFormat('@').setValues([[idAsig, lead.id, id_entrenador, nota, 'pendiente', fechaHoraMadrid(), lead.nombre||'', lead.tel||'', fechaLlamada, origen||'', '', '', '', '']]);
  return idAsig;
}

// ============================================================
//   BOLSA DE LEADS (Jon los manda, los entrenadores se los quedan)
// ============================================================
var ESTADOS_ASIG_ACTIVOS = ['pendiente','en_curso','con_parte'];

// Leads en la bolsa = enBolsa y sin asignación activa. Sin teléfono ni email:
// se ven al cogerlo, para que no llamen dos personas al mismo.
function bolsa_(id_entrenador){
  var leads = readLeads();
  var asigns = readAsignaciones_();
  var activa = {}, misSinParte = 0;
  for(var i=0;i<asigns.length;i++){
    var a = asigns[i];
    if(ESTADOS_ASIG_ACTIVOS.indexOf(a.estado)>=0) activa[a.id_lead] = a;
    if(a.id_entrenador===id_entrenador && a.origen==='bolsa' && (a.estado==='pendiente'||a.estado==='en_curso')) misSinParte++;
  }
  var ents = readEntrenadores_(), nomEnt = {};
  for(var e=0;e<ents.length;e++) nomEnt[ents[e].id] = ents[e].nombre;
  var partes = readPartes_(), hist = {};
  for(var k=0;k<partes.length;k++){
    var p = partes[k];
    if(p.estado !== 'aprobado') continue;
    (hist[p.id_lead] = hist[p.id_lead] || []).push(p);
  }
  var out = [];
  for(var j=0;j<leads.length;j++){
    var L = leads[j];
    if(!L.enBolsa || activa[String(L.id)]) continue;
    var h = (hist[String(L.id)] || []).sort(function(x,y){ return x.creadoEn<y.creadoEn?-1:1; });
    var ult = h.length ? h[h.length-1] : null;
    out.push({
      id_lead: L.id, nombre: L.nombre||'', interes: L.interes||'', procedencia: L.procedencia||'',
      estado: L.estado||'', fecha_gestion: L.fechaGestion||'', bolsa_desde: L.bolsaDesde||'',
      intentos: h.length, duo: !!L.duo,
      ultimo: ult ? {resultado:ult.resultado, entrenador:nomEnt[ult.id_entrenador]||ult.id_entrenador, fecha:ult.creadoEn, nota:ult.nota_entrenador} : null
    });
  }
  out.sort(function(x,y){ return (x.bolsa_desde||x.fecha_gestion) < (y.bolsa_desde||y.fecha_gestion) ? 1 : -1; });
  return {ok:true, leads:out, mis_sin_parte:misSinParte, limite:LIMITE_BOLSA};
}

function cogerLead_(data){
  var id_lead = String(data.id_lead), id_entrenador = String(data.id_entrenador);
  var leads = readLeads(), lead = null;
  for(var i=0;i<leads.length;i++){ if(String(leads[i].id)===id_lead){ lead = leads[i]; break; } }
  if(!lead) return {ok:false, error:'no_existe'};
  if(!lead.enBolsa) return {ok:false, error:'fuera_bolsa'};
  var asigns = readAsignaciones_(), misSinParte = 0;
  for(var j=0;j<asigns.length;j++){
    var a = asigns[j];
    if(a.id_lead===id_lead && ESTADOS_ASIG_ACTIVOS.indexOf(a.estado)>=0){
      return {ok:false, error:'ya_cogido', por:nombreEntrenador_(a.id_entrenador)};
    }
    if(a.id_entrenador===id_entrenador && a.origen==='bolsa' && (a.estado==='pendiente'||a.estado==='en_curso')) misSinParte++;
  }
  if(misSinParte >= LIMITE_BOLSA) return {ok:false, error:'limite', limite:LIMITE_BOLSA};
  var idAsig = crearAsignacion_(lead, id_entrenador, '🎯 Cogido de la bolsa', hoyMadrid(), 'bolsa');
  return {ok:true, id_asignacion:idAsig};
}

function misLeads_(id_entrenador){
  var asigns = readAsignaciones_();
  var leads = readLeads();
  var leadsById = {};
  for(var i=0;i<leads.length;i++) leadsById[String(leads[i].id)] = leads[i];

  // Cuáles tienen parte ya enviado (para mostrar el badge correcto)
  var partes = readPartes_();
  var asigCon = {};
  for(var p=0;p<partes.length;p++){
    if(partes[p].corrige_a) continue;   // v29: las correcciones van aparte
    if(['pendiente','aprobado','rechazado'].indexOf(partes[p].estado)>=0){
      asigCon[partes[p].id_asignacion] = partes[p];
    }
  }

  var favs = readFavoritos_();   // v15: favoritos por lead (los mismos que en el CRM)
  var out = [];
  for(var k=0;k<asigns.length;k++){
    var a = asigns[k];
    if(a.id_entrenador !== id_entrenador) continue;
    if(['pendiente','en_curso','con_parte'].indexOf(a.estado)<0) continue;
    var L = leadsById[String(a.id_lead)];
    if(!L) continue;
    var parte = asigCon[a.id];
    out.push({
      id_asignacion: a.id,
      id_lead: a.id_lead,
      nombre: L.nombre || '',
      tel: L.tel || '',
      mail: L.mail || '',
      interes: L.interes || '',
      procedencia: L.procedencia || '',
      estado: L.estado || '',
      nota_lead: L.nota || '',
      fecha_gestion: L.fechaGestion || '',
      lead_creado: L.creadoEn || '',   // v36: hora exacta de entrada, para ordenar (lo más nuevo arriba)
      ultimo_contacto: L.ultimoContacto || '',
      llamadas_hechas: L.llamadasHechas || 0,
      prox_fecha: L.proxFecha || '',
      prox_hora: L.proxHora || '',
      prox_tipo: L.proxTipo || '',
      prox_nota: L.proxNota || '',
      prox_franja: L.proxFranja || '',
      fecha_visita: L.fechaVisita || '',
      hora_visita: L.horaVisita || '',
      mensaje_enviado_en: L.mensajeEnviadoEn || '',
      respuesta_encuesta: L.respuestaEncuesta || '',
      respuesta_fecha: L.respuestaFecha || '',
      nota_jon: a.nota || '',
      creadoEn: a.creadoEn,
      fecha_llamada: a.fecha_llamada || '',
      estado_asig: a.estado,
      origen: a.origen || '',
      franja: a.franja || '',
      hora: a.hora || '',
      intentos: a.intentos ? a.intentos.split('|') : [],
      historial: _historialLista_(a),
      favorito: !!favs[String(a.id_lead)],
      duo: !!L.duo,
      duo_nombre: L.duoNombre || '',
      con_parte: !!parte,
      parte_estado: parte ? parte.estado : null,
      parte_rechazo: (parte && parte.estado==='rechazado') ? (parte.nota_jon||'') : null,
      parte: (parte && parte.estado==='pendiente') ? datosParte_(parte) : null   // v29: para poder editarlo
    });
  }
  out.sort(function(x,y){ return x.creadoEn>y.creadoEn?-1:1; });
  return {ok:true, leads:out, favs_lead:true};
}

function detalleLead_(id_lead){
  var leads = readLeads();
  for(var i=0;i<leads.length;i++){
    if(String(leads[i].id) === String(id_lead)){
      return {ok:true, lead:leads[i]};
    }
  }
  return {ok:false, error:'no encontrado'};
}

// Informe por entrenador: stats + lista de partes en el rango [desde, hasta] (inclusivos)
// Si no se pasa desde/hasta, devuelve TODO lo del entrenador.
function informeEntrenador_(id_entrenador, desde, hasta){
  var partes = readPartes_();
  var leads = readLeads();
  var leadsById = {};
  for(var i=0;i<leads.length;i++) leadsById[String(leads[i].id)] = leads[i];
  var stats = {total:0, cogio:0, no_cogio:0, buzon:0, apagado:0, duos:0};
  var lista = [];
  // v29: última corrección de cada parte (las filas van en orden de creación)
  var corr = {};
  for(var c=0;c<partes.length;c++){ if(partes[c].corrige_a) corr[partes[c].corrige_a] = partes[c]; }
  for(var k=0;k<partes.length;k++){
    var p = partes[k];
    if(p.id_entrenador !== id_entrenador) continue;
    if(p.corrige_a) continue;
    var dia = (p.creadoEn||'').substring(0,10);
    if(desde && dia < desde) continue;
    if(hasta && dia > hasta) continue;
    stats.total++;
    if(stats.hasOwnProperty(p.resultado)) stats[p.resultado]++;
    if(p.duo) stats.duos++;
    var L = leadsById[String(p.id_lead)] || {};
    lista.push({
      id_parte: p.id,
      id_lead: p.id_lead,
      lead_nombre: L.nombre || '(sin nombre)',
      lead_tel: L.tel || '',
      resultado: p.resultado,
      nota_entrenador: p.nota_entrenador,
      estado_parte: p.estado,
      creadoEn: p.creadoEn,
      propuesta_estado: p.propuesta_estado,
      propuesta_prox_fecha: p.propuesta_prox_fecha,
      propuesta_prox_tipo: p.propuesta_prox_tipo,
      duo: p.duo,
      editadoEn: p.editadoEn,
      datos: datosParte_(p),
      correccion: corr[p.id] ? {estado: corr[p.id].estado, motivo: corr[p.id].estado==='rechazado' ? corr[p.id].nota_jon : '', creadoEn: corr[p.id].creadoEn, datos: datosParte_(corr[p.id])} : null
    });
  }
  // Más recientes arriba
  lista.sort(function(x,y){ return x.creadoEn>y.creadoEn?-1:1; });
  return {ok:true, stats:stats, partes:lista};
}

// Devuelve TODAS las asignaciones agrupadas por id_lead, ordenadas por creadoEn.
// Cada asignación incluye estado + nombre del entrenador para que el CRM pueda
// mostrar chips (los activos normales, los pasados tachados).
function historialAsignaciones_(){
  var asigns = readAsignaciones_();
  var ents = readEntrenadores_();
  var entsById = {};
  for(var i=0;i<ents.length;i++) entsById[ents[i].id] = ents[i];
  var mapa = {};
  for(var k=0;k<asigns.length;k++){
    var a = asigns[k];
    var E = entsById[a.id_entrenador] || {};
    if(!mapa[a.id_lead]) mapa[a.id_lead] = [];
    mapa[a.id_lead].push({
      id_asignacion: a.id,
      id_entrenador: a.id_entrenador,
      nombre_entrenador: E.nombre || a.id_entrenador,
      estado: a.estado,
      creadoEn: a.creadoEn,
      fecha_llamada: a.fecha_llamada || '',
      origen: a.origen || ''
    });
  }
  // Ordenar cada lista por creadoEn (más reciente primero)
  Object.keys(mapa).forEach(function(id){
    mapa[id].sort(function(a,b){ return a.creadoEn>b.creadoEn?-1:1; });
  });
  return {ok:true, historial:mapa};
}

function asignacionesActivas_(){
  var asigns = readAsignaciones_();
  var ents = readEntrenadores_();
  var entsById = {};
  for(var i=0;i<ents.length;i++) entsById[ents[i].id] = ents[i];
  var ACTIVOS = {pendiente:1, en_curso:1, con_parte:1};
  var out = [];
  for(var k=0;k<asigns.length;k++){
    var a = asigns[k];
    if(!ACTIVOS[a.estado]) continue;
    var E = entsById[a.id_entrenador] || {};
    out.push({
      id_asignacion: a.id,
      id_lead: a.id_lead,
      id_entrenador: a.id_entrenador,
      nombre_entrenador: E.nombre || a.id_entrenador,
      estado: a.estado,
      nota: a.nota,
      creadoEn: a.creadoEn,
      fecha_llamada: a.fecha_llamada || '',
      origen: a.origen || ''
    });
  }
  return {ok:true, asignaciones:out};
}

function descartarAsignacion_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][0]) === String(data.id_asignacion)){
      if(String(datos[r][2]) !== String(data.id_entrenador)) return {ok:false, error:'no es tu asignacion'};
      if(['pendiente','en_curso','con_parte'].indexOf(String(datos[r][4]))<0) return {ok:false, error:'ya no esta activa'};
      s.getRange(r+1, 5).setValue('descartada');
      return {ok:true, id_asignacion:data.id_asignacion};
    }
  }
  return {ok:false, error:'asignacion no encontrada'};
}

function reagendarAsignacion_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][0]) === String(data.id_asignacion)){
      if(String(datos[r][2]) !== String(data.id_entrenador)) return {ok:false, error:'no es tu asignacion'};
      if(['pendiente','en_curso','con_parte'].indexOf(String(datos[r][4]))<0) return {ok:false, error:'ya no esta activa'};
      // Escribir la fecha nueva en la columna 9 forzando texto puro
      s.getRange(r+1, 9).setNumberFormat('@').setValue(data.fecha_llamada);
      // v11: franja (manana/tarde/'') y hora concreta (HH:mm) si la app las manda
      if(typeof data.franja !== 'undefined') s.getRange(r+1, 11).setNumberFormat('@').setValue(data.franja === 'manana' || data.franja === 'tarde' ? data.franja : '');
      if(typeof data.hora !== 'undefined') s.getRange(r+1, 12).setNumberFormat('@').setValue(/^\d{2}:\d{2}$/.test(String(data.hora)) ? data.hora : '');
      // v12: si reagenda después de hablar con él, cuenta como llamada hecha
      var historial = String(datos[r][13]||'');
      if(String(data.llamada) === '1'){
        var cuando = _fmtDiaCorto_(data.fecha_llamada) + (/^\d{2}:\d{2}$/.test(String(data.hora||'')) ? ' a las '+data.hora : (data.franja==='manana' ? ' por la mañana' : (data.franja==='tarde' ? ' por la tarde' : '')));
        var txt = 'cogió, pidió llamar el ' + cuando + (data.nota_extra ? ' — ' + String(data.nota_extra).replace(/[|;]/g, ',') : '');
        historial = _historialAnadir_(historial, 'reagenda', txt);
        s.getRange(r+1, 14).setNumberFormat('@').setValue(historial);
      }
      // Añadir nota opcional al final de la nota existente si viene
      if(data.nota_extra){
        var notaVieja = String(datos[r][3]||'');
        var separador = notaVieja ? ' · ' : '';
        s.getRange(r+1, 4).setValue(notaVieja + separador + '[Reagendado por entrenador: ' + data.nota_extra + ']');
      }
      return {ok:true, id_asignacion:data.id_asignacion, fecha_llamada:data.fecha_llamada, historial:_historialParse_(historial)};
    }
  }
  return {ok:false, error:'asignacion no encontrada'};
}

// v11: "No cogió" -> un único reintento. Se anota la hora del intento y la llamada
// pasa a la otra franja: mañana -> esta tarde; tarde -> mañana por la mañana.
function reintentarAsignacion_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][0]) !== String(data.id_asignacion)) continue;
    if(String(datos[r][2]) !== String(data.id_entrenador)) return {ok:false, error:'no es tu asignacion'};
    if(['pendiente','en_curso'].indexOf(String(datos[r][4]))<0) return {ok:false, error:'ya no esta activa'};
    var previos = String(datos[r][12]||'');
    var lista = previos ? previos.split('|') : [];
    if(lista.length >= 1) return {ok:false, error:'ya_reintentado', intentos:lista};
    var ahora = fechaHoraMadrid();
    lista.push(ahora);
    var hoy = hoyMadrid(), franja, fecha;
    if(parseInt(horaMadrid().substring(0,2),10) < 15){ fecha = hoy; franja = 'tarde'; }
    else { fecha = sumarDias_(hoy, 1); franja = 'manana'; }
    s.getRange(r+1, 9).setNumberFormat('@').setValue(fecha);
    var historial = _historialAnadir_(String(datos[r][13]||''), 'nocogio', 'no cogió');
    s.getRange(r+1, 11, 1, 4).setNumberFormat('@').setValues([[franja, '', lista.join('|'), historial]]);
    return {ok:true, fecha_llamada:fecha, franja:franja, hora:'', intentos:lista, historial:_historialParse_(historial)};
  }
  return {ok:false, error:'asignacion no encontrada'};
}

// v16: el entrenador no lo ha cogido y lo manda directamente a la bolsa (sin parte que revisar).
function mandarABolsa_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  var fila = -1;
  for(var r=1;r<datos.length;r++){ if(String(datos[r][0]) === String(data.id_asignacion)){ fila = r; break; } }
  if(fila < 0) return {ok:false, error:'asignacion no encontrada'};
  if(String(datos[fila][2]) !== String(data.id_entrenador)) return {ok:false, error:'no es tu asignacion'};
  var estado = String(datos[fila][4]);
  var id_lead = String(datos[fila][1]);
  var leads = readLeads(), L = null;
  for(var j=0;j<leads.length;j++){ if(String(leads[j].id) === id_lead){ L = leads[j]; break; } }
  if(!L) return {ok:false, error:'lead no encontrado'};
  // Repetido (doble toque o reintento por mala cobertura): ya estaba hecho
  if(estado === 'completado' && L.enBolsa) return {ok:true, en_bolsa:true, ya:true};
  if(estado === 'con_parte') return {ok:false, error:'ya tiene parte enviado'};
  if(['pendiente','en_curso'].indexOf(estado) < 0) return {ok:false, error:'ya no esta activa'};

  var ahora = fechaHoraMadrid();
  var quien = nombreEntrenador_(data.id_entrenador);
  var notaEnt = String(data.nota_entrenador || '');
  // Lead: a la bolsa, con la llamada anotada (igual que al aprobar un parte de "no cogió")
  if(!L.enBolsa){ L.enBolsa = true; L.bolsaDesde = hoyMadrid(); }
  var previas = _historialLista_({historial:String(datos[fila][13]||''), intentos:String(datos[fila][12]||'')}).length;
  L.llamadasTotales = (parseInt(L.llamadasTotales||0,10)||0) + 1 + previas;
  L.nota = (L.nota ? L.nota + '\n' : '') + '👤 No cogió · ' + quien + ' · ' + ahora + ' — 🎯 lo mandó a la bolsa' + (notaEnt ? ' — ' + notaEnt : '');
  L.ultimoContacto = hoyMadrid();
  actualizarLeadEnSheet_(L);

  // Parte ya aprobado: cuenta en el informe del entrenador y en "intentos" de la bolsa
  hojaPartes_().appendRow([
    'pa' + Date.now() + Math.floor(Math.random()*1000), String(data.id_asignacion), id_lead, String(data.id_entrenador),
    'no_cogio', notaEnt, '', '', '', '', '', '', '', 'false', '',
    'aprobado', ahora, ahora, '🎯 Mandado a la bolsa por ' + quien, '', ''
  ]);
  // La llamada se cierra: sale de su lista y queda libre en la bolsa
  s.getRange(fila+1, 5).setValue('completado');
  return {ok:true, en_bolsa:true, id_lead:id_lead};
}

// v12: historial de llamadas de cada asignación (columna 14).
// Formato: "yyyy-MM-dd HH:mm;tipo;texto|..." (tipo: nocogio | reagenda)
function _historialAnadir_(previo, tipo, texto){
  var item = fechaHoraMadrid() + ';' + tipo + ';' + String(texto||'').replace(/[|;]/g, ',');
  return previo ? previo + '|' + item : item;
}
function _historialParse_(txt){
  if(!txt) return [];
  return String(txt).split('|').map(function(s){ var p = s.split(';'); return {fecha:p[0]||'', tipo:p[1]||'', txt:p.slice(2).join(';')}; });
}
// Lista para la app; las asignaciones de la v11 solo tenían "intentos" (no cogió)
function _historialLista_(a){
  var h = _historialParse_(a.historial);
  if(!h.length && a.intentos) h = a.intentos.split('|').map(function(f){ return {fecha:f, tipo:'nocogio', txt:'no cogió'}; });
  return h;
}
// v13: estrella del entrenador en una asignación suya (columna 15: '1' o '')
function marcarFavorito_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][0]) !== String(data.id_asignacion)) continue;
    if(String(datos[r][2]) !== String(data.id_entrenador)) return {ok:false, error:'no es tu asignacion'};
    var fav = String(data.fav) === '1';
    s.getRange(r+1, 15).setNumberFormat('@').setValue(fav ? '1' : '');
    marcarFavLead_(String(datos[r][1]), fav, String(data.id_entrenador));   // v15: lo ve también el CRM
    return {ok:true, id_asignacion:data.id_asignacion, id_lead:String(datos[r][1]), favorito:fav};
  }
  return {ok:false, error:'asignacion no encontrada'};
}

// ============================================================
//   v15: FAVORITOS POR LEAD (compartidos CRM <-> app de llamadas)
// ============================================================
// Pestaña "Favoritos": id_lead | favorito ('1' o '') | quien (crm o id del entrenador) | actualizado
function hojaFavoritos_(){
  var libro = libro_();
  var s = libro.getSheetByName('Favoritos');
  if(s) return s;
  try{ s = libro.insertSheet('Favoritos'); }
  catch(e){ return libro.getSheetByName('Favoritos'); }   // la ha creado otra petición a la vez
  // Primera vez: se pasan las estrellas que ya había en la app (columna 15 de Asignaciones)
  var filas = [['id_lead','favorito','quien','actualizado']], vistos = {}, ahora = fechaHoraMadrid();
  readAsignaciones_().forEach(function(a){
    if(a.favorito && a.id_lead && !vistos[a.id_lead]){ vistos[a.id_lead] = 1; filas.push([a.id_lead, '1', a.id_entrenador, ahora]); }
  });
  s.getRange(1, 1, filas.length, 4).setNumberFormat('@').setValues(filas);
  return s;
}
function readFavoritos_(){
  var d = hojaFavoritos_().getDataRange().getValues(), out = {};
  for(var i=1;i<d.length;i++){ if(d[i][0] && String(d[i][1]) === '1') out[String(d[i][0])] = true; }
  return out;
}
function marcarFavLead_(id_lead, fav, quien){
  id_lead = String(id_lead||'');
  if(!id_lead) return {ok:false, error:'falta id_lead'};
  var s = hojaFavoritos_();
  var d = s.getDataRange().getValues();
  var fila = [id_lead, fav ? '1' : '', String(quien||''), fechaHoraMadrid()];
  for(var i=1;i<d.length;i++){
    if(String(d[i][0]) === id_lead){
      s.getRange(i+1, 1, 1, 4).setNumberFormat('@').setValues([fila]);
      return {ok:true, id_lead:id_lead, favorito:fav};
    }
  }
  if(fav) s.getRange(s.getLastRow()+1, 1, 1, 4).setNumberFormat('@').setValues([fila]);
  return {ok:true, id_lead:id_lead, favorito:fav};
}

function _fmtDiaCorto_(iso){ var m = String(iso||'').match(/^\d{4}-(\d{2})-(\d{2})/); return m ? m[2]+'/'+m[1] : String(iso||''); }

// Hora "HH:mm" aunque Sheets la haya convertido en fecha
function _horaTxt_(v){
  if(!v && v!==0) return '';
  if(v instanceof Date) return Utilities.formatDate(v, 'Europe/Madrid', 'HH:mm');
  var m = String(v).trim().match(/^(\d{1,2}):(\d{2})/);
  return m ? ('0'+m[1]).slice(-2)+':'+m[2] : '';
}

function descartarTodas_(data){
  var s = hojaAsignaciones_();
  var datos = s.getDataRange().getValues();
  var n = 0;
  for(var r=1;r<datos.length;r++){
    if(String(datos[r][2]) === String(data.id_entrenador)
       && ['pendiente','en_curso','con_parte'].indexOf(String(datos[r][4]))>=0){
      s.getRange(r+1, 5).setValue('descartada');
      n++;
    }
  }
  return {ok:true, descartadas:n};
}

// Convierte lo que sea (Date, string ISO, string con hora, "") a "yyyy-MM-dd" zona Madrid
function normalizarFecha_(v){
  if(!v && v!==0) return '';
  if(v instanceof Date){
    return Utilities.formatDate(v, 'Europe/Madrid', 'yyyy-MM-dd');
  }
  var s = String(v).trim();
  if(!s) return '';
  // Ya viene en formato yyyy-MM-dd
  if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // yyyy-MM-ddTHH:MM:SS o "yyyy-MM-dd HH:MM"
  var m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if(m) return m[1];
  // Como último recurso intento parseo Date
  var d = new Date(s);
  if(!isNaN(d)) return Utilities.formatDate(d, 'Europe/Madrid', 'yyyy-MM-dd');
  return '';
}

function readAsignaciones_(){
  var s = hojaAsignaciones_();
  var data = s.getDataRange().getValues();
  var out = [];
  for(var i=1;i<data.length;i++){
    var r = data[i];
    if(!r[0]) continue;
    out.push({id:String(r[0]), id_lead:String(r[1]), id_entrenador:String(r[2]), nota:String(r[3]||''), estado:String(r[4]||''), creadoEn:String(r[5]||''), nombre:String(r[6]||''), tel:String(r[7]||''), fecha_llamada:normalizarFecha_(r[8]), origen:String(r[9]||''), franja:String(r[10]||''), hora:_horaTxt_(r[11]), intentos:String(r[12]||''), historial:String(r[13]||''), favorito:String(r[14]||'')==='1'});
  }
  return out;
}

function hojaAsignaciones_(){
  var s = libro_().getSheetByName('Asignaciones');
  if(!s){
    s = libro_().insertSheet('Asignaciones');
    s.getRange(1,1,1,15).setValues([['id','id_lead','id_entrenador','nota','estado','creadoEn','nombre_cache','tel_cache','fecha_llamada','origen','franja','hora','intentos','historial','favorito']]);
  } else if(s.getRange(1,10).getValue() !== 'origen'){
    s.getRange(1,10).setValue('origen'); // v8: columna nueva en hojas antiguas
  }
  if(s.getRange(1,11).getValue() !== 'franja'){
    s.getRange(1,11,1,3).setValues([['franja','hora','intentos']]); // v11
  }
  if(s.getRange(1,14).getValue() !== 'historial'){
    s.getRange(1,14).setValue('historial'); // v12
  }
  if(s.getRange(1,15).getValue() !== 'favorito'){
    s.getRange(1,15).setValue('favorito'); // v13
  }
  return s;
}

// ============================================================
//   EQUIPO - PARTES (entrenador -> Jon)
// ============================================================
function enviarParte_(data){
  var id_asig = data.id_asignacion;
  // Datos del parte
  var resultado = data.resultado || ''; // cogio | no_cogio | buzon | apagado
  // Mantenemos compat: si llega 'ocupado' (versión vieja del front), tratarlo como apagado
  if(resultado === 'ocupado') resultado = 'apagado';
  if(['cogio','no_cogio','buzon','apagado'].indexOf(resultado) < 0) return {ok:false, error:'resultado no valido'};

  var asigns = readAsignaciones_();
  var asig = null;
  for(var i=0;i<asigns.length;i++){ if(asigns[i].id === id_asig){ asig = asigns[i]; break; } }
  if(!asig) return {ok:false, error:'asignacion no encontrada'};
  if(asig.id_entrenador !== data.id_entrenador) return {ok:false, error:'no es tu asignacion'};
  // v10: un solo parte por llamada. Si ya hay uno pendiente (doble toque), devolvemos ese.
  if(asig.estado === 'con_parte'){
    var yaHay = readPartes_();
    for(var q=0;q<yaHay.length;q++){
      if(yaHay[q].id_asignacion === id_asig && yaHay[q].estado === 'pendiente') return {ok:true, id_parte:yaHay[q].id, duplicado_evitado:true};
    }
  }
  if(['pendiente','en_curso','con_parte'].indexOf(asig.estado) < 0) return {ok:false, error:'esta llamada ya esta cerrada'};

  // Empaquetar el parte
  var parte = {
    id: 'pa' + Date.now() + Math.floor(Math.random()*1000),
    id_asignacion: id_asig,
    id_lead: asig.id_lead,
    id_entrenador: data.id_entrenador,
    resultado: resultado,
    nota_entrenador: data.nota_entrenador || '',
    propuesta_estado: data.propuesta_estado || '',
    propuesta_prox_fecha: data.propuesta_prox_fecha || '',
    propuesta_prox_hora: data.propuesta_prox_hora || '',
    propuesta_prox_tipo: data.propuesta_prox_tipo || '',
    propuesta_prox_nota: data.propuesta_prox_nota || '',
    propuesta_visita_fecha: data.propuesta_visita_fecha || '',
    propuesta_visita_hora: data.propuesta_visita_hora || '',
    sugerir_wa: data.sugerir_wa === 'true' || data.sugerir_wa === true,
    texto_wa: data.texto_wa || '',
    duo: String(data.duo) === '1' || data.duo === true,
    duo_nombre: data.duo_nombre || '',
    estado: 'pendiente',
    creadoEn: fechaHoraMadrid(),
    revisadoEn: '',
    nota_jon: ''
  };

  var s = hojaPartes_();
  s.appendRow([
    parte.id, parte.id_asignacion, parte.id_lead, parte.id_entrenador,
    parte.resultado, parte.nota_entrenador, parte.propuesta_estado,
    parte.propuesta_prox_fecha, parte.propuesta_prox_hora, parte.propuesta_prox_tipo, parte.propuesta_prox_nota,
    parte.propuesta_visita_fecha, parte.propuesta_visita_hora,
    parte.sugerir_wa?'true':'false', parte.texto_wa,
    parte.estado, parte.creadoEn, parte.revisadoEn, parte.nota_jon,
    parte.duo ? '1' : '', parte.duo_nombre
  ]);

  // Marcar asignacion como con_parte
  var sa = hojaAsignaciones_();
  var dd = sa.getDataRange().getValues();
  for(var r=1;r<dd.length;r++){ if(String(dd[r][0]) === id_asig){ sa.getRange(r+1, 5).setValue('con_parte'); break; } }

  return {ok:true, id_parte:parte.id};
}

// v29: lo que se puede cambiar de un parte (para rellenar el formulario de la app)
function datosParte_(P){
  return {
    id: P.id, resultado: P.resultado, nota_entrenador: P.nota_entrenador,
    propuesta_estado: P.propuesta_estado, propuesta_prox_fecha: P.propuesta_prox_fecha,
    propuesta_prox_hora: P.propuesta_prox_hora, propuesta_prox_tipo: P.propuesta_prox_tipo,
    propuesta_prox_nota: P.propuesta_prox_nota, propuesta_visita_fecha: P.propuesta_visita_fecha,
    propuesta_visita_hora: P.propuesta_visita_hora, sugerir_wa: P.sugerir_wa, texto_wa: P.texto_wa,
    duo: P.duo, duo_nombre: P.duo_nombre, creadoEn: P.creadoEn
  };
}

// v29: el entrenador cambia su parte.
//  - Pendiente (Jon no lo ha visto): se cambia ese mismo parte.
//  - Aprobado: parte nuevo de CORRECCIÓN (corrige_a) para que Jon lo apruebe. Si ya había
//    una corrección pendiente de ese parte, se cambia esa (no se amontonan).
function editarParte_(data){
  var resultado = data.resultado || '';
  if(resultado === 'ocupado') resultado = 'apagado';
  if(['cogio','no_cogio','buzon','apagado'].indexOf(resultado) < 0) return {ok:false, error:'resultado no valido'};
  var partes = readPartes_();
  var P = null;
  for(var i=0;i<partes.length;i++){ if(partes[i].id === String(data.id_parte)){ P = partes[i]; break; } }
  if(!P) return {ok:false, error:'parte no encontrado'};
  if(P.id_entrenador !== data.id_entrenador) return {ok:false, error:'no es tu parte'};
  var campos = [
    resultado, data.nota_entrenador || '', data.propuesta_estado || '',
    data.propuesta_prox_fecha || '', data.propuesta_prox_hora || '', data.propuesta_prox_tipo || '', data.propuesta_prox_nota || '',
    data.propuesta_visita_fecha || '', data.propuesta_visita_hora || '',
    (data.sugerir_wa === 'true' || data.sugerir_wa === true) ? 'true' : 'false', data.texto_wa || ''
  ]; // columnas 5 a 15
  var duo = (String(data.duo) === '1' || data.duo === true) ? '1' : '';
  var duoNom = duo ? (data.duo_nombre || '') : '';
  var ahora = fechaHoraMadrid();
  var s = hojaPartes_();
  function escribir(idParte){
    var d = s.getDataRange().getValues();
    for(var r=1;r<d.length;r++){
      if(String(d[r][0]) === idParte){
        s.getRange(r+1, 5, 1, 11).setValues([campos]);
        s.getRange(r+1, 20, 1, 3).setValues([[duo, duoNom, ahora]]);
        return true;
      }
    }
    return false;
  }
  if(P.estado === 'pendiente'){
    escribir(P.id);
    return {ok:true, modo:'editado', id_parte:P.id};
  }
  if(P.estado === 'rechazado') return {ok:false, error:'Jon rechazó este parte: corrígelo desde tu bandeja'};
  if(P.estado !== 'aprobado') return {ok:false, error:'este parte ya no se puede cambiar'};
  var orig = P.corrige_a || P.id;
  for(var k=0;k<partes.length;k++){
    if(partes[k].corrige_a === orig && partes[k].estado === 'pendiente'){
      escribir(partes[k].id);
      return {ok:true, modo:'correccion', id_parte:partes[k].id};
    }
  }
  var id = 'pa' + Date.now() + Math.floor(Math.random()*1000);
  s.appendRow([id, P.id_asignacion, P.id_lead, P.id_entrenador].concat(campos).concat(['pendiente', ahora, '', '', duo, duoNom, '', orig]));
  return {ok:true, modo:'correccion', id_parte:id};
}

function partesPendientes_(){
  var partes = readPartes_();
  var leads = readLeads();
  var leadsById = {};
  for(var i=0;i<leads.length;i++) leadsById[String(leads[i].id)] = leads[i];
  var ents = readEntrenadores_();
  var entsById = {};
  for(var j=0;j<ents.length;j++) entsById[ents[j].id] = ents[j];

  var partesById = {};
  for(var pb=0;pb<partes.length;pb++) partesById[partes[pb].id] = partes[pb];
  var out = [];
  for(var k=0;k<partes.length;k++){
    if(partes[k].estado !== 'pendiente') continue;
    var L = leadsById[String(partes[k].id_lead)] || {};
    var E = entsById[partes[k].id_entrenador] || {};
    var O = partes[k].corrige_a ? partesById[partes[k].corrige_a] : null;
    out.push({
      id_parte: partes[k].id,
      id_asignacion: partes[k].id_asignacion,
      id_lead: partes[k].id_lead,
      lead_nombre: L.nombre||'(sin nombre)',
      lead_tel: L.tel||'',
      lead_estado: L.estado||'',
      lead_en_bolsa: !!L.enBolsa,
      entrenador_nombre: E.nombre||partes[k].id_entrenador,
      resultado: partes[k].resultado,
      nota_entrenador: partes[k].nota_entrenador,
      propuesta_estado: partes[k].propuesta_estado,
      propuesta_prox_fecha: partes[k].propuesta_prox_fecha,
      propuesta_prox_hora: partes[k].propuesta_prox_hora,
      propuesta_prox_tipo: partes[k].propuesta_prox_tipo,
      propuesta_prox_nota: partes[k].propuesta_prox_nota,
      propuesta_visita_fecha: partes[k].propuesta_visita_fecha,
      propuesta_visita_hora: partes[k].propuesta_visita_hora,
      sugerir_wa: partes[k].sugerir_wa,
      texto_wa: partes[k].texto_wa,
      duo: partes[k].duo,
      duo_nombre: partes[k].duo_nombre,
      lead_duo: !!L.duo,
      creadoEn: partes[k].creadoEn,
      editadoEn: partes[k].editadoEn,
      corrige_a: partes[k].corrige_a,
      original: O ? datosParte_(O) : null
    });
  }
  out.sort(function(x,y){ return x.creadoEn>y.creadoEn?-1:1; });
  return {ok:true, partes:out};
}

function aprobarParte_(data){
  var id_parte = data.id_parte;
  var partes = readPartes_();
  var idx = -1;
  for(var i=0;i<partes.length;i++){ if(partes[i].id === id_parte){ idx = i; break; } }
  if(idx === -1) return {ok:false, error:'parte no encontrado'};
  if(partes[idx].estado !== 'pendiente') return {ok:false, error:'ya gestionado'};
  var esCorreccion = !!partes[idx].corrige_a;   // v29
  // v10: si esa llamada ya tiene otro parte aprobado, este es un repetido: se descarta sin tocar el lead.
  var asigsAp = readAsignaciones_();
  for(var qa=0;qa<asigsAp.length && !esCorreccion;qa++){
    if(asigsAp[qa].id === partes[idx].id_asignacion && asigsAp[qa].estado === 'completado'){
      var spD = hojaPartes_(), dpD = spD.getDataRange().getValues();
      for(var rd=1;rd<dpD.length;rd++){
        if(String(dpD[rd][0]) === id_parte){ spD.getRange(rd+1,16).setValue('duplicado'); spD.getRange(rd+1,18).setValue(fechaHoraMadrid()); break; }
      }
      return {ok:true, duplicado:true, id_lead:partes[idx].id_lead};
    }
  }

  // Permitir override desde Jon ("editar y aprobar")
  var P = partes[idx];
  var overrides = data.overrides || {};
  ['propuesta_estado','propuesta_prox_fecha','propuesta_prox_hora','propuesta_prox_tipo','propuesta_prox_nota','propuesta_visita_fecha','propuesta_visita_hora','duo','duo_nombre'].forEach(function(k){
    if(typeof overrides[k] !== 'undefined') P[k] = overrides[k];
  });

  // Aplicar al lead
  var leads = readLeads();
  var li = -1;
  for(var j=0;j<leads.length;j++){ if(String(leads[j].id) === String(P.id_lead)){ li = j; break; } }
  if(li === -1) return {ok:false, error:'lead no encontrado'};

  var L = leads[li];
  var hoy = hoyMadrid();
  var fechaHora = fechaHoraMadrid();

  var resTxt = (P.resultado === 'cogio' ? 'Cogió' : (P.resultado === 'no_cogio' ? 'No cogió' : (P.resultado === 'buzon' ? 'Buzón' : 'Apagado')));
  // Formato nuevo: resultado primero, luego entrenador, luego fecha. Lo importante a la vista.
  var nota = '👤 ' + resTxt + ' · ' + nombreEntrenador_(P.id_entrenador) + ' · ' + fechaHora;
  if(P.nota_entrenador) nota += ' — ' + P.nota_entrenador;

  // v29: CORRECCIÓN de un parte ya aprobado. No es una llamada nueva: no suma intentos ni
  // toca la bolsa ni la asignación. Lo que diga la corrección manda; sin próximo contacto,
  // se quita el que había (p.ej. "volver a contactar" y luego le dijo que ya nada).
  if(esCorreccion){
    if(P.propuesta_estado){ L.estado = P.propuesta_estado; }
    if(P.propuesta_visita_fecha){ L.fechaVisita = P.propuesta_visita_fecha; }
    if(P.propuesta_visita_hora){ L.horaVisita = P.propuesta_visita_hora; }
    if(P.duo === true || String(P.duo) === '1'){ L.duo = true; if(P.duo_nombre) L.duoNombre = P.duo_nombre; }
    if(P.propuesta_prox_fecha){
      L.proxFecha = P.propuesta_prox_fecha;
      L.proxHora = P.propuesta_prox_hora || '';
      L.proxTipo = P.propuesta_prox_tipo || 'llamada';
      L.proxNota = P.propuesta_prox_nota || '';
      L.proxFranja = parseInt((P.propuesta_prox_hora||'09:00').substring(0,2),10)<14?'manana':'tarde';
      L.llamadasHechas = 0; L.rezagado = false; L.mensajeEnviadoEn = '';
    } else if(P.sugerir_wa && P.texto_wa){
      L.proxFecha = hoy; L.proxHora = ''; L.proxTipo = 'mensaje'; L.proxFranja = 'manana';
      L.proxNota = 'Mensaje sugerido por ' + nombreEntrenador_(P.id_entrenador) + ': ' + String(P.texto_wa).substring(0, 140);
      L.llamadasHechas = 0; L.rezagado = false; L.mensajeEnviadoEn = '';
    } else {
      L.proxFecha = ''; L.proxHora = ''; L.proxTipo = ''; L.proxNota = ''; L.proxFranja = '';
      L.llamadasHechas = 0; L.rezagado = false;
    }
    L.nota = (L.nota?L.nota+'\n':'') + '✏️ Corrige su parte · ' + nombreEntrenador_(P.id_entrenador) + ' · ' + fechaHora + ' · ' + resTxt
      + (P.propuesta_estado ? ' → ' + P.propuesta_estado : '') + (P.nota_entrenador ? ' — ' + P.nota_entrenador : '');
    L.ultimoContacto = hoy;
    actualizarLeadEnSheet_(L);
    var segC = seguimientoEntrenador_(L, P);   // v33
    var spC = hojaPartes_(), dpC = spC.getDataRange().getValues();
    for(var rc=1;rc<dpC.length;rc++){
      if(String(dpC[rc][0]) === id_parte){
        spC.getRange(rc+1, 16).setValue('aprobado');
        spC.getRange(rc+1, 18).setValue(fechaHora);
        if(data.nota_jon) spC.getRange(rc+1, 19).setValue(data.nota_jon);
        break;
      }
    }
    return {ok:true, correccion:true, sugerir_wa: P.sugerir_wa, texto_wa: P.texto_wa, id_lead: P.id_lead, lead: L, vuelve_a_bolsa: false, seguimiento: segC};
  }

  // Contador histórico TOTAL de intentos de llamada (sube siempre, sin importar el resultado)
  // v12: + las llamadas previas de esta asignación (reintentos y reagendados tras hablar)
  var previas = 0;
  for(var qp=0;qp<asigsAp.length;qp++){ if(asigsAp[qp].id === P.id_asignacion){ previas = _historialLista_(asigsAp[qp]).length; break; } }
  L.llamadasTotales = (parseInt(L.llamadasTotales||0,10)||0) + 1 + previas;

  if(P.propuesta_estado){ L.estado = P.propuesta_estado; }
  if(P.propuesta_visita_fecha){ L.fechaVisita = P.propuesta_visita_fecha; }
  if(P.propuesta_visita_hora){ L.horaVisita = P.propuesta_visita_hora; }
  // v14: el entrenador marcó que vienen dos personas
  if(P.duo === true || String(P.duo) === '1'){ L.duo = true; if(P.duo_nombre) L.duoNombre = P.duo_nombre; }
  // Si el resultado NO es "cogio" y no hay propuesta manual, reagenda automáticamente:
  //   - Si ahora es por la mañana (<14h) -> tarde de hoy
  //   - Si ahora es por la tarde -> mañana de mañana
  var esNoCogio = (P.resultado === 'no_cogio' || P.resultado === 'buzon' || P.resultado === 'apagado');
  // BOLSA: si no lo cogió, el lead se queda en la bolsa (vuelve a estar libre al
  // cerrarse esta asignación) y no se agenda en el CRM de Jon. Si lo cogió, sale.
  var vuelveABolsa = !!L.enBolsa && esNoCogio;
  if(L.enBolsa && !esNoCogio){ L.enBolsa = false; }
  if(vuelveABolsa){
    // nada que agendar: otro entrenador (o el mismo) lo rescatará de la bolsa
  } else if(esNoCogio && !P.propuesta_prox_fecha){
    var horaActual = parseInt(horaMadrid().substring(0,2),10);
    if(horaActual < 14){
      L.proxFecha = hoy;
      L.proxFranja = 'tarde';
    } else {
      L.proxFecha = sumarDias_(hoy, 1);
      L.proxFranja = 'manana';
    }
    L.proxHora = '';
    L.proxTipo = 'llamada';
    var lblRes = (P.resultado==='buzon'?'buzón':(P.resultado==='apagado'?'apagado':'no cogió'));
    L.proxNota = 'Reintento tras '+lblRes+' de '+nombreEntrenador_(P.id_entrenador);
    L.rezagado = false;
  } else if(P.propuesta_prox_fecha){
    L.proxFecha = P.propuesta_prox_fecha;
    L.proxHora = P.propuesta_prox_hora || '';
    L.proxTipo = P.propuesta_prox_tipo || 'llamada';
    L.proxNota = P.propuesta_prox_nota || '';
    var hh = parseInt((P.propuesta_prox_hora||'09:00').substring(0,2),10);
    L.proxFranja = hh<14?'manana':'tarde';
    L.llamadasHechas = 0; L.rezagado = false;
  } else if(P.sugerir_wa && P.texto_wa) {
    // Sugirió que Jon mande WA pero no reagendó: agendar un mensaje pendiente para HOY
    L.proxFecha = hoy;
    L.proxHora = '';
    L.proxTipo = 'mensaje';
    L.proxNota = 'Mensaje sugerido por ' + nombreEntrenador_(P.id_entrenador) + ': ' + String(P.texto_wa).substring(0, 140);
    L.proxFranja = 'manana';
    L.llamadasHechas = 0; L.rezagado = false;
  } else if(P.resultado === 'cogio') {
    // si cogió y no se reagenda ni hay WA sugerido, limpiamos próximo contacto
    L.proxFecha = ''; L.proxHora=''; L.proxTipo=''; L.proxNota='';
    L.llamadasHechas = 0;
  }

  L.nota = (L.nota?L.nota+'\n':'') + nota;
  L.ultimoContacto = hoy;
  // OPTIMIZACIÓN: actualizar solo la fila del lead, no todo el sheet
  actualizarLeadEnSheet_(L);

  // Marcar parte y asignacion
  var sp = hojaPartes_();
  var dp = sp.getDataRange().getValues();
  for(var r=1;r<dp.length;r++){
    if(String(dp[r][0]) === id_parte){
      sp.getRange(r+1, 16).setValue('aprobado');
      sp.getRange(r+1, 18).setValue(fechaHora);
      if(data.nota_jon) sp.getRange(r+1, 19).setValue(data.nota_jon);
      break;
    }
  }
  var sa = hojaAsignaciones_();
  var da = sa.getDataRange().getValues();
  for(var rr=1;rr<da.length;rr++){
    if(String(da[rr][0]) === P.id_asignacion){ sa.getRange(rr+1, 5).setValue('completado'); break; }
  }
  // v33: volver a llamar -> sigue con el mismo entrenador
  var seg = vuelveABolsa ? null : seguimientoEntrenador_(L, P);

  // Devolvemos también el lead actualizado para que el CRM lo aplique sin re-fetch
  return {ok:true, sugerir_wa: P.sugerir_wa, texto_wa: P.texto_wa, id_lead: P.id_lead, lead: L, vuelve_a_bolsa: vuelveABolsa, seguimiento: seg};
}

// v33: el parte aprobado pide volver a llamar (tipo llamada, con fecha): asignación nueva al
// MISMO entrenador para ese día (y franja/hora). Antes quita los seguimientos de este lead que
// sigan sin hacer, para que al corregir un parte no se amontonen (y si la corrección ya no
// pide llamada, el seguimiento desaparece). Devuelve {id_asignacion, id_entrenador, fecha} o null.
function seguimientoEntrenador_(L, P){
  var s = hojaAsignaciones_();
  var d = s.getDataRange().getValues();
  for(var r=1;r<d.length;r++){
    if(String(d[r][1]) === String(L.id) && String(d[r][9]) === 'seguimiento'
       && ['pendiente','en_curso'].indexOf(String(d[r][4])) >= 0){
      s.getRange(r+1, 5).setValue('reemplazada');
    }
  }
  var tipo = P.propuesta_prox_tipo || 'llamada';
  if(!P.propuesta_prox_fecha || tipo !== 'llamada') return null;
  var ents = readEntrenadores_(), activo = false;
  for(var i=0;i<ents.length;i++){ if(ents[i].id === P.id_entrenador && ents[i].activo){ activo = true; break; } }
  if(!activo) return null;
  var idAsig = crearAsignacion_(L, P.id_entrenador, P.propuesta_prox_nota || '', P.propuesta_prox_fecha, 'seguimiento');
  var hora = /^\d{2}:\d{2}/.test(String(P.propuesta_prox_hora||'')) ? String(P.propuesta_prox_hora).substring(0,5) : '';
  var franja = hora ? (parseInt(hora.substring(0,2),10) < 14 ? 'manana' : 'tarde') : '';
  var d2 = s.getDataRange().getValues();
  for(var k=d2.length-1;k>=1;k--){
    if(String(d2[k][0]) === idAsig){
      s.getRange(k+1, 11, 1, 2).setNumberFormat('@').setValues([[franja, hora]]);
      break;
    }
  }
  return {id_asignacion:idAsig, id_entrenador:P.id_entrenador, fecha:P.propuesta_prox_fecha, hora:hora};
}

function rechazarParte_(data){
  var id_parte = data.id_parte;
  var motivo = data.motivo || '';
  var sp = hojaPartes_();
  var dp = sp.getDataRange().getValues();
  for(var r=1;r<dp.length;r++){
    if(String(dp[r][0]) === id_parte){
      if(String(dp[r][15]) !== 'pendiente') return {ok:false, error:'ya gestionado'};
      sp.getRange(r+1, 16).setValue('rechazado');
      sp.getRange(r+1, 18).setValue(fechaHoraMadrid());
      sp.getRange(r+1, 19).setValue(motivo);
      if(String(dp[r][22]||'')) return {ok:true};   // v29: era una corrección: la llamada sigue cerrada
      // La asignacion vuelve a "pendiente" para que el entrenador pueda corregir
      var sa = hojaAsignaciones_();
      var da = sa.getDataRange().getValues();
      for(var rr=1;rr<da.length;rr++){
        if(String(da[rr][0]) === String(dp[r][1])){ sa.getRange(rr+1, 5).setValue('pendiente'); break; }
      }
      return {ok:true};
    }
  }
  return {ok:false, error:'parte no encontrado'};
}

function nombreEntrenador_(id){
  var ents = readEntrenadores_();
  for(var i=0;i<ents.length;i++){ if(ents[i].id === id) return ents[i].nombre; }
  return id;
}

function _fechaTxt_(v){
  // Convierte el valor de la celda a string yyyy-MM-dd HH:mm en zona Madrid,
  // aceptando Date object (autodetectado por Sheets) o ya-string.
  if(!v && v!==0) return '';
  if(v instanceof Date) return Utilities.formatDate(v, 'Europe/Madrid', 'yyyy-MM-dd HH:mm');
  return String(v);
}
function _fechaSoloDia_(v){
  if(!v && v!==0) return '';
  if(v instanceof Date) return Utilities.formatDate(v, 'Europe/Madrid', 'yyyy-MM-dd');
  var s = String(v);
  return s.substring(0,10);
}
function readPartes_(){
  var s = hojaPartes_();
  var data = s.getDataRange().getValues();
  var out = [];
  for(var i=1;i<data.length;i++){
    var r = data[i];
    if(!r[0]) continue;
    out.push({
      id:String(r[0]), id_asignacion:String(r[1]), id_lead:String(r[2]), id_entrenador:String(r[3]),
      resultado:String(r[4]||''), nota_entrenador:String(r[5]||''), propuesta_estado:String(r[6]||''),
      propuesta_prox_fecha:_fechaSoloDia_(r[7]), propuesta_prox_hora:_horaTxt_(r[8]),
      propuesta_prox_tipo:String(r[9]||''), propuesta_prox_nota:String(r[10]||''),
      propuesta_visita_fecha:_fechaSoloDia_(r[11]), propuesta_visita_hora:_horaTxt_(r[12]),
      sugerir_wa:String(r[13])==='true', texto_wa:String(r[14]||''),
      estado:String(r[15]||''), creadoEn:_fechaTxt_(r[16]), revisadoEn:_fechaTxt_(r[17]), nota_jon:String(r[18]||''),
      duo:String(r[19]||'')==='1', duo_nombre:String(r[20]||''),
      editadoEn:_fechaTxt_(r[21]), corrige_a:String(r[22]||'')   // v29
    });
  }
  return out;
}

function hojaPartes_(){
  var s = libro_().getSheetByName('Partes');
  if(!s){
    s = libro_().insertSheet('Partes');
    s.getRange(1,1,1,21).setValues([[
      'id','id_asignacion','id_lead','id_entrenador',
      'resultado','nota_entrenador','propuesta_estado',
      'propuesta_prox_fecha','propuesta_prox_hora','propuesta_prox_tipo','propuesta_prox_nota',
      'propuesta_visita_fecha','propuesta_visita_hora',
      'sugerir_wa','texto_wa',
      'estado','creadoEn','revisadoEn','nota_jon',
      'duo','duo_nombre'
    ]]);
  }
  if(s.getRange(1,20).getValue() !== 'duo'){ s.getRange(1,20,1,2).setValues([['duo','duo_nombre']]); } // v14
  if(s.getRange(1,22).getValue() !== 'editadoEn'){ s.getRange(1,22,1,2).setValues([['editadoEn','corrige_a']]); } // v29
  return s;
}

// ============================================================
//   GET LEAD BASICO (para autocompletar formulario de reserva)
// ============================================================
function getLeadBasico_(id){
  var leads = readLeads();
  for(var i=0;i<leads.length;i++){
    if(String(leads[i].id) === String(id)){
      var l = leads[i];
      return {ok:true, lead:{nombre:l.nombre||'', tel:l.tel||'', mail:l.mail||''}};
    }
  }
  return {ok:false, error:'lead no encontrado'};
}

// ============================================================
//   UTILIDADES DE FECHA / HORA (zona Madrid)
// ============================================================
function pad2(n){ return ('0'+n).slice(-2); }
function hoyMadrid(){ return Utilities.formatDate(new Date(),'Europe/Madrid','yyyy-MM-dd'); }
function horaMadrid(){ return Utilities.formatDate(new Date(),'Europe/Madrid','HH:mm'); }
function fechaHoraMadrid(){ return Utilities.formatDate(new Date(),'Europe/Madrid','yyyy-MM-dd HH:mm'); }
function sumarDias_(fechaISO, n){
  var d = new Date(fechaISO + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return Utilities.formatDate(d,'Europe/Madrid','yyyy-MM-dd');
}
function soloDigitos_(t){ return String(t || '').replace(/[^0-9]/g, ''); }

// ============================================================
//   RESERVAS - Slots disponibles por dia
// ============================================================
function slotsDeDia_(tipo, fechaISO){
  var d = new Date(fechaISO + 'T12:00:00');
  var dia = d.getDay();
  var slots = [];
  if(tipo === 'prueba'){
    if(dia >= 1 && dia <= 5){
      for(var h=8; h<=20; h++) slots.push(pad2(h)+':00');
    } else if(dia === 6){
      slots.push('10:00','11:00');
    }
  } else if(tipo === 'llamada'){
    for(var hh=9; hh<=21; hh++){
      slots.push(pad2(hh)+':00');
      slots.push(pad2(hh)+':30');
    }
  }
  return slots;
}

function todosLosHuecos(tipo){
  var hoy = hoyMadrid();
  var horaAhora = horaMadrid();
  var reservas = readReservas_();
  var conteo = {};
  reservas.forEach(function(r){
    if(r.estado !== 'cancelado' && r.tipo === tipo){
      var k = r.fecha + ' ' + r.hora;
      conteo[k] = (conteo[k] || 0) + 1;
    }
  });
  var capacidad = CAPACIDAD[tipo] || 0;
  var huecos = [];
  for(var i=0; i<=VENTANA_DIAS; i++){
    var fecha = sumarDias_(hoy, i);
    var slots = slotsDeDia_(tipo, fecha);
    for(var s=0; s<slots.length; s++){
      var hora = slots[s];
      if(fecha === hoy && hora <= horaAhora) continue;
      var key = fecha + ' ' + hora;
      var ocupadas = conteo[key] || 0;
      var libres = capacidad - ocupadas;
      if(libres > 0){
        huecos.push({fecha:fecha, hora:hora, plazas_libres:libres, plazas_total:capacidad});
      }
    }
  }
  return huecos;
}

// ============================================================
//   RESERVAR
// ============================================================
function reservar(data){
  if(!data || !data.tipo || !data.fecha || !data.hora) return {ok:false, error:'datos incompletos'};
  if(data.tipo !== 'prueba' && data.tipo !== 'llamada') return {ok:false, error:'tipo invalido'};
  var slotsValidos = slotsDeDia_(data.tipo, data.fecha);
  if(slotsValidos.indexOf(data.hora) === -1) return {ok:false, error:'hora no valida para ese dia'};
  if(data.fecha < hoyMadrid() || (data.fecha === hoyMadrid() && data.hora <= horaMadrid())){
    return {ok:false, error:'no se puede reservar en el pasado'};
  }
  if(!data.tel || soloDigitos_(data.tel).length < 9) return {ok:false, error:'telefono no valido'};

  var reservas = readReservas_();
  var ocupadas = 0;
  reservas.forEach(function(r){
    if(r.estado !== 'cancelado' && r.tipo === data.tipo && r.fecha === data.fecha && r.hora === data.hora) ocupadas++;
  });
  if(ocupadas >= CAPACIDAD[data.tipo]) return {ok:false, error:'sin plazas'};

  var idReserva = 'r' + Date.now() + Math.floor(Math.random()*1000);
  var creadoEn = fechaHoraMadrid();
  var s = hojaReservas_();
  s.appendRow([
    idReserva, data.tipo, data.fecha, data.hora,
    data.nombre || '', data.tel || '', data.mail || '',
    data.id_lead || '', creadoEn, 'activo'
  ]);
  actualizarLeadDesdeReserva_(data, idReserva, creadoEn);
  if(String(data.origen || '') === ORIGEN_LANDING){
    try{ apuntarLanding_('', 'reserva', data.fecha + ' ' + data.hora, soloDigitos_(data.tel).slice(-9)); }catch(err){}
    avisarLanding_((data.tipo === 'prueba' ? '📅 Ha reservado CLASE DE PRUEBA' : '📞 Ha reservado LLAMADA') +
                   ' el ' + data.fecha + ' a las ' + data.hora, data);
  }
  return {ok:true, id_reserva:idReserva, fecha:data.fecha, hora:data.hora, tipo:data.tipo};
}

function actualizarLeadDesdeReserva_(data, idReserva, creadoEn){
  var leads = readLeads();
  var idx = -1;
  if(data.id_lead){
    for(var i=0;i<leads.length;i++){ if(String(leads[i].id) === String(data.id_lead)){idx=i; break;} }
  }
  if(idx === -1 && data.tel){
    var t9 = soloDigitos_(data.tel).slice(-9);
    if(t9){
      for(var j=0;j<leads.length;j++){
        if(soloDigitos_(leads[j].tel).slice(-9) === t9){idx=j; break;}
      }
    }
  }
  var hoy = hoyMadrid();
  var hh = parseInt(data.hora.substring(0,2), 10);
  var franja = (hh < 14) ? 'manana' : 'tarde';
  var nota;
  var origen = String(data.origen || '').slice(0, 40);
  var esAnuncio = origen === ORIGEN_LANDING;   // v30: la landing del anuncio no es la semana gratis
  if(data.tipo === 'prueba'){
    nota = '📅 ' + creadoEn + ' · RESERVÓ CLASE DE PRUEBA para ' + data.fecha + ' a las ' + data.hora
      + (esAnuncio ? ' (landing del anuncio)' : origen ? ' (semana gratis · ' + origen + ')' : '');
  } else {
    nota = '📞 ' + creadoEn + ' · RESERVÓ LLAMADA para ' + data.fecha + ' a las ' + data.hora;
  }
  if(idx === -1){
    var nuevoLead = {
      id: 'res_' + idReserva, nombre: data.nombre || '', tel: data.tel || '', mail: data.mail || '',
      procedencia: esAnuncio ? 'Ads' : origen ? 'QR' : 'Web', interes: 'Sin definir',
      estado: data.tipo === 'prueba' ? 'E5' : 'E4',
      nota: nota, fechaGestion: hoy,
      fechaVisita: data.tipo === 'prueba' ? data.fecha : '',
      horaVisita: data.tipo === 'prueba' ? data.hora : '',
      ultimoContacto: '', creadoEn: new Date().toISOString(),
      llamar: false, llamarResultado: '',
      proxFecha: data.tipo === 'llamada' ? data.fecha : '',
      proxHora: data.tipo === 'llamada' ? data.hora : '',
      proxTipo: data.tipo === 'llamada' ? 'llamada' : '',
      proxFranja: data.tipo === 'llamada' ? franja : '',
      proxNota: data.tipo === 'llamada' ? 'Reservó llamada vía calendario web' : '',
      llamadasHechas: 0, rezagado: false
    };
    leads.push(nuevoLead);
  } else {
    var l = leads[idx];
    if(data.tipo === 'prueba'){
      l.estado = 'E5'; l.fechaVisita = data.fecha; l.horaVisita = data.hora;
    } else {
      l.estado = 'E4'; l.proxFecha = data.fecha; l.proxHora = data.hora;
      l.proxTipo = 'llamada'; l.proxFranja = franja;
      l.proxNota = 'Reservó llamada vía calendario web';
      l.llamadasHechas = 0; l.rezagado = false;
    }
    l.nota = (l.nota?l.nota+'\n':'') + nota;
    l.ultimoContacto = hoy;
    if(data.nombre && !l.nombre) l.nombre = data.nombre;
    if(data.mail && !l.mail) l.mail = data.mail;
    leads[idx] = l;
  }
  // OPTIMIZACIÓN: solo escribir el lead modificado o nuevo.
  var leadAEscribir = (idx === -1) ? leads[leads.length-1] : leads[idx];
  actualizarLeadEnSheet_(leadAEscribir);
}

// ============================================================
//   PROMO NAVIDAD (v27): se apuntan desde la landing eligiendo el día en que empiezan
// ============================================================
var PROMO_HOJA = 'Promo Navidad';
var PROMO_CAB  = ['fecha','estado','grupo','nombre','telefono','email','empieza','hora','bienvenida','nota'];
var PROMO_ENVIOS = 'Promo envíos';      // la lista del envío (la rellena el script de correos): codigo, clic...
var PROMO_AVISO  = 'codek@codektr.com'; // aquí llega un correo cuando alguien pulsa el botón o se apunta

function hojaPromo_(){
  var b = libro_(), s = b.getSheetByName(PROMO_HOJA);
  if(!s){
    s = b.insertSheet(PROMO_HOJA);
    s.setFrozenRows(1);
  }
  if(s.getLastRow() <= 1) s.getRange(1, 1, 1, PROMO_CAB.length).setValues([PROMO_CAB]).setFontWeight('bold');
  return s;
}

// Fila (1-based) de "Promo Navidad" con ese teléfono (últimos 9 dígitos) o ese correo; -1 si no hay.
function filaPromoContacto_(v, t9, mails){
  for(var i = 1; i < v.length; i++){
    if(t9 && soloDigitos_(v[i][4]).slice(-9) === t9) return i + 1;
    var m = String(v[i][5]).trim().toLowerCase();
    if(m && mails.indexOf(m) >= 0) return i + 1;
  }
  return -1;
}

// La fila de "Promo envíos" con ese código personal (el ?r= del botón del correo); null si no existe.
function envioPromo_(cod){
  cod = String(cod == null ? '' : cod).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  if(cod.length < 6) return null;
  var s = libro_().getSheetByName(PROMO_ENVIOS);
  if(!s) return null;
  var v = s.getDataRange().getValues(), cab = v[0].map(function(x){ return String(x).trim(); }), c = {};
  ['nombre','email','grupo','detalle','telefono','codigo','clic'].forEach(function(k){ c[k] = cab.indexOf(k); });
  if(c.codigo < 0) return null;
  for(var i = 1; i < v.length; i++){
    if(String(v[i][c.codigo]).trim().toUpperCase() !== cod) continue;
    var val = function(k){ return c[k] >= 0 ? String(v[i][c[k]]).trim() : ''; };
    return {s: s, fila: i + 1, col: c, nombre: val('nombre'), email: val('email').toLowerCase(), grupo: val('grupo'),
            detalle: val('detalle'), tel: val('telefono'), clic: val('clic')};
  }
  return null;
}

function leadPorContacto_(leads, t9, mails){
  for(var j = 0; j < leads.length; j++){
    var m = String(leads[j].mail || '').trim().toLowerCase();
    if((t9 && soloDigitos_(leads[j].tel).slice(-9) === t9) || (m && mails.indexOf(m) >= 0)) return j;
  }
  return -1;
}

// Correo a Jon. Si falla (p. ej. falta dar permiso) no rompe nada: la persona sigue apuntada.
function avisarPromo_(asunto, lineas){
  try{
    var url = 'https://docs.google.com/spreadsheets/d/' + libro_().getId() + '/edit#gid=' + hojaPromo_().getSheetId();
    MailApp.sendEmail({to: PROMO_AVISO, subject: asunto, name: 'CODEK CRM',
                       body: lineas.filter(function(x){ return x !== null; }).join('\n') + '\n\nLista: ' + url});
  }catch(err){ console.log('Aviso de la promo no enviado: ' + err); }
}
function lineasContactoPromo_(nombre, tel, mail, grupo, detalle){
  var t9 = soloDigitos_(tel).slice(-9);
  return ['Nombre: ' + (nombre || '-'),
          'Teléfono: ' + (tel || 'no lo tenemos') + (t9.length === 9 ? '  ·  WhatsApp: https://wa.me/34' + t9 : ''),
          'Email: ' + (mail || '-'),
          'Grupo: ' + (grupo === 'exsocios' ? 'ex-socio' : grupo === 'leads' ? 'lead (nunca se apuntó)' : (grupo || 'web')),
          detalle ? 'Antes tenía: ' + detalle : null];
}
// Para dar permiso de mandar correos: ejecútala una vez en el editor (manda un aviso de prueba).
function probarAvisoPromo(){
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/script.send_mail']);   // pide el permiso si falta
  avisarPromo_('🎄 Prueba del aviso de la promo', ['Si te llega esto, los avisos de la promo de Navidad funcionan.']);
}

// El botón del correo abre la landing con ?r=CODIGO y la landing llama aquí nada más cargar.
function clicPromo_(p){
  var e = envioPromo_(p.r);
  if(!e) return {ok:false, error:'codigo'};
  if(e.clic) return {ok:true, nombre: e.nombre, email: e.email, repetido: true};   // solo se avisa la primera vez
  var ahora = fechaHoraMadrid();
  if(e.col.clic >= 0) e.s.getRange(e.fila, e.col.clic + 1).setNumberFormat('@').setValue(ahora);

  var leads = readLeads(), idx = leadPorContacto_(leads, soloDigitos_(e.tel).slice(-9), [e.email]);
  var tel = e.tel || (idx >= 0 ? String(leads[idx].tel || '') : '');
  var s = hojaPromo_(), v = s.getDataRange().getValues();
  if(filaPromoContacto_(v, soloDigitos_(tel).slice(-9), [e.email]) < 0){
    s.getRange(s.getLastRow() + 1, 1, 1, PROMO_CAB.length).setNumberFormat('@')
     .setValues([[ahora, 'ha pulsado el botón', e.grupo, e.nombre, tel, e.email, '', '', '', '']]);
  }
  if(idx >= 0){
    var l = leads[idx];
    l.nota = (l.nota ? l.nota + '\n' : '') + '🎄 ' + ahora + ' · PROMO NAVIDAD 3x1: ha pulsado el botón del correo (aún no ha elegido día)';
    actualizarLeadEnSheet_(l);
  }
  avisarPromo_('🎄 ' + (e.nombre || e.email) + ' ha pulsado el botón de la promo',
    ['Acaba de abrir la promo de Navidad desde el correo. Aún no ha elegido día: es buen momento para escribirle o llamarle.', '']
      .concat(lineasContactoPromo_(e.nombre, tel, e.email, e.grupo, e.detalle)));
  return {ok:true, nombre: e.nombre, email: e.email};
}

function apuntarPromo_(d){
  var limpio = function(v, n){ return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); };
  var nombre = limpio(d.nombre, 60), tel = limpio(d.tel, 20), mail = limpio(d.mail, 80).toLowerCase();
  var grupo = limpio(d.grupo, 20).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  var fecha = limpio(d.fecha, 10), hora = limpio(d.hora, 5);
  if(nombre.length < 2) return {ok:false, error:'nombre'};
  if(soloDigitos_(tel).length < 9) return {ok:false, error:'telefono no valido'};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha <= hoyMadrid() || fecha > sumarDias_(hoyMadrid(), 60)) return {ok:false, error:'fecha'};
  if(slotsDeDia_('prueba', fecha).indexOf(hora) === -1) return {ok:false, error:'hora no valida para ese dia'};

  // Si viene del botón del correo (?r=), también se le reconoce por el correo al que se lo mandamos.
  var env = d.r ? envioPromo_(d.r) : null;
  var mails = [mail, env ? env.email : ''].filter(function(x){ return x; });
  if(env && !grupo) grupo = env.grupo;

  // Una fila por persona (teléfono o correo): si ya había pulsado o vuelve a apuntarse, se actualiza.
  var s = hojaPromo_(), t9 = soloDigitos_(tel).slice(-9);
  var fila = [fechaHoraMadrid(), 'apuntado', grupo, nombre, tel, mail, fecha, hora, '', ''];
  var v = s.getDataRange().getValues(), donde = filaPromoContacto_(v, t9, mails);
  var repetido = donde > 0 && String(v[donde-1][1]) === 'apuntado';
  if(donde > 0){
    fila[8] = v[donde-1][8]; fila[9] = v[donde-1][9];   // lo que haya escrito Jon se queda
    s.getRange(donde, 1, 1, fila.length).setNumberFormat('@').setValues([fila]);
  } else {
    s.getRange(s.getLastRow() + 1, 1, 1, fila.length).setNumberFormat('@').setValues([fila]);
  }

  // El lead: si ya existe (mismo teléfono o correo) pasa a E7; si no, se crea.
  var leads = readLeads(), idx = leadPorContacto_(leads, t9, mails);
  var nota = '🎄 ' + fechaHoraMadrid() + ' · PROMO NAVIDAD 3x1 (' + (grupo || 'web') + '): quiere empezar el ' + fecha + ' a las ' + hora;
  var l;
  if(idx === -1){
    l = { id: 'promo_' + Date.now() + Math.floor(Math.random()*1000), nombre: nombre, tel: tel, mail: mail,
          procedencia: grupo === 'exsocios' ? 'Otro' : 'Web', interes: 'Sin definir', estado: 'E7',
          nota: nota, fechaGestion: hoyMadrid(), fechaVisita: fecha, horaVisita: hora,
          ultimoContacto: '', creadoEn: new Date().toISOString(), llamar: false, llamarResultado: '',
          proxFecha: '', proxHora: '', proxTipo: '', proxFranja: '', proxNota: '', llamadasHechas: 0, rezagado: false };
  } else {
    l = leads[idx];
    l.estado = 'E7'; l.fechaVisita = fecha; l.horaVisita = hora;
    l.nota = (l.nota ? l.nota + '\n' : '') + nota;
    l.ultimoContacto = hoyMadrid();
    if(!l.nombre) l.nombre = nombre;
    if(mail && !l.mail) l.mail = mail;
  }
  actualizarLeadEnSheet_(l);

  var dm = fecha.split('-');
  avisarPromo_('✅ ' + nombre + (repetido ? ' ha cambiado su día en la promo: ' : ' se ha apuntado a la promo: ') + dm[2] + '/' + dm[1] + ' a las ' + hora,
    ['Empieza el ' + dm[2] + '/' + dm[1] + '/' + dm[0] + ' a las ' + hora + '. Escríbele para darle la bienvenida.', '']
      .concat(lineasContactoPromo_(nombre, tel, mail, grupo, env ? env.detalle : '')));
  return {ok:true, fecha:fecha, hora:hora, repetido: repetido};
}

function readReservas_(){
  var s = hojaReservas_();
  var data = s.getDataRange().getValues();
  var out = [];
  for(var i=1;i<data.length;i++){
    var row = data[i];
    if(!row[0]) continue;
    out.push({
      id: row[0], tipo: row[1], fecha: row[2], hora: row[3],
      nombre: row[4], tel: row[5], mail: row[6], id_lead: row[7],
      creadoEn: row[8], estado: row[9]
    });
  }
  return out;
}

function hojaReservas_(){
  var s = libro_().getSheetByName('Reservas');
  if(!s){
    s = libro_().insertSheet('Reservas');
    s.getRange(1,1,1,10).setNumberFormat('@').setValues([['id','tipo','fecha','hora','nombre','tel','mail','id_lead','creadoEn','estado']]);
  }
  return s;
}

// ============================================================
//   RESPUESTA del formulario rapido (v3 - mantenido)
// ============================================================
function actualizarRespuesta(data){
  if(!data || !data.id || !data.opcion) return {ok:false, error:'datos incompletos'};
  var leads = readLeads();
  var idx = -1;
  for(var i=0;i<leads.length;i++){
    if(String(leads[i].id) === String(data.id)){ idx = i; break; }
  }
  if(idx === -1) return {ok:false, error:'lead no encontrado'};
  var l = leads[idx];
  var fechaHora = fechaHoraMadrid();
  var hoy = fechaHora.substring(0, 10);
  var hora = parseInt(fechaHora.substring(11, 13), 10);
  var franja = (hora < 14) ? 'manana' : 'tarde';
  var nota;
  switch(data.opcion){
    case 'llamar':
      l.estado='E2'; l.proxFecha=hoy; l.proxTipo='llamada'; l.proxFranja=franja;
      l.proxNota='Ha pedido que le llamemos (formulario WA)';
      nota = '✅ ' + fechaHora + ' · Respondió: QUIERE QUE LE LLAMEMOS'; break;
    case 'reservar':
      l.estado='E4'; l.proxFecha=hoy; l.proxTipo='llamada'; l.proxFranja=franja;
      l.proxNota='Quiere reservar clase de prueba — llamar para cerrar día/hora';
      nota = '✅ ' + fechaHora + ' · Respondió: QUIERE RESERVAR CLASE DE PRUEBA'; break;
    case 'info':
      l.estado='E2'; l.proxFecha=hoy; l.proxTipo='mensaje';
      l.proxNota='Pide más información detallada por WhatsApp';
      nota = '✅ ' + fechaHora + ' · Respondió: PIDE MÁS INFO POR WHATSAPP'; break;
    default: return {ok:false, error:'opcion no valida'};
  }
  l.respuestaEncuesta = data.opcion;
  l.respuestaFecha = fechaHora;
  l.nota = (l.nota?l.nota+'\n':'') + nota;
  l.ultimoContacto = hoy;
  l.llamadasHechas = 0; l.rezagado = false;
  l.llamar = false; l.llamarResultado = '';
  leads[idx] = l;
  actualizarLeadEnSheet_(l); // OPTIMIZACIÓN: solo una fila
  return {ok:true, opcion:data.opcion};
}

// ============================================================
//   ANADIR LEAD (Make / FB Lead Ads)
// ============================================================
function anadirLead(lead){
  var leads = readLeads();
  var telNuevo = soloDigitos_(lead.tel).slice(-9);
  if(telNuevo){
    for(var i=0;i<leads.length;i++){
      if(soloDigitos_(leads[i].tel).slice(-9) === telNuevo){
        // v30: si lo creó antes la landing del anuncio (la persona fue más rápida que Make),
        // se completa con lo que trae Meta en vez de descartarlo.
        var ex = leads[i];
        if(String(ex.id).indexOf('land_') === 0 && (!ex.nombre || !ex.mail)){
          if(!ex.nombre && lead.nombre) ex.nombre = lead.nombre;
          if(!ex.mail && lead.mail) ex.mail = lead.mail;
          actualizarLeadEnSheet_(ex);
          return {ok:true, duplicado:true, completado:true};
        }
        // v32: si la persona vuelve a rellenar un formulario de Meta tiempo después, no se ignora.
        if(lead.creadoMeta) return leadRepetidoMeta_(ex, lead);
        return {ok:true, duplicado:true};
      }
    }
  }
  var hoy = hoyMadrid();
  leads.push({
    id: lead.id || ('meta_' + Date.now()),
    nombre: lead.nombre || '', tel: lead.tel || '', mail: lead.mail || '',
    procedencia: lead.procedencia || 'Ads', interes: lead.interes || 'Sin definir',
    estado: lead.estado || 'E0', nota: lead.nota || '',
    fechaGestion: hoy, fechaVisita: '', ultimoContacto: '',
    creadoEn: new Date().toISOString(), llamar: false, llamarResultado: ''
  });
  actualizarLeadEnSheet_(leads[leads.length-1]); // OPTIMIZACIÓN: solo añadir una fila
  return {ok:true, anadido:true};
}

// v32: alguien que ya estaba en el CRM vuelve a rellenar un formulario de Meta.
// - Si es el mismo envío que ya se metió (misma id de Meta, o la ficha se creó a menos de
//   7 días de ese envío, p. ej. importado a mano), no se hace nada.
// - Si no, SIEMPRE sube arriba en el CRM (fechaGestion = día en que rellenó el formulario)
//   y se apunta en la nota, sea cual sea su estado.
// - Además, si su ficha estaba parada (Antiguo, No contesta, Ha visitado, Basura) vuelve a
//   E0 Nuevo lead. Si está en una gestión en curso o es cliente, no se le cambia el estado.
var META_ESTADOS_REABRIR = {ANT: 'Antiguo', E3: 'E3 No contesta', E6: 'E6 Ha visitado', E9: 'E9 Basura'};
var META_DIAS_MISMO_ENVIO = 7;

function leadRepetidoMeta_(ex, lead){
  if(String(ex.id) === String(lead.id)) return {ok:true, duplicado:true};
  // Cada envío de Meta se cuenta una sola vez (se guarda su id en la ficha).
  var vistos = Array.isArray(ex.metaIds) ? ex.metaIds : [];
  if(vistos.indexOf(String(lead.id)) >= 0) return {ok:true, duplicado:true};
  var tMeta = new Date(lead.creadoMeta).getTime();
  var tEx = new Date(ex.creadoEn || 0).getTime();
  if(tMeta && tEx && Math.abs(tMeta - tEx) < META_DIAS_MISMO_ENVIO * 86400000) return {ok:true, duplicado:true};

  var form = lead.formulario || 'Meta';
  var antes = ex.estado || '';
  var reabrir = META_ESTADOS_REABRIR.hasOwnProperty(antes);
  // Siempre sube arriba en el CRM, sea cual sea su estado: fechaGestion = día en que rellenó el formulario.
  var cuando = tMeta ? new Date(tMeta) : new Date();
  var diaForm = Utilities.formatDate(cuando, 'Europe/Madrid', 'yyyy-MM-dd');
  ex.fechaGestion = diaForm;
  var linea = '🔁 Ha vuelto a rellenar el formulario de Meta «' + form + '» · ' +
              Utilities.formatDate(cuando, 'Europe/Madrid', 'yyyy-MM-dd HH:mm');
  if(reabrir){
    linea += ' · estaba en ' + META_ESTADOS_REABRIR[antes] + ' → vuelve a E0';
    ex.estado = 'E0';
    ex.proxFecha = ''; ex.proxTipo = ''; ex.proxFranja = ''; ex.proxHora = ''; ex.proxNota = '';
    ex.rezagado = false; ex.llamadasHechas = 0; ex.mensajeEnviadoEn = '';
    ex.llamar = false; ex.llamarResultado = '';
  }
  ex.nota = (ex.nota ? ex.nota + '\n' : '') + linea;
  ex.repiteFormulario = diaForm;
  ex.metaIds = vistos.concat([String(lead.id)]).slice(-20);
  if(!ex.nombre && lead.nombre) ex.nombre = lead.nombre;
  if(!ex.mail && lead.mail) ex.mail = lead.mail;
  if((!ex.interes || ex.interes === 'Sin definir') && lead.interes && lead.interes !== 'Sin definir') ex.interes = lead.interes;
  actualizarLeadEnSheet_(ex);
  return {ok:true, duplicado:true, repetido:true, reabierto:reabrir};
}

// ============================================================
//   LEADS DE META SIN MAKE (v31)
// ============================================================
// Cada 5 minutos importarLeadsMeta() pide a Meta los leads nuevos de TODOS los formularios
// activos de la página y los mete con anadirLead (mismo camino que usaba Make: no duplica
// teléfonos y completa las fichas que creó antes la landing). Si Meta corta la conexión,
// llega un correo a PROMO_AVISO (como mucho uno al día).
// Puesta en marcha (una vez): en Apps Script → Configuración del proyecto → Propiedades del
// script, añade META_USER_TOKEN con el token de usuario de larga duración y ejecuta
// configurarLeadsMeta(). Esa función lo cambia por el token de la página (no caduca),
// borra el de usuario, crea el disparador de cada 5 minutos y hace una primera importación.
var META_GRAPH = 'https://graph.facebook.com/v27.0/';
var META_PAGE_ID = '946882885171812';   // CODEK Training (Alcobendas)
var META_CADA_MIN = 5;
var META_DIAS_INICIO = 2;               // la primera vez trae los de los últimos 2 días

function metaGet_(ruta, params, token){
  var q = Object.keys(params || {}).map(function(k){
    return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
  });
  q.push('access_token=' + encodeURIComponent(token));
  var url = /^https:/.test(ruta) ? ruta : META_GRAPH + ruta + '?' + q.join('&');
  var r = UrlFetchApp.fetch(url, {muteHttpExceptions: true});
  var j = {};
  try{ j = JSON.parse(r.getContentText()); }catch(e){}
  if(r.getResponseCode() !== 200 || j.error){
    var er = j.error || {};
    throw new Error('Meta ' + r.getResponseCode() + (er.code ? ' (código ' + er.code + ')' : '') + ': ' + (er.message || r.getContentText().slice(0, 200)));
  }
  return j;
}

// Todas las páginas de resultados de una consulta (Meta da 100 como mucho por página).
function metaTodo_(ruta, params, token){
  var out = [], j = metaGet_(ruta, params, token), vueltas = 0;
  while(true){
    out = out.concat(j.data || []);
    if(!j.paging || !j.paging.next || ++vueltas > 20) break;
    j = metaGet_(j.paging.next, null, token);
  }
  return out;
}

// Mismo criterio que la importación de archivos del CRM (interesDesdeFormulario en index.html).
function interesDesdeFormulario_(f){
  var t = String(f || '').toUpperCase();
  if(/(^|[^A-Z])PT([^A-Z]|$)|PERSONAL/.test(t)) return 'Entrenamiento personal';
  if(/GYM|CLASES|DIRIGID/.test(t)) return 'Clases dirigidas';
  return '';
}

function leadDesdeMeta_(m, formNombre){
  var c = {};
  (m.field_data || []).forEach(function(f){
    var k = String(f.name || '').toLowerCase();
    var v = String((f.values || [])[0] || '').trim();
    if(!v) return;
    if(!c.nombre && /full_name|nombre_completo|^nombre$|^name$/.test(k)) c.nombre = v;
    else if(!c.first && /first_name/.test(k)) c.first = v;
    else if(!c.last && /last_name|apellido/.test(k)) c.last = v;
    else if(!c.tel && /phone|tel|movil|móvil/.test(k)) c.tel = v;
    else if(!c.mail && /email|correo/.test(k)) c.mail = v;
  });
  var nombre = c.nombre || [c.first, c.last].filter(Boolean).join(' ');
  return {
    id: 'meta_' + m.id,
    nombre: nombre, tel: c.tel || '', mail: c.mail || '',
    procedencia: 'Ads', interes: interesDesdeFormulario_(formNombre) || 'Sin definir',
    estado: 'E0', nota: '📥 Formulario de Meta: ' + formNombre,
    creadoMeta: m.created_time || '', formulario: formNombre
  };
}

function importarLeadsMeta(){
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('META_PAGE_TOKEN');
  if(!token){ console.log('Falta META_PAGE_TOKEN: ejecuta configurarLeadsMeta().'); return; }
  var lock = LockService.getScriptLock();
  try{ lock.waitLock(20000); }catch(e){ console.log('Ocupado, lo intento en la próxima vuelta.'); return; }
  var res = {formularios: 0, vistos: 0, anadidos: 0, duplicados: 0, completados: 0, repetidos: 0, reabiertos: 0};
  try{
    var desde = Number(props.getProperty('META_DESDE')) ||
                Math.floor(Date.now() / 1000) - META_DIAS_INICIO * 86400;
    var hasta = desde;
    var forms = metaTodo_(META_PAGE_ID + '/leadgen_forms', {fields: 'id,name,status', limit: 100}, token)
                  .filter(function(f){ return f.status === 'ACTIVE'; });
    res.formularios = forms.length;
    var nuevos = [];
    forms.forEach(function(f){
      var filtro = JSON.stringify([{field: 'time_created', operator: 'GREATER_THAN', value: desde}]);
      metaTodo_(f.id + '/leads', {fields: 'id,created_time,field_data', filtering: filtro, limit: 100}, token)
        .forEach(function(m){
          // Meta a veces devuelve otra vez el último lead (el filtro incluye el límite): fuera.
          if(Math.floor(new Date(m.created_time).getTime() / 1000) <= desde) return;
          nuevos.push({m: m, form: f.name});
        });
    });
    // Del más antiguo al más nuevo, para que el CRM los guarde en orden de llegada.
    nuevos.sort(function(a, b){ return new Date(a.m.created_time) - new Date(b.m.created_time); });
    nuevos.forEach(function(x){
      var r = anadirLead(leadDesdeMeta_(x.m, x.form));
      res.vistos++;
      if(r.anadido) res.anadidos++;
      else if(r.completado) res.completados++;
      else if(r.repetido){ res.repetidos++; if(r.reabierto) res.reabiertos++; }
      else if(r.duplicado) res.duplicados++;
      var t = Math.floor(new Date(x.m.created_time).getTime() / 1000);
      if(t > hasta) hasta = t;
    });
    props.setProperty('META_DESDE', String(hasta));
    props.setProperty('META_ULTIMA_OK', new Date().toISOString());
    props.deleteProperty('META_AVISO_FECHA');
  }catch(err){
    res.error = String(err && err.message || err);
    avisarFalloMeta_(res.error);
  }finally{
    lock.releaseLock();
  }
  console.log(JSON.stringify(res));
  return res;
}

// Un correo al día como mucho mientras siga fallando. Los cortes cortos de Meta (503, 500...)
// se arreglan solos y los leads se recogen en la siguiente vuelta buena: solo se avisa si lleva
// más de META_MIN_AVISO minutos sin importar (o al momento si Meta ha anulado el token).
var META_MIN_AVISO = 60;
function avisarFalloMeta_(msg){
  var props = PropertiesService.getScriptProperties();
  var caducado = /código 190|OAuth|session|token/i.test(msg);
  var ultOk = new Date(props.getProperty('META_ULTIMA_OK') || 0).getTime();
  if(!caducado && ultOk && Date.now() - ultOk < META_MIN_AVISO * 60000) return;
  var hoy = hoyMadrid();
  if(props.getProperty('META_AVISO_FECHA') === hoy) return;
  props.setProperty('META_AVISO_FECHA', hoy);
  try{
    MailApp.sendEmail({to: PROMO_AVISO, name: 'CODEK CRM',
      subject: '⚠ Los leads de Meta no están entrando en el CRM',
      body: 'La importación automática de leads de Meta ha fallado.\n\n' + msg + '\n\n' +
            (caducado
              ? 'Meta ha anulado la conexión (pasa, por ejemplo, al cambiar la contraseña de Facebook). ' +
                'Hay que sacar un token nuevo, ponerlo en la propiedad META_USER_TOKEN del Apps Script ' +
                'y ejecutar configurarLeadsMeta().\n'
              : 'Lleva más de ' + META_MIN_AVISO + ' minutos fallando. Se reintenta cada ' + META_CADA_MIN +
                ' minutos y, cuando vuelva, recoge solo los leads atrasados; si mañana sigue fallando, vuelve a llegar este aviso.\n') +
            '\nMientras tanto, importa los leads a mano desde el Centro de clientes potenciales.\n' +
            'Última importación correcta: ' + (props.getProperty('META_ULTIMA_OK') || 'ninguna')});
  }catch(e){ console.log('Aviso de Meta no enviado: ' + e); }
}

// Ejecutar UNA VEZ en el editor (y otra cada vez que haya que renovar el token).
function configurarLeadsMeta(){
  var props = PropertiesService.getScriptProperties();
  var userToken = String(props.getProperty('META_USER_TOKEN') || '').trim();
  if(!userToken) throw new Error('Añade primero la propiedad META_USER_TOKEN (Configuración del proyecto → Propiedades del script).');
  var pagina = metaGet_(META_PAGE_ID, {fields: 'name,access_token'}, userToken);
  if(!pagina.access_token) throw new Error('Meta no ha dado el token de la página. ¿El token de usuario tiene los permisos pages_show_list, pages_read_engagement, pages_manage_ads, pages_manage_metadata y leads_retrieval?');
  // Si el de usuario era de larga duración, el de la página no caduca (expires_at = 0).
  var caduca = 'desconocido';
  try{
    var d = metaGet_('debug_token', {input_token: pagina.access_token}, pagina.access_token).data || {};
    caduca = d.expires_at ? new Date(d.expires_at * 1000).toISOString() : 'nunca';
  }catch(e){}
  props.setProperty('META_PAGE_TOKEN', pagina.access_token);
  props.deleteProperty('META_USER_TOKEN');
  props.deleteProperty('META_AVISO_FECHA');
  ScriptApp.getProjectTriggers().forEach(function(t){
    if(t.getHandlerFunction() === 'importarLeadsMeta') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('importarLeadsMeta').timeBased().everyMinutes(META_CADA_MIN).create();
  console.log('Página: ' + pagina.name + ' · el token de la página caduca: ' + caduca);
  if(caduca !== 'nunca') console.log('OJO: el token caduca. Usa un token de usuario EXTENDIDO (de larga duración) y vuelve a ejecutar esta función.');
  return importarLeadsMeta();
}

// Para apagarlo (por ejemplo si se vuelve a usar Make).
function pararLeadsMeta(){
  ScriptApp.getProjectTriggers().forEach(function(t){
    if(t.getHandlerFunction() === 'importarLeadsMeta') ScriptApp.deleteTrigger(t);
  });
  console.log('Importación automática de Meta parada.');
}

// ============================================================
//   LANDING DEL ANUNCIO (v30): codektraining.es/prueba
// ============================================================
var ORIGEN_LANDING = 'Anuncio Meta';
var LANDING_HOJA = 'Landing prueba';
// Respuestas válidas de cada paso y cómo se leen en la nota del lead.
var LANDING_PASOS = {
  telefono: { '': 'Ha dejado su teléfono en la landing del anuncio' },
  prefiere: { reservar: 'Prefiere RESERVAR CLASE DE PRUEBA', llamar: 'Prefiere QUE LE LLAMEMOS' },
  franja:   { manana: 'Mejor llamarle POR LA MAÑANA', tarde: 'Mejor llamarle POR LA TARDE', igual: 'Le da igual la hora de la llamada' },
  entrena:  { si: 'Ya entrena', antes: 'Entrenó hace tiempo', nunca: 'Nunca ha entrenado' },
  busca:    { grupo: 'Busca CLASES EN GRUPO', personal: 'Busca ENTRENAMIENTO PERSONAL', rack: 'Busca ENTRENAMIENTO LIBRE (rack)', nose: 'Aún no sabe qué busca' },
  whatsapp: { '': 'Ha pulsado «Avisar por WhatsApp» (mira si te ha escrito)' }
};
var LANDING_INTERES = { grupo: 'Clases dirigidas', personal: 'Entrenamiento personal', rack: 'Espacio exclusivo' };
var ESTADOS_SIN_GESTION = { '':1, E0:1, E1:1, 'E2.1':1, E3:1, ANT:1 };

function pasoLanding_(p){
  var paso = String(p.paso || ''), valor = String(p.valor == null ? '' : p.valor);
  var visitante = String(p.visitante || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
  if(paso === 'visita'){ apuntarLanding_(visitante, 'visita', '', ''); return {ok:true}; }
  if(!LANDING_PASOS[paso] || !(valor in LANDING_PASOS[paso])) return {ok:false, error:'paso'};
  var t9 = soloDigitos_(p.tel).slice(-9);
  if(!/^[6789]\d{8}$/.test(t9)) return {ok:false, error:'telefono no valido'};

  var leads = readLeads(), idx = -1;
  for(var i = 0; i < leads.length; i++){ if(soloDigitos_(leads[i].tel).slice(-9) === t9){ idx = i; break; } }
  var fh = fechaHoraMadrid(), hoy = fh.substring(0, 10);
  var l = idx >= 0 ? leads[idx] : {
    id: 'land_' + Date.now() + Math.floor(Math.random()*1000), nombre: '', tel: t9, mail: '',
    procedencia: 'Ads', interes: 'Sin definir', estado: 'E0', nota: '', fechaGestion: hoy, fechaVisita: '',
    ultimoContacto: '', creadoEn: new Date().toISOString(), llamar: false, llamarResultado: ''
  };
  l.landing = l.landing || {};
  var antes = l.landing[paso];
  l.landing[paso] = valor;
  l.landing.ultimo = fh;
  var estado = String(l.estado || '');

  if(paso === 'prefiere' && valor === 'llamar' && ESTADOS_SIN_GESTION[estado]){
    l.estado = 'E2'; l.proxFecha = hoy; l.proxTipo = 'llamada';
    l.proxFranja = parseInt(fh.substring(11, 13), 10) < 14 ? 'manana' : 'tarde';
    l.proxNota = 'Ha pedido que le llamemos (landing del anuncio)';
    l.llamadasHechas = 0; l.rezagado = false;
  }
  if(paso === 'prefiere' && valor === 'reservar' && ESTADOS_SIN_GESTION[estado]){
    // Si no llega a elegir hora se queda en "quiere reservar"; al reservar, action=reservar lo pasa a E5.
    l.estado = 'E4'; l.proxFecha = hoy; l.proxTipo = 'llamada';
    l.proxNota = 'Quiere clase de prueba (landing del anuncio): si no ha reservado hora, llamar para cerrarla';
  }
  if(paso === 'franja' && valor !== 'igual' && l.proxTipo === 'llamada') l.proxFranja = valor;
  if(paso === 'busca' && LANDING_INTERES[valor] && (!l.interes || l.interes === 'Sin definir')) l.interes = LANDING_INTERES[valor];

  // Una línea por respuesta (si cambia de opinión, se apunta también).
  if(antes !== valor) l.nota = (l.nota ? l.nota + '\n' : '') + '🧭 ' + fh + ' · ' + LANDING_PASOS[paso][valor];
  if(paso !== 'telefono') l.ultimoContacto = hoy;
  actualizarLeadEnSheet_(l);
  apuntarLanding_(visitante, paso, valor, t9);
  if(paso === 'prefiere' && valor === 'llamar' && antes !== valor) avisarLanding_('📞 Pide que le llamemos', l);
  return {ok:true, nuevo: idx < 0};
}

// v35: correo a Jon cuando alguien de la landing del anuncio pide llamada o reserva día y hora.
// Si falla el correo no rompe nada: el lead ya está guardado en el CRM.
function avisarLanding_(que, p){
  try{
    var t9 = soloDigitos_(p.tel).slice(-9);
    MailApp.sendEmail({to: PROMO_AVISO, name: 'CODEK CRM',
      subject: que + ' · ' + (p.nombre || t9 || 'landing del anuncio'),
      body: que + ' desde la landing del anuncio (codektraining.es/prueba).\n\n' +
            'Nombre: ' + (p.nombre || '-') + '\n' +
            'Teléfono: ' + (t9 || '-') + (t9.length === 9 ? '  ·  WhatsApp: https://wa.me/34' + t9 : '') + '\n' +
            'Email: ' + (p.mail || '-') + '\n\n' +
            'Ya está en el CRM con su estado y la nota actualizados.'});
  }catch(err){ console.log('Aviso de la landing no enviado: ' + err); }
}

// Pestaña "Landing prueba": una fila por paso, para ver dónde se queda la gente.
function hojaLanding_(){
  var ss = libro_(), sh = ss.getSheetByName(LANDING_HOJA);
  if(sh) return sh;
  sh = ss.insertSheet(LANDING_HOJA);
  sh.getRange(1,1,1,6).setValues([['Fecha','Hora','Visitante','Paso','Respuesta','Teléfono']]).setFontWeight('bold');
  sh.setFrozenRows(1);
  var r = [
    ['EMBUDO (personas distintas)', ''],
    ['Abren la landing', '=COUNTUNIQUEIFS(C2:C,D2:D,"visita")'],
    ['Dejan el teléfono', '=COUNTUNIQUEIFS(F2:F,D2:D,"telefono")'],
    ['Quieren clase de prueba', '=COUNTUNIQUEIFS(F2:F,D2:D,"prefiere",E2:E,"reservar")'],
    ['Reservan día y hora', '=COUNTUNIQUEIFS(F2:F,D2:D,"reserva")'],
    ['Quieren que les llamemos', '=COUNTUNIQUEIFS(F2:F,D2:D,"prefiere",E2:E,"llamar")'],
    ['Contestan las preguntas', '=COUNTUNIQUEIFS(F2:F,D2:D,"busca")'],
    ['Pulsan WhatsApp', '=COUNTUNIQUEIFS(F2:F,D2:D,"whatsapp")']
  ];
  var sep = /^en/.test(ss.getSpreadsheetLocale()) ? ',' : ';';
  sh.getRange(1,8,r.length,1).setValues(r.map(function(x){ return [x[0]]; }));
  sh.getRange(2,9,r.length-1,1).setFormulas(r.slice(1).map(function(x){ return [x[1].replace(/,/g, sep)]; }));
  sh.getRange(1,8,1,2).setFontWeight('bold');
  sh.getRange(2,9,r.length-1,1).setFontWeight('bold');
  sh.getRange('A:A').setNumberFormat('dd/mm/yyyy');
  sh.getRange('B:B').setNumberFormat('@');
  sh.getRange('F:F').setNumberFormat('@');
  sh.setColumnWidth(8, 230);
  return sh;
}
function apuntarLanding_(visitante, paso, valor, t9){
  var ahora = new Date();
  var dia = Utilities.parseDate(Utilities.formatDate(ahora,'Europe/Madrid','yyyy-MM-dd'), 'Europe/Madrid', 'yyyy-MM-dd');
  var sh = hojaLanding_();
  var ult = sh.getRange(sh.getMaxRows(), 1).getNextDataCell(SpreadsheetApp.Direction.UP).getRow();
  if(ult + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
  sh.getRange(ult + 1, 1, 1, 6).setValues([[dia, Utilities.formatDate(ahora,'Europe/Madrid','HH:mm'), visitante, paso, valor, t9]]);
}
/** Ejecuta esto una vez en el editor si quieres crear ya la pestaña "Landing prueba". */
function configurarLanding(){ hojaLanding_(); }

// ============================================================
//   ACCESO A HOJAS
// ============================================================
function libro_(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function hojaLeads_(){ var s = libro_().getSheetByName('Leads'); if(!s){ s = libro_().insertSheet('Leads'); } return s; }
function hojaConfig_(){ var s = libro_().getSheetByName('Config'); if(!s){ s = libro_().insertSheet('Config'); } return s; }

// Actualiza una SOLA fila del lead en el Sheet (busca por id). Mucho más rápido
// que writeLeads completo. Si el lead no existe en el sheet, lo añade al final.
function actualizarLeadEnSheet_(lead){
  if(!lead || !lead.id) return false;
  var s = hojaLeads_();
  var data = s.getDataRange().getValues();
  for(var i=1;i<data.length;i++){
    var c = data[i][0];
    if(!c || String(c).charAt(0) !== '{') continue;
    try{
      var l = JSON.parse(c);
      if(String(l.id) === String(lead.id)){
        s.getRange(i+1, 1).setNumberFormat('@').setValue(JSON.stringify(lead));
        return true;
      }
    }catch(e){}
  }
  // No existe: lo añado al final
  s.appendRow([JSON.stringify(lead)]);
  return true;
}

function readLeads(){
  var data = hojaLeads_().getDataRange().getValues();
  var out = [];
  for(var i=0;i<data.length;i++){
    var c = data[i][0];
    if(c && String(c).charAt(0) === '{'){
      try{
        var l = JSON.parse(c);
        if(!l._borrado) out.push(l); // v7: marcas de borrado de la v6 no cuentan
      }catch(e){}
    }
  }
  return out;
}

// El CRM solo envía los leads que ha cambiado; el resto se conserva tal cual
// está en la hoja. Los que llegan con _borrado:true se eliminan.
function writeLeads(incoming, yaCompleto){
  var borrar = {};
  incoming = incoming.filter(function(l){
    if(l && l._borrado){ if(l.id) borrar[l.id] = true; return false; }
    return true;
  });
  if(!yaCompleto){
    var actuales = readLeads();
    var ids = {};
    for(var i=0;i<incoming.length;i++){ if(incoming[i].id) ids[incoming[i].id] = true; }
    for(var j=0;j<actuales.length;j++){
      if(actuales[j].id && !ids[actuales[j].id] && !borrar[actuales[j].id]) incoming.push(actuales[j]);
    }
  }
  var s = hojaLeads_();
  s.clearContents();
  var rows = [['lead_json (no editar a mano)']];
  for(var k=0;k<incoming.length;k++){ rows.push([JSON.stringify(incoming[k])]); }
  s.getRange(1,1,rows.length,1).setNumberFormat('@').setValues(rows);
}

// v13: invitaciones de calendario de las visitas, por id de lead (null si aún no hay pestaña)
function readCalendario_(){
  var s = libro_().getSheetByName('Calendario');
  if(!s) return null;
  var d = s.getDataRange().getValues(), out = {};
  for(var i=1;i<d.length;i++){
    if(!d[i][0]) continue;
    out[String(d[i][0])] = {fecha:_fechaSoloDia_(d[i][3]), hora:_horaTxt_(d[i][4]), estado:String(d[i][6]||''), respuesta:String(d[i][7]||'')};
  }
  return out;
}

function readPlantillas(){
  var v = hojaConfig_().getRange('A1').getValue();
  if(!v) return null;
  try{ return JSON.parse(v); }catch(e){ return null; }
}
function writePlantillas(plnt){
  hojaConfig_().getRange('A1').setNumberFormat('@').setValue(JSON.stringify(plnt));
}

// ============================================================
//   ENCUESTA DE CLIENTES (v18)
// ============================================================
// Las claves tienen que coincidir con las de encuesta.codektraining.es (index.html).
var ENC_GENERAL = ['instalaciones','material','limpieza','metodologia','horarios','gestion'];
var ENC_NOTAS   = ['enfoque','energia','explica','corrige','atento','ambiente','adapta'];
var ENC_FRECUENCIA = ['siempre','casisiempre','aveces','pocasveces'];
// [clave que manda la página, opciones válidas]; la clave es también el nombre de la columna.
var ENC_FREC    = [['pendiente', ENC_FRECUENCIA], ['seacerca', ENC_FRECUENCIA],
                   ['exige', ['muypoco','poco','bastante','mucho']], ['exigir', ['menos','igual','mas']]];
var ENC_MAS     = ['corregir','energia','explicar','pendiente','adaptar','variedad','nada'];
// Preguntas de la primera versión: se siguen guardando si llegan (alguien con la página antigua abierta).
var ENC_FREC_V1 = [['movil', ['nunca','algunavez','amenudo']], ['distraido', ['nunca','algunavez','amenudo']],
                   ['corregido', ['nunca','algunavez','amenudo']]];
var ENC_HOJA_G  = 'Encuesta';
var ENC_HOJA_E  = 'Encuesta entrenadores';
var ENC_HOJA_C  = 'Encuesta envíos';   // v26: nombre, email, codigo, enviado, recordatorio, contestado

// ---- v26: enlaces personales de un solo uso ----
function encCodigoLimpio_(c){ return String(c == null ? '' : c).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); }
function encCodigosObligatorios_(){ return PropertiesService.getScriptProperties().getProperty('ENCUESTA_CON_CODIGO') === 'si'; }

// Ejecútala desde el editor cuando se hayan mandado los correos: sin código ya no se puede contestar.
function activarCodigosEncuesta(){
  PropertiesService.getScriptProperties().setProperty('ENCUESTA_CON_CODIGO', 'si');
  Logger.log('Encuesta: ahora solo se puede contestar con el enlace personal.');
}
function desactivarCodigosEncuesta(){
  PropertiesService.getScriptProperties().deleteProperty('ENCUESTA_CON_CODIGO');
  Logger.log('Encuesta: se puede contestar también sin código (enlace general).');
}

// Busca un código en "Encuesta envíos". null si no está.
function buscarCodigoEncuesta_(c){
  c = encCodigoLimpio_(c);
  if(!c) return null;
  var s = libro_().getSheetByName(ENC_HOJA_C);
  if(!s || s.getLastRow() < 2) return null;
  var v = s.getDataRange().getValues(), cab = v[0].map(String);
  var ic = cab.indexOf('codigo'), ik = cab.indexOf('contestado');
  if(ic < 0 || ik < 0) return null;
  for(var i = 1; i < v.length; i++){
    if(encCodigoLimpio_(v[i][ic]) === c){
      return {s:s, fila:i+1, col:ik+1, usado:String(v[i][ik]).trim() !== '', prueba:c.indexOf('PRUEBA') === 0};
    }
  }
  return null;
}

// Para la página: al abrirla comprueba si su enlace vale.
function estadoCodigoEncuesta_(c){
  var req = encCodigosObligatorios_();
  if(!encCodigoLimpio_(c)) return {ok:true, requerido:req, estado:'sin_codigo'};
  var r = buscarCodigoEncuesta_(c);
  return {ok:true, requerido:req, estado: !r ? 'no_existe' : (r.usado ? 'usado' : 'valido')};
}

// Cuántos correos se han mandado y cuántos han contestado (sin los de prueba).
function participacionEncuesta_(){
  var s = libro_().getSheetByName(ENC_HOJA_C);
  if(!s || s.getLastRow() < 2) return null;
  var v = s.getDataRange().getValues(), cab = v[0].map(String);
  var ic = cab.indexOf('codigo'), ie = cab.indexOf('enviado'), ik = cab.indexOf('contestado');
  if(ic < 0 || ie < 0 || ik < 0) return null;
  var n = {enviados:0, contestados:0};
  for(var i = 1; i < v.length; i++){
    var c = encCodigoLimpio_(v[i][ic]);
    if(!c || c.indexOf('PRUEBA') === 0) continue;
    if(String(v[i][ie]).trim() !== '') n.enviados++;
    if(String(v[i][ik]).trim() !== '') n.contestados++;
  }
  return n;
}

// Ejecútala una vez desde el editor: crea las pestañas y la clave de la página de resultados.
// La clave sale en Ver → Registros (o en el "Registro de ejecución").
function configurarEncuesta(){
  hojaEncuesta_(ENC_HOJA_G); hojaEncuesta_(ENC_HOJA_E);
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('ENCUESTA_CLAVE');
  if(!clave){
    clave = Utilities.getUuid().replace(/-/g,'').slice(0,10);
    props.setProperty('ENCUESTA_CLAVE', clave);
  }
  Logger.log('Clave de resultados de la encuesta: ' + clave);
  return clave;
}

function cabeceraEncuesta_(nombre){
  if(nombre === ENC_HOJA_G){
    var c = ['fecha','ronda','id_respuesta','turno','antiguedad','recomendaria_0_10','cambiaria'];
    ENC_GENERAL.forEach(function(k){ c.push(k, k + '_comentario'); });
    return c;
  }
  var e = ['fecha','ronda','id_respuesta','turno','antiguedad','id_entrenador','entrenador','ha_entrenado'];
  ENC_NOTAS.forEach(function(k){ e.push(k); });
  ENC_FREC.forEach(function(f){ e.push(f[0]); });
  e.push('quiere_mas','valora','mejoraria');
  return e;
}

function hojaEncuesta_(nombre){
  var libro = libro_();
  var s = libro.getSheetByName(nombre);
  if(!s){
    try{ s = libro.insertSheet(nombre); }catch(e){ s = libro.getSheetByName(nombre); }
  }
  if(s.getLastRow() <= 1){
    // Hoja vacía o solo con la cabecera: se (re)escribe la cabecera de esta versión.
    var cab = cabeceraEncuesta_(nombre);
    if(s.getLastColumn() > cab.length) s.getRange(1, cab.length+1, 1, s.getLastColumn()-cab.length).clearContent();
    s.getRange(1,1,1,cab.length).setValues([cab]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

// Escribe objetos {columna: valor} debajo de lo que haya, cada valor en la columna de su nombre.
// Las columnas que no existan se añaden al final de la cabecera (las antiguas no se tocan).
function escribirFilasEncuesta_(s, objs){
  if(!objs.length) return;
  var nc = s.getLastColumn();
  var cab = nc ? s.getRange(1,1,1,nc).getValues()[0].map(String) : [];
  while(cab.length && !cab[cab.length-1]) cab.pop();
  var antes = cab.length;
  objs.forEach(function(o){ Object.keys(o).forEach(function(k){ if(cab.indexOf(k) < 0) cab.push(k); }); });
  if(cab.length !== antes || s.getLastRow() === 0){
    s.getRange(1,1,1,cab.length).setValues([cab]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  var filas = objs.map(function(o){ return cab.map(function(k){ return o.hasOwnProperty(k) ? o[k] : ''; }); });
  s.getRange(Math.max(2, s.getLastRow()+1), 1, filas.length, cab.length).setValues(filas);
}

// "2026-12" que la hoja convirtió en fecha -> "2026-12"
function rondaTxt_(v){
  return (v instanceof Date) ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM') : String(v == null ? '' : v).replace(/^'/, '');
}

// Ejecútala desde el editor para quitar las respuestas de prueba (ronda 0000-prueba).
function borrarPruebasEncuesta(){
  [ENC_HOJA_G, ENC_HOJA_E].forEach(function(nombre){
    var s = libro_().getSheetByName(nombre);
    if(!s) return;
    for(var r = s.getLastRow(); r >= 2; r--){
      if(rondaTxt_(s.getRange(r, 2).getValue()) === '0000-prueba') s.deleteRow(r);
    }
    hojaEncuesta_(nombre);
    Logger.log(nombre + ': quedan ' + Math.max(0, s.getLastRow()-1) + ' respuestas');
  });
  // Los códigos de prueba vuelven a valer.
  var sc = libro_().getSheetByName(ENC_HOJA_C);
  if(sc && sc.getLastRow() > 1){
    var v = sc.getDataRange().getValues(), cab = v[0].map(String);
    var ic = cab.indexOf('codigo'), ik = cab.indexOf('contestado');
    if(ic >= 0 && ik >= 0){
      for(var i = 1; i < v.length; i++){
        if(encCodigoLimpio_(v[i][ic]).indexOf('PRUEBA') === 0 && v[i][ik] !== '') sc.getRange(i+1, ik+1).setValue('');
      }
    }
  }
}

// Texto libre: recortado y sin que la hoja lo tome como fórmula.
function encTxt_(v, max){
  var t = String(v == null ? '' : v).replace(/\r/g,'').trim().slice(0, max || 2000);
  if(/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}
function encNota_(v, min, max){
  var n = parseInt(v, 10);
  return (isNaN(n) || n < min || n > max) ? '' : n;
}
function encOpcion_(v, ops){ v = String(v || ''); return ops.indexOf(v) >= 0 ? v : ''; }

function guardarEncuesta_(d){
  var id = encTxt_(d.id, 60);
  if(!id) return {ok:false, error:'sin id'};
  var ronda = encTxt_(d.ronda, 20);
  var sg = hojaEncuesta_(ENC_HOJA_G), se = hojaEncuesta_(ENC_HOJA_E);

  // Si el móvil reintenta el envío, no se duplica.
  if(sg.getLastRow() > 1){
    var cabG = sg.getRange(1,1,1,sg.getLastColumn()).getValues()[0].map(String);
    var colId = cabG.indexOf('id_respuesta') + 1;
    if(colId > 0){
      var ids = sg.getRange(2,colId,sg.getLastRow()-1,1).getValues();
      for(var i=0;i<ids.length;i++){ if(String(ids[i][0]) === id) return {ok:true, repetida:true}; }
    }
  }

  // v26: enlace personal de un solo uso. El código no se guarda con las respuestas.
  var cod = null;
  if(encCodigoLimpio_(d.codigo)){
    cod = buscarCodigoEncuesta_(d.codigo);
    if(!cod) return {ok:false, error:'codigo_no_existe'};
    if(cod.usado) return {ok:false, error:'codigo_usado'};
    if(cod.prueba) ronda = '0000-prueba';
  } else if(encCodigosObligatorios_()){
    return {ok:false, error:'sin_codigo'};
  }

  var fecha = new Date();
  var rondaCelda = "'" + ronda;   // con apóstrofo la hoja no lo convierte en fecha
  var turno = encOpcion_(d.turno, ['manana','tarde','ambos']);
  var antig = encOpcion_(d.antiguedad, ['menos3','3a6','6a9','9a12','menos6','6a12','mas12']);
  var gen = d.general || {};
  var og = {fecha:fecha, ronda:rondaCelda, id_respuesta:id, turno:turno, antiguedad:antig,
            recomendaria_0_10:encNota_(d.nps,0,10), cambiaria:encTxt_(d.cambiaria),
            gimnasio_comentario:encTxt_(d.gimnasio_comentario)};
  ENC_GENERAL.forEach(function(k){
    var g = gen[k] || {};
    og[k] = encNota_(g.nota,1,5); og[k + '_comentario'] = encTxt_(g.comentario);
  });
  escribirFilasEncuesta_(sg, [og]);

  var filasE = [];
  (d.entrenadores || []).slice(0, 30).forEach(function(t){
    var o = {fecha:fecha, ronda:rondaCelda, id_respuesta:id, turno:turno, antiguedad:antig,
             id_entrenador:encTxt_(t.id,20), entrenador:encTxt_(t.nombre,60),
             ha_entrenado:encOpcion_(t.frecuencia, ['amenudo','algunavez','nunca'])};
    var notas = t.notas || {}, frec = t.frec || {};
    ENC_NOTAS.forEach(function(k){ o[k] = encNota_(notas[k],1,5); });
    var com = t.comentarios || {};
    ENC_NOTAS.forEach(function(k){ o[k + '_comentario'] = encTxt_(com[k]); });
    ENC_FREC.forEach(function(f){ o[f[0]] = encOpcion_(frec[f[0]], f[1]); });
    ENC_FREC_V1.forEach(function(f){ if(frec[f[0]]) o[f[0]] = encOpcion_(frec[f[0]], f[1]); });
    o.quiere_mas = (Array.isArray(t.mas) ? t.mas : []).filter(function(m){ return ENC_MAS.indexOf(String(m)) >= 0; }).join(',');
    o.valora = encTxt_(t.valora); o.mejoraria = encTxt_(t.mejoraria); o.adicional = encTxt_(t.adicional);
    filasE.push(o);
  });
  escribirFilasEncuesta_(se, filasE);
  if(cod) cod.s.getRange(cod.fila, cod.col).setValue('sí');   // sin fecha: no se puede emparejar con la respuesta
  return {ok:true};
}

function resultadosEncuesta_(clave, ronda){
  var buena = PropertiesService.getScriptProperties().getProperty('ENCUESTA_CLAVE');
  if(!buena || String(clave || '') !== buena) return {ok:false, error:'clave'};
  function leer(nombre){
    var s = libro_().getSheetByName(nombre);
    if(!s || s.getLastRow() < 2) return [];
    var v = s.getDataRange().getValues(), cab = v[0], out = [];
    for(var i=1;i<v.length;i++){
      var o = {};
      for(var j=0;j<cab.length;j++){
        var x = v[i][j];
        if(!cab[j]) continue;
        o[cab[j]] = cab[j] === 'ronda' ? rondaTxt_(x)
                  : (x instanceof Date) ? Utilities.formatDate(x, Session.getScriptTimeZone(), 'yyyy-MM-dd') : x;
      }
      if(ronda && String(o.ronda) !== String(ronda)) continue;
      delete o.id_respuesta;
      out.push(o);
    }
    return out;
  }
  // Rondas que hay (para el desplegable), sin filtrar.
  var rondas = {};
  var sg = libro_().getSheetByName(ENC_HOJA_G);
  if(sg && sg.getLastRow() > 1){
    sg.getRange(2,2,sg.getLastRow()-1,1).getValues().forEach(function(r){ if(r[0]) rondas[rondaTxt_(r[0])] = 1; });
  }
  return {ok:true, rondas:Object.keys(rondas).sort(), general:leer(ENC_HOJA_G), entrenadores:leer(ENC_HOJA_E),
          envios:participacionEncuesta_()};
}

// ============================================================
//   VISITAS DE LA LANDING DE LA SEMANA GRATIS (v19)
// ============================================================
var EVENTOS_VISITA = { visita:1, reservar:1, whatsapp:1, maps:1, instagram:1, reserva:1 };

function hojaVisitas_(){
  var ss = libro_();
  var sh = ss.getSheetByName('Visitas QR');
  if(sh) return sh;
  sh = ss.insertSheet('Visitas QR');
  sh.getRange(1,1,1,6).setValues([['Fecha','Hora','Origen','Evento','Visitante','Dispositivo']]).setFontWeight('bold');
  sh.setFrozenRows(1);
  // Resumen (columnas H-I). Una "persona" es un mismo móvil/navegador.
  var r = [
    ['RESUMEN', ''],
    ['Visitas (escaneos)', '=COUNTIF(D2:D,"visita")'],
    ['Personas distintas', '=COUNTUNIQUEIFS(E2:E,D2:D,"visita")'],
    ['Visitas hoy', '=COUNTIFS(D2:D,"visita",A2:A,TODAY())'],
    ['Visitas últimos 7 días', '=COUNTIFS(D2:D,"visita",A2:A,">="&(TODAY()-6))'],
    ['Pulsan "Quiero mi semana gratis"', '=COUNTIF(D2:D,"reservar")'],
    ['Reservas hechas', '=COUNTIF(D2:D,"reserva")'],
    ['Abren WhatsApp', '=COUNTIF(D2:D,"whatsapp")'],
    ['Abren Google Maps', '=COUNTIF(D2:D,"maps")'],
    ['Abren Instagram', '=COUNTIF(D2:D,"instagram")']
  ];
  // Las fórmulas se escriben con el separador del idioma de la hoja (en español, ";").
  var sep = /^en/.test(ss.getSpreadsheetLocale()) ? ',' : ';';
  sh.getRange(1,8,r.length,1).setValues(r.map(function(x){ return [x[0]]; }));
  sh.getRange(2,9,r.length-1,1).setFormulas(r.slice(1).map(function(x){ return [x[1].replace(/,/g, sep)]; }));
  sh.getRange(1,8,1,2).setFontWeight('bold');
  sh.getRange(2,9,r.length-1,1).setFontWeight('bold');
  sh.getRange('A:A').setNumberFormat('dd/mm/yyyy');
  sh.getRange('B:B').setNumberFormat('@');
  sh.setColumnWidth(5, 120); sh.setColumnWidth(8, 230);
  return sh;
}

function registrarVisita_(p){
  var ev = String(p.evento || 'visita');
  if(!EVENTOS_VISITA[ev]) return {ok:false, error:'evento'};
  var limpio = function(v, n){ return String(v || '').replace(/[\r\n\t]/g, ' ').replace(/^[=+\-@]/, '').slice(0, n); };
  var ahora = new Date();
  var dia = Utilities.parseDate(Utilities.formatDate(ahora,'Europe/Madrid','yyyy-MM-dd'), 'Europe/Madrid', 'yyyy-MM-dd');
  var fila = [dia, Utilities.formatDate(ahora,'Europe/Madrid','HH:mm'), limpio(p.origen, 40) || 'Sin origen',
              ev, limpio(p.visitante, 20), limpio(p.disp, 20)];
  var lock = LockService.getScriptLock();
  try{ lock.waitLock(10000); }catch(err){ return {ok:false, error:'ocupado'}; }
  try{
    // Primera fila libre de la columna A (no appendRow: el resumen de H-I ocupa filas arriba).
    var sh = hojaVisitas_();
    var ult = sh.getRange(sh.getMaxRows(), 1).getNextDataCell(SpreadsheetApp.Direction.UP).getRow();
    if(ult + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
    sh.getRange(ult + 1, 1, 1, fila.length).setValues([fila]);
  } finally { lock.releaseLock(); }
  return {ok:true};
}

/** Ejecuta esto una vez en el editor si quieres crear la pestaña "Visitas QR" ya (si no, se crea sola con la primera visita). */
function configurarVisitas(){ hojaVisitas_(); }
