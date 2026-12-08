/*** CODEK - Correos a clientes (v1) ***/
/*** Va en un proyecto de Apps Script APARTE, creado con la cuenta codek@codektr.com, para que los
     correos salgan de la cuenta de la empresa (igual que Calendario.gs).

     ENCUESTA DE CLIENTES (encuesta.codektraining.es)
     La pestaña "Encuesta envíos" del Sheet del CRM tiene una fila por cliente:
       nombre | email | codigo | enviado | recordatorio | contestado
     Cada cliente recibe su ENLACE PERSONAL (…/?c=CODIGO), que sirve para una sola respuesta.
     "contestado" lo marca el CRM (Code.gs v26) al recibir la respuesta; el código no se guarda con
     las respuestas, así que siguen siendo anónimas. No edites a mano las columnas codigo y contestado.

     Se ejecutan desde el editor, eligiendo la función arriba y pulsando Ejecutar:
       enviarPruebaEncuesta()      -> manda el correo SOLO a MAIL_PRUEBA (código PRUEBA…, no cuenta).
       enviarPruebaRecordatorio()  -> igual, con el texto del recordatorio.
       enviarEncuesta()            -> lo manda a todos los que aún no lo tienen (columna enviado vacía).
       recordatorioEncuesta()      -> a los que no han contestado, una sola vez.
       verCuotaCorreos()           -> cuántos correos se pueden mandar todavía hoy.
       enviarPruebaPromo()         -> los 2 correos de la promo de Navidad, SOLO a MAIL_PRUEBA.
       verPromoPendientes()        -> cuántos hay en "Promo envíos" por grupo (no manda nada).
       enviarPromoExsocios()       -> OJO: manda la promo a los ex-socios pendientes (tanda de PROMO_LOTE).
       enviarPromoLeads()          -> OJO: igual con los leads. Las dos solo funcionan con
                                      PROMO_ENVIO_PERMITIDO = true.
     Si un día se acaba la cuota, vuelve a ejecutar la misma función al día siguiente: sigue por donde iba.
***/

var SHEET_ID    = '16pTF2fIJl3vhWYYYoAImTSwuDV8M0DL6aPJKUACRNUI';
var REMITENTE   = 'CODEK Training';             // nombre que ve el cliente
var MAIL_PRUEBA = 'ionzelai@gmail.com';         // las pruebas van solo aquí
var MAX_MINUTOS = 5;                            // Apps Script corta a los 6 minutos

var ENC_HOJA = 'Encuesta envíos';
var ENC_CAB  = ['nombre','email','codigo','enviado','recordatorio','contestado'];
var ENC_URL  = 'https://encuesta.codektraining.es/?c=';
var LOGO     = 'https://encuesta.codektraining.es/media/logo.png';

// ============================================================
//   ENCUESTA
// ============================================================
// La primera función es la que el editor deja elegida al abrir: que sea una que no manda nada.
function verCuotaCorreos(){
  Logger.log('Correos que se pueden mandar todavía hoy: ' + MailApp.getRemainingDailyQuota());
}
function enviarPruebaEncuesta(){ pruebaEncuesta_('inicial'); }
function enviarPruebaRecordatorio(){ pruebaEncuesta_('recordatorio'); }
function enviarEncuesta(){ enviarLoteEncuesta_('inicial'); }          // OJO: manda a TODOS
function recordatorioEncuesta(){ enviarLoteEncuesta_('recordatorio'); }
// Promo Navidad: manda los 2 correos (ex-socios y leads) SOLO a MAIL_PRUEBA.
function enviarPruebaPromo(){
  ['exsocios', 'leads'].forEach(function(g){
    var c = correoPromo_(g, 'Jon');
    c.asunto = '[PRUEBA ' + g + '] ' + c.asunto;
    mandarPromo_(MAIL_PRUEBA, c);
  });
  Logger.log('2 pruebas de la promo mandadas a ' + MAIL_PRUEBA + '. Cuota que queda hoy: ' + MailApp.getRemainingDailyQuota());
}
// Promo: cuántos hay por grupo y cuántos faltan. No manda nada.
function verPromoPendientes(){ Logger.log(resumenPromo_()); }
// OJO: estas dos mandan de verdad (solo si PROMO_ENVIO_PERMITIDO = true). Cada ejecución manda
// como mucho PROMO_LOTE correos; vuelve a ejecutarla para la siguiente tanda: sigue por donde iba.
function enviarPromoExsocios(){ enviarLotePromo_('exsocios'); }
function enviarPromoLeads(){ enviarLotePromo_('leads'); }

function correoEncuesta_(nombre, codigo, tipo){
  var n = primerNombre_(nombre), url = ENC_URL + encodeURIComponent(codigo);
  if(tipo === 'recordatorio'){
    return {
      asunto: 'Recordatorio: tu opinión sobre CODEK',
      saludo: n ? 'Hola ' + n + ',' : 'Hola,',
      parrafos: [
        'Hace unos días te mandamos la encuesta de CODEK y todavía no nos ha llegado tu respuesta. Nos ayudaría mucho conocer tu opinión, tanto del gimnasio como de las clases de cada entrenador.',
        'Te llevará unos 6–8 minutos y es <b>totalmente anónima</b>.'
      ],
      boton: {texto: 'Hacer la encuesta', url: url},
      nota: 'Si ya la has contestado, perdona el correo.',
      firma: 'Jon · CODEK Training',
      url: url
    };
  }
  return {
    asunto: '¿Nos ayudas a mejorar CODEK?',
    saludo: n ? 'Hola ' + n + ',' : 'Hola,',
    parrafos: [
      'Queremos que CODEK sea cada vez mejor y para eso necesitamos tu opinión sincera, tanto del gimnasio como de las clases de cada entrenador.',
      'Te llevará unos 6–8 minutos y es <b>totalmente anónima</b>: nadie, ni siquiera nosotros, puede saber qué ha contestado cada persona.'
    ],
    boton: {texto: 'Hacer la encuesta', url: url},
    nota: 'Este enlace es personal y sirve para una sola respuesta, así que mejor no lo reenvíes.',
    firma: 'Jon · CODEK Training',
    url: url
  };
}

function enviarLoteEncuesta_(tipo){
  var s = hojaEnvios_();
  asegurarCodigos_(s);
  var v = s.getDataRange().getValues(), cab = v[0].map(String);
  var iN = cab.indexOf('nombre'), iE = cab.indexOf('email'), iC = cab.indexOf('codigo'),
      iEnv = cab.indexOf('enviado'), iRec = cab.indexOf('recordatorio'), iCon = cab.indexOf('contestado');
  var colMarca = (tipo === 'recordatorio' ? iRec : iEnv) + 1;
  var cuota = MailApp.getRemainingDailyQuota(), t0 = Date.now();
  var hechos = 0, quedan = 0, errores = 0;

  for(var i = 1; i < v.length; i++){
    var email = String(v[i][iE]).trim(), codigo = String(v[i][iC]).trim();
    if(!email || !codigo || codigo.indexOf('PRUEBA') === 0) continue;
    var enviado = String(v[i][iEnv]).trim() !== '', contestado = String(v[i][iCon]).trim() !== '';
    if(tipo === 'inicial' && enviado) continue;
    if(tipo === 'recordatorio' && (!enviado || contestado || String(v[i][iRec]).trim() !== '')) continue;
    if(cuota <= 0 || Date.now() - t0 > MAX_MINUTOS * 60000){ quedan++; continue; }
    try{
      mandarCorreo_(email, correoEncuesta_(v[i][iN], codigo, tipo));
      s.getRange(i + 1, colMarca).setValue(new Date());
      hechos++; cuota--;
    }catch(err){
      errores++;
      Logger.log('No se pudo mandar a ' + email + ': ' + err);
    }
  }
  Logger.log((tipo === 'recordatorio' ? 'Recordatorios' : 'Correos') + ' enviados: ' + hechos +
             (quedan ? ' · quedan ' + quedan + ' (vuelve a ejecutarla mañana o en un rato)' : ' · no queda ninguno') +
             (errores ? ' · errores: ' + errores : '') + ' · cuota que queda hoy: ' + cuota);
}

// Correo de prueba a MAIL_PRUEBA con un código PRUEBA… (sus respuestas van a la ronda 0000-prueba).
function pruebaEncuesta_(tipo){
  var s = hojaEnvios_();
  asegurarCodigos_(s);
  var v = s.getDataRange().getValues(), cab = v[0].map(String);
  var iE = cab.indexOf('email'), iC = cab.indexOf('codigo'), codigo = '';
  for(var i = 1; i < v.length; i++){
    if(String(v[i][iC]).indexOf('PRUEBA') === 0 && String(v[i][iE]).trim() === MAIL_PRUEBA){ codigo = String(v[i][iC]); break; }
  }
  if(!codigo){
    codigo = 'PRUEBA' + codigoNuevo_(4);
    var fila = ENC_CAB.map(function(k){ return k === 'nombre' ? 'Jon (prueba)' : k === 'email' ? MAIL_PRUEBA : k === 'codigo' ? codigo : ''; });
    s.appendRow(fila);
  }
  mandarCorreo_(MAIL_PRUEBA, correoEncuesta_('Jon', codigo, tipo));
  Logger.log('Prueba mandada a ' + MAIL_PRUEBA + ' con el código ' + codigo + '. Cuota que queda hoy: ' + MailApp.getRemainingDailyQuota());
}

function hojaEnvios_(){
  var libro = SpreadsheetApp.openById(SHEET_ID);
  var s = libro.getSheetByName(ENC_HOJA);
  if(!s){
    s = libro.insertSheet(ENC_HOJA);
    s.getRange(1, 1, 1, ENC_CAB.length).setValues([ENC_CAB]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  var cab = s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getValues()[0].map(String);
  ENC_CAB.forEach(function(k){
    if(cab.indexOf(k) < 0){ cab.push(k); s.getRange(1, cab.length).setValue(k).setFontWeight('bold'); }
  });
  return s;
}

// Pone un código a cada fila con email que no lo tenga (sin repetir).
function asegurarCodigos_(s){
  var v = s.getDataRange().getValues(), cab = v[0].map(String);
  var iE = cab.indexOf('email'), iC = cab.indexOf('codigo'), usados = {};
  for(var i = 1; i < v.length; i++) if(v[i][iC]) usados[String(v[i][iC])] = 1;
  for(var j = 1; j < v.length; j++){
    if(!String(v[j][iE]).trim() || v[j][iC]) continue;
    var c; do { c = codigoNuevo_(8); } while(usados[c]);
    usados[c] = 1;
    s.getRange(j + 1, iC + 1).setValue(c);
  }
}

// Sin letras que se confunden (0/O, 1/I/L).
function codigoNuevo_(n){
  var abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', c = '';
  for(var i = 0; i < n; i++) c += abc.charAt(Math.floor(Math.random() * abc.length));
  return c;
}

function primerNombre_(nombre){
  var n = String(nombre || '').trim().split(/\s+/)[0] || '';
  return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : '';   // "leticia", "CArmen" -> "Leticia", "Carmen"
}

// ============================================================
//   PROMO NAVIDAD 2026: paga 1 mes y entrena 3 (tarifa 3 clases + 1 rack, 95 €)
// ============================================================
// Dos grupos: 'exsocios' (en algún momento estuvieron apuntados: "te echamos de menos") y
// 'leads' (se interesaron en algún momento pero no llegaron a apuntarse). Cada grupo entra en la landing
// con su ?g=, así las reservas llegan al CRM con procedencia "Navidad <grupo>".
var PROMO_URL   = 'https://semana.codektraining.es/navidad/?g=';
var PROMO_MEDIA = 'https://semana.codektraining.es/media/';
var PROMO_HASTA = '24 de diciembre';
var PROMO_PLAZAS = 20;   // lo que se anuncia (en la landing no hay corte real)
var BAJA_URL    = 'mailto:codek@codektr.com?subject=' + encodeURIComponent('Baja de correos de CODEK');
var PROMO_HOJA_ENV   = 'Promo envíos';    // nombre | email | grupo | detalle | fecha | revisar | enviado | tanda | telefono | codigo | clic
var PROMO_HOJA_BAJAS = 'Bajas correos';   // columna email: a estos no se les manda nada nunca
var PROMO_LOTE = 150;                     // máximo de correos por ejecución (tandas)
var PROMO_ENVIO_PERMITIDO = false;        // candado: hasta que Jon diga "manda", no se envía nada

// codigo: el personal de cada fila; va en el botón (?r=) para que el CRM avise a Jon cuando lo pulse.
function correoPromo_(grupo, nombre, codigo){
  var n = primerNombre_(nombre), url = PROMO_URL + grupo + (codigo ? '&r=' + encodeURIComponent(codigo) : '');
  var saludo = n ? 'Hola, ' + n + ':' : 'Hola:';
  var oferta = {t:'oferta'};
  var c = {grupo: grupo, url: url, baja: BAJA_URL, firma: 'Jon · CODEK Training'};
  if(grupo === 'exsocios'){
    c.asunto = (n ? n + ', te' : 'Te') + ' echamos de menos en CODEK';
    c.preheader = 'Papá Noel se adelanta: paga 1 mes y entrena 3, sin matrícula.';
    c.bloques = [
      {t:'p', html: esc_(saludo)},
      {t:'p', html: 'Hace tiempo que no te vemos por CODEK y, como llega la Navidad, queríamos hacerte un regalo para que vuelvas.'},
      {t:'p', html: '<strong>Papá Noel se adelanta: paga 1 mes y entrena 3.</strong> Te apuntas antes del ' + PROMO_HASTA +
                    ' con la tarifa de 3 clases + 1 rack (95 €) y los dos meses siguientes te salen gratis. Y sin matrícula.'},
      {t:'img', src: PROMO_MEDIA + 'navidad-clase.gif', alt: 'Una clase en CODEK Training', ancho: 504},
      oferta,
      {t:'p', html: 'Apuntarte es un minuto: pulsa el botón, elige el día y la hora en que vuelves y listo. Nosotros te escribimos para darte la bienvenida.'},
      {t:'boton', texto: 'Quiero volver'},
      {t:'p', html: 'Estamos a punto de cumplir un año y nos encantaría que empezaras el siguiente con nosotros.'},
      {t:'firma', html: 'Un abrazo,<br>' + esc_(c.firma)}
    ];
  } else {   // leads
    c.asunto = 'Papá Noel se adelanta: paga 1 mes y entrena 3';
    c.preheader = 'Solo ' + PROMO_PLAZAS + ' plazas, hasta el ' + PROMO_HASTA + '.';
    c.bloques = [
      {t:'img', src: PROMO_MEDIA + 'navidad-clase.gif', alt: 'Una clase en CODEK Training', ancho: 504},
      {t:'h', html: 'Paga 1 mes.<br>Entrena 3.'},
      {t:'p', html: esc_(saludo)},
      {t:'p', html: 'Hace unos meses te interesaste por CODEK Training. Este diciembre te lo ponemos fácil: ' +
                    'si te apuntas antes del ' + PROMO_HASTA + ', <strong>pagas un mes y entrenas tres</strong>.'},
      oferta,
      {t:'lista', items: ['Entrenamiento funcional en grupo, siempre con entrenador',
                          'Vengas del nivel que vengas: adaptamos cada ejercicio a ti',
                          'De lunes a viernes de 8:00 a 21:00 y sábados por la mañana']},
      {t:'p', html: 'Apuntarte es un minuto: eliges el día y la hora en que empiezas y te escribimos para darte la bienvenida.'},
      {t:'boton', texto: 'Apuntarme al 3x1'},
      {t:'p', html: 'Estamos en la Calle de la Metalurgia 8 (posterior), en Alcobendas, con aparcamiento fácil.'},
      {t:'firma', html: esc_(c.firma)}
    ];
  }
  return c;
}

// ---- Envío por tandas desde la pestaña "Promo envíos" ----
// Se salta: filas ya enviadas, emails que ya recibieron la promo en otra fila, bajas, emails no
// válidos y filas con algo en "revisar" (salvo "ok" o "sí"). Escribe "no" en revisar para quitar a alguien.
function datosPromo_(){
  var libro = SpreadsheetApp.openById(SHEET_ID), s = libro.getSheetByName(PROMO_HOJA_ENV);
  if(!s) throw new Error('No existe la pestaña ' + PROMO_HOJA_ENV);
  var v = s.getDataRange().getValues(), cab = v[0].map(function(x){ return String(x).trim(); });
  var col = {n: cab.indexOf('nombre'), e: cab.indexOf('email'), g: cab.indexOf('grupo'), r: cab.indexOf('revisar'), env: cab.indexOf('enviado'), t: cab.indexOf('tanda'), cod: cab.indexOf('codigo')};
  if(col.e < 0 || col.g < 0 || col.env < 0) throw new Error('Faltan columnas email, grupo o enviado en ' + PROMO_HOJA_ENV);
  var b = libro.getSheetByName(PROMO_HOJA_BAJAS), bajas = {};
  if(!b){ b = libro.insertSheet(PROMO_HOJA_BAJAS); b.getRange(1, 1).setValue('email').setFontWeight('bold'); }
  b.getDataRange().getValues().forEach(function(r){ var e = String(r[0]).trim().toLowerCase(); if(e.indexOf('@') > 0) bajas[e] = 1; });
  var yaEnviados = {};
  for(var i = 1; i < v.length; i++) if(String(v[i][col.env]).trim() !== '') yaEnviados[String(v[i][col.e]).trim().toLowerCase()] = 1;
  return {s: s, v: v, col: col, bajas: bajas, yaEnviados: yaEnviados};
}

function estadoFilaPromo_(d, i){
  var r = d.v[i], c = d.col, email = String(r[c.e]).trim().toLowerCase();
  var rev = c.r >= 0 ? String(r[c.r]).trim() : '';
  if(String(r[c.env]).trim() !== '') return 'enviado';
  if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email) || /\.con$/i.test(email)) return 'email no válido';
  if(d.bajas[email]) return 'baja';
  if(d.yaEnviados[email]) return 'repetido';
  if(/^no\b/i.test(rev)) return 'quitado (no)';
  if(rev && !/^(ok|s[ií])$/i.test(rev)) return 'por revisar';
  return 'pendiente';
}

function resumenPromo_(){
  var d = datosPromo_(), t = {};
  for(var i = 1; i < d.v.length; i++){
    var g = String(d.v[i][d.col.g]).trim(); if(!g) continue;
    var e = estadoFilaPromo_(d, i);
    t[g] = t[g] || {}; t[g][e] = (t[g][e] || 0) + 1;
  }
  return Object.keys(t).map(function(g){
    var sig = siguienteTandaPromo_(d, g), txt = '';
    if(sig !== null){
      var quien = [];
      for(var i = 1; i < d.v.length; i++){
        if(String(d.v[i][d.col.g]).trim() === g && tandaFila_(d, i) === sig && estadoFilaPromo_(d, i) === 'pendiente')
          quien.push(String(d.v[i][d.col.n]).trim() + ' <' + String(d.v[i][d.col.e]).trim() + '>');
      }
      txt = '\n  Siguiente tanda (' + sig + '): ' + quien.join(', ');
    }
    return g + ': ' + Object.keys(t[g]).map(function(k){ return k + ' ' + t[g][k]; }).join(' · ') + txt;
  }).join('\n') + '\nCuota de correos que queda hoy: ' + MailApp.getRemainingDailyQuota() +
  (PROMO_ENVIO_PERMITIDO ? '' : '\n(El envío está BLOQUEADO: PROMO_ENVIO_PERMITIDO = false)');
}

// Tanda de una fila (columna "tanda"); null si no tiene.
function tandaFila_(d, i){
  if(d.col.t < 0) return null;
  var x = String(d.v[i][d.col.t]).trim();
  return x === '' || isNaN(+x) ? null : +x;
}
// La tanda más baja que aún tiene pendientes en ese grupo (null si el grupo no usa tandas).
function siguienteTandaPromo_(d, grupo){
  var min = null;
  for(var i = 1; i < d.v.length; i++){
    if(String(d.v[i][d.col.g]).trim() !== grupo || estadoFilaPromo_(d, i) !== 'pendiente') continue;
    var t = tandaFila_(d, i);
    if(t !== null && (min === null || t < min)) min = t;
  }
  return min;
}

function enviarLotePromo_(grupo){
  if(!PROMO_ENVIO_PERMITIDO){
    Logger.log('No se ha mandado nada: el envío está bloqueado (PROMO_ENVIO_PERMITIDO = false).');
    return;
  }
  var d = datosPromo_(), cuota = MailApp.getRemainingDailyQuota(), t0 = Date.now();
  var hechos = 0, quedan = 0, errores = 0;
  var tanda = siguienteTandaPromo_(d, grupo);   // si el grupo tiene tandas, solo se manda la siguiente
  for(var i = 1; i < d.v.length; i++){
    if(String(d.v[i][d.col.g]).trim() !== grupo || estadoFilaPromo_(d, i) !== 'pendiente') continue;
    if(tanda !== null && tandaFila_(d, i) !== tanda) continue;
    if(hechos >= PROMO_LOTE || cuota <= 0 || Date.now() - t0 > MAX_MINUTOS * 60000){ quedan++; continue; }
    var email = String(d.v[i][d.col.e]).trim();
    try{
      var cod = d.col.cod >= 0 ? String(d.v[i][d.col.cod]).trim() : '';
      if(!cod && d.col.cod >= 0){ cod = codigoPromoNuevo_(); d.s.getRange(i + 1, d.col.cod + 1).setValue(cod); }
      mandarPromo_(email, correoPromo_(grupo, d.col.n >= 0 ? d.v[i][d.col.n] : '', cod));
      d.s.getRange(i + 1, d.col.env + 1).setValue(new Date());
      d.yaEnviados[email.toLowerCase()] = 1;
      hechos++; cuota--;
    }catch(err){
      errores++;
      Logger.log('No se pudo mandar a ' + email + ': ' + err);
      if(d.col.r >= 0) d.s.getRange(i + 1, d.col.r + 1).setValue('error al enviar: ' + String(err).slice(0, 80));
    }
  }
  Logger.log('Promo ' + grupo + (tanda !== null ? ' (tanda ' + tanda + ')' : '') + ': enviados ' + hechos + (quedan ? ' · quedan ' + quedan + ' (ejecútala otra vez para la siguiente tanda)' : ' · no queda ninguno') +
             (errores ? ' · errores: ' + errores : '') + ' · cuota que queda hoy: ' + cuota);
}

// Código personal de 8 letras/números (sin 0/O/1/I para que no se confundan).
function codigoPromoNuevo_(){
  var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = '';
  for(var k = 0; k < 8; k++) c += a.charAt(Math.floor(Math.random() * a.length));
  return c;
}

function mandarPromo_(para, c){
  MailApp.sendEmail({to: para, subject: c.asunto, htmlBody: htmlPromo_(c), body: textoPromo_(c), name: REMITENTE});
}

function htmlPromo_(c){
  var td = 'padding:0 28px;color:#222;font-size:16px;line-height:1.55';
  var h = '<div style="margin:0;padding:24px 12px;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0">' + esc_(c.preheader) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">' +
    '<tr><td style="background:#141414;padding:22px;text-align:center">' +
    '<img src="' + LOGO + '" alt="CODEK Training" width="110" style="display:inline-block;width:110px;height:auto"></td></tr>' +
    '<tr><td style="padding-top:24px"></td></tr>';
  (c.bloques || []).forEach(function(b){
    var x = '';
    if(b.t === 'p')      x = '<p style="margin:0 0 16px">' + b.html + '</p>';
    if(b.t === 'firma')  x = '<p style="margin:8px 0 24px">' + b.html + '</p>';
    if(b.t === 'ps')     x = '<p style="margin:0 0 24px;font-size:14px;color:#666">' + b.html + '</p>';
    if(b.t === 'h')      x = '<p style="margin:0 0 18px;font-size:34px;line-height:1.05;font-weight:900;color:#141414;text-align:center">' + b.html + '</p>';
    if(b.t === 'lista')  x = '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px">' + b.items.map(function(i){
                               return '<tr><td style="vertical-align:top;padding:2px 10px 6px 0;color:#b23a3a;font-weight:bold">✓</td><td style="padding:2px 0 6px;font-size:15px">' + esc_(i) + '</td></tr>'; }).join('') + '</table>';
    if(b.t === 'img')    x = '<p style="margin:0 0 20px"><a href="' + esc_(c.url) + '"><img src="' + esc_(b.src) + '" alt="' + esc_(b.alt) + '" width="' + b.ancho +
                             '" style="display:block;width:100%;max-width:' + b.ancho + 'px;height:auto;border-radius:8px;border:0"></a></p>';
    if(b.t === 'boton')  x = '<p style="margin:8px 0 24px;text-align:center"><a href="' + esc_(c.url) + '" style="display:inline-block;background:#b23a3a;color:#ffffff;text-decoration:none;font-weight:bold;font-size:17px;padding:15px 32px;border-radius:8px">' + esc_(b.texto) + '</a></p>';
    if(b.t === 'oferta') x = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;background:#141414;border-radius:10px">' +
                             '<tr><td style="padding:18px 16px 6px;text-align:center;color:#bbbbbb;font-size:12px;letter-spacing:2px;text-transform:uppercase">Tarifa 3 clases + 1 rack</td></tr>' +
                             '<tr><td style="padding:0 16px;text-align:center;color:#ffffff;font-size:44px;font-weight:900;line-height:1.1">95 €</td></tr>' +
                             '<tr><td style="padding:2px 16px 14px;text-align:center;color:#dddddd;font-size:15px">y entrenas <strong style="color:#ffffff">3 meses</strong> · <s style="color:#999">285 €</s></td></tr>' +
                             '<tr><td style="padding:0 16px 18px;text-align:center;color:#f0a090;font-size:13px">Solo ' + PROMO_PLAZAS + ' plazas · hasta el ' + PROMO_HASTA + '</td></tr></table>';
    h += '<tr><td style="' + td + '">' + x + '</td></tr>';
  });
  h += '<tr><td style="padding:14px 28px;background:#fafafa;color:#999;font-size:12px;line-height:1.5;border-top:1px solid #eee">' +
       'CODEK Training · Calle de la Metalurgia 8 (posterior), 28108 Alcobendas<br>' +
       'Te escribimos porque en algún momento nos dejaste tus datos. ' +
       '<a href="' + esc_(c.baja) + '" style="color:#999">No quiero recibir más correos</a></td></tr>';
  return h + '</table></div>';
}

function textoPromo_(c){
  var quitar = function(t){ return String(t).replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'); };
  var t = [];
  (c.bloques || []).forEach(function(b){
    if(b.t === 'p' || b.t === 'firma' || b.t === 'ps' || b.t === 'h') t.push(quitar(b.html));
    if(b.t === 'lista')  t.push(b.items.map(function(i){ return '- ' + i; }).join('\n'));
    if(b.t === 'oferta') t.push('Tarifa 3 clases + 1 rack: 95 € y entrenas 3 meses. Solo ' + PROMO_PLAZAS + ' plazas, hasta el ' + PROMO_HASTA + '.');
    if(b.t === 'boton')  t.push(b.texto + ': ' + c.url);
  });
  t.push('CODEK Training · Calle de la Metalurgia 8 (posterior), 28108 Alcobendas\nNo quiero recibir más correos: escribe a codek@codektr.com con el asunto "Baja".');
  return t.join('\n\n');
}

// ============================================================
//   GENÉRICO (sirve para cualquier otro correo a clientes)
// ============================================================
// c = {asunto, saludo, parrafos:[html], boton:{texto,url}, nota, firma, url}
function mandarCorreo_(para, c){
  MailApp.sendEmail({to: para, subject: c.asunto, htmlBody: htmlCorreo_(c), body: textoCorreo_(c), name: REMITENTE});
}

function esc_(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(x){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]; }); }

function htmlCorreo_(c){
  var p = function(html, estilo){ return '<p style="margin:0 0 16px;' + (estilo || '') + '">' + html + '</p>'; };
  var h = '<div style="margin:0;padding:24px 12px;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">' +
    '<tr><td style="background:#141414;padding:22px;text-align:center">' +
    '<img src="' + LOGO + '" alt="CODEK Training" width="110" style="display:inline-block;width:110px;height:auto"></td></tr>' +
    '<tr><td style="padding:28px 28px 8px;color:#222;font-size:16px;line-height:1.55">' +
    p(esc_(c.saludo)) + (c.parrafos || []).map(function(x){ return p(x); }).join('');
  if(c.boton){
    h += '<p style="margin:8px 0 24px;text-align:center"><a href="' + esc_(c.boton.url) + '" style="display:inline-block;background:#b23a3a;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 30px;border-radius:8px">' + esc_(c.boton.texto) + '</a></p>';
  }
  if(c.nota) h += p(esc_(c.nota), 'font-size:14px;color:#666');
  h += p('¡Muchas gracias!', 'margin-bottom:4px') + p(esc_(c.firma), 'margin-bottom:24px') + '</td></tr>';
  if(c.url){
    h += '<tr><td style="padding:14px 28px;background:#fafafa;color:#999;font-size:12px;line-height:1.5;border-top:1px solid #eee">' +
      'Si el botón no funciona, copia este enlace en el navegador:<br><a href="' + esc_(c.url) + '" style="color:#b23a3a">' + esc_(c.url) + '</a></td></tr>';
  }
  return h + '</table></div>';
}

function textoCorreo_(c){
  var quitar = function(t){ return String(t).replace(/<[^>]+>/g, ''); };
  return [c.saludo].concat((c.parrafos || []).map(quitar))
    .concat(c.boton ? [c.boton.texto + ': ' + c.boton.url] : [])
    .concat(c.nota ? [c.nota] : []).concat(['¡Muchas gracias!\n' + c.firma]).join('\n\n');
}
