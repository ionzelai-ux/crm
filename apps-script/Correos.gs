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
