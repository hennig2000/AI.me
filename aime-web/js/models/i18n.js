/**
 * Os textos da interface nos cinco idiomas. `data-i18n` preenche o texto e
 * `data-i18n-label` o aria-label; sem tradução, vale o português e depois a chave.
 */

export const LANGUAGES = Object.freeze([
  { code: 'pt', endonym: 'Português', flag: 'BR', short: 'PT' },
  { code: 'en', endonym: 'English', flag: 'GB', short: 'EN' },
  { code: 'de', endonym: 'Deutsch', flag: 'DE', short: 'DE' },
  { code: 'es', endonym: 'Español', flag: 'ES', short: 'ES' },
  { code: 'zh', endonym: '中文', flag: 'CN', short: '中文' },
]);

export const DEFAULT_LANGUAGE = 'pt';
const FALLBACK_LANGUAGE = 'pt';

// --------------------------------------------------------------------------
// Textos, na ordem das telas que os usam
// --------------------------------------------------------------------------

export const STRINGS = {
  // -- barra de idiomas ------------------------------------------------------
  lang_hint: { pt: 'Idioma', en: 'Language', de: 'Sprache', es: 'Idioma', zh: '语言' },

  // -- repouso (tela de atração) ---------------------------------------------
  idle_headline: {
    pt: 'Leve Blumenau na sua foto',
    en: 'Take Blumenau home in your photo',
    de: 'Nimm Blumenau auf deinem Foto mit',
    es: 'Llévate Blumenau en tu foto',
    zh: '把布卢梅瑙装进你的照片',
  },
  // Os três passos desenhados no repouso: curtos, para caber em duas linhas sob o desenho.
  idle_step_choose: {
    pt: 'Toque e escolha o lugar',
    en: 'Tap and pick a place',
    de: 'Tippen und Ort wählen',
    es: 'Toca y elige el lugar',
    zh: '点击，选择地点',
  },
  idle_step_pose: {
    pt: 'Posicione-se e sorria',
    en: 'Strike a pose and smile',
    de: 'Hinstellen und lächeln',
    es: 'Colócate y sonríe',
    zh: '站好位置，微笑',
  },
  idle_step_souvenir: {
    pt: 'Receba seu souvenir feito por IA',
    en: 'Get your AI-made souvenir',
    de: 'Dein KI-Souvenir aufs Handy',
    es: 'Recibe tu recuerdo hecho con IA',
    zh: '领取 AI 制作的纪念照',
  },
  idle_cta: {
    pt: 'Toque para começar',
    en: 'Tap to start',
    de: 'Zum Starten tippen',
    es: 'Toca para empezar',
    zh: '点击屏幕开始',
  },

  // -- escolha do cenário ----------------------------------------------------
  scene_title: {
    pt: 'Escolha o cenário', en: 'Choose the setting', de: 'Wähle den Schauplatz',
    es: 'Elige el escenario', zh: '选择场景',
  },
  scene_hint: {
    pt: 'Toque em um cartão', en: 'Tap a card', de: 'Tippe auf eine Karte',
    es: 'Toca una tarjeta', zh: '点击一张卡片',
  },
  scene_prefeitura_name: {
    pt: 'Prefeitura de Blumenau', en: 'Blumenau City Hall', de: 'Rathaus Blumenau',
    es: 'Municipalidad de Blumenau', zh: '布卢梅瑙市政厅',
  },
  // Traduz-se a palavra genérica e mantém-se o nome próprio; o chinês traduz também o
  // nome. A legenda do souvenir usa os mesmos nomes (prototipo/api/models/points.py).
  scene_rua_xv_name: {
    pt: 'Rua XV de Novembro', en: 'XV de Novembro Street', de: 'Straße XV de Novembro',
    es: 'Calle XV de Novembro', zh: '十一月十五日街',
  },

  // -- contagem regressiva e captura -----------------------------------------
  countdown_ready: { pt: 'Prepare-se!', en: 'Get ready!', de: 'Mach dich bereit!', es: '¡Prepárate!', zh: '准备好' },
  countdown_smile: { pt: 'Sorria!', en: 'Smile!', de: 'Bitte lächeln!', es: '¡Sonríe!', zh: '笑一个' },
  countdown_frame_hint: {
    pt: 'Fique dentro da moldura', en: 'Stay inside the frame', de: 'Bleib im Rahmen',
    es: 'Quédate dentro del marco', zh: '请站在取景框内',
  },

  // -- revisão ---------------------------------------------------------------
  confirm_title: {
    pt: 'Gostou da foto?', en: 'Do you like the photo?', de: 'Gefällt dir das Foto?',
    es: '¿Te gusta la foto?', zh: '喜欢这张照片吗？',
  },
  confirm_hint: {
    pt: 'Se não gostou, tire de novo: só a foto escolhida vira arte',
    en: 'If not, take it again: only the chosen photo becomes art',
    de: 'Wenn nicht, mach es noch einmal: nur das gewählte Foto wird zum Bild',
    es: 'Si no, sácala de nuevo: solo la foto elegida se convierte en arte',
    zh: '不满意可以重拍：只有选中的照片会生成作品',
  },
  review_title: {
    pt: 'Sua arte está sendo criada', en: 'Your artwork is being created',
    de: 'Dein Bild wird gestaltet', es: 'Tu obra se está creando', zh: '正在生成你的作品',
  },
  review_hint: {
    pt: 'Não precisa esperar aqui: ela chega no seu celular',
    en: 'No need to wait here: it arrives on your phone',
    de: 'Kein Warten nötig: es kommt aufs Handy',
    es: 'No hace falta esperar: llega a tu celular',
    zh: '无需等待，作品会发送到你的手机',
  },
  photos_label: { pt: 'Fotos', en: 'Photos', de: 'Fotos', es: 'Fotos', zh: '照片' },
  limit_reached: {
    pt: 'Limite de fotos desta sessão', en: 'Photo limit for this session',
    de: 'Fotolimit dieser Sitzung', es: 'Límite de fotos de esta sesión', zh: '本次拍摄已达上限',
  },
  status_processing: { pt: 'Criando', en: 'Creating', de: 'Wird erstellt', es: 'Creando', zh: '生成中' },
  status_ready: { pt: 'Pronta', en: 'Ready', de: 'Fertig', es: 'Lista', zh: '已完成' },
  status_failed: { pt: 'Falhou', en: 'Failed', de: 'Fehlgeschlagen', es: 'Falló', zh: '失败' },

  // -- tela final ------------------------------------------------------------
  finish_title: {
    pt: 'Pegue suas fotos no celular', en: 'Get your photos on your phone',
    de: 'Hol dir deine Fotos aufs Handy', es: 'Recibe tus fotos en el celular', zh: '用手机取回你的照片',
  },
  finish_scan: {
    pt: 'Aponte a câmera do celular para o código',
    en: 'Point your phone camera at the code',
    de: 'Richte die Handykamera auf den Code',
    es: 'Apunta la cámara del celular al código',
    zh: '用手机相机对准二维码',
  },
  finish_qr_label: {
    pt: 'QR Code para abrir suas fotos', en: 'QR code to open your photos',
    de: 'QR-Code zum Öffnen deiner Fotos', es: 'Código QR para abrir tus fotos', zh: '打开照片的二维码',
  },
  finish_code_label: {
    pt: 'Código de acesso', en: 'Access code', de: 'Zugangscode', es: 'Código de acceso', zh: '访问码',
  },
  finish_code_hint: {
    pt: 'Digite este código na página', en: 'Type this code on the page',
    de: 'Gib diesen Code auf der Seite ein', es: 'Escribe este código en la página', zh: '在网页上输入此访问码',
  },
  finish_delivered: {
    pt: 'Celular conectado! Quem mais quiser a foto, também pode escanear.',
    en: 'Phone connected! Anyone else who wants the photo can scan too.',
    de: 'Handy verbunden! Wer das Foto auch möchte, kann ebenfalls scannen.',
    es: '¡Celular conectado! Quien más quiera la foto, también puede escanear.',
    zh: '手机已连接！其他人也可以扫码领取照片。',
  },
  finish_timer: {
    pt: 'Volta ao início em {t}', en: 'Back to start in {t}', de: 'Zurück zum Start in {t}',
    es: 'Vuelve al inicio en {t}', zh: '{t} 后返回首页',
  },
  finish_confirm: {
    pt: 'Já salvou a foto no seu celular? Depois de encerrar, o código sai desta tela e não será possível pegar a foto de novo.',
    en: "Have you saved the photo on your phone? Once you finish, the code leaves this screen and you won't be able to get the photo again.",
    de: 'Hast du das Foto auf deinem Handy gespeichert? Nach dem Beenden verschwindet der Code von diesem Bildschirm, und du kannst das Foto nicht mehr abrufen.',
    es: '¿Ya guardaste la foto en tu celular? Al terminar, el código desaparece de esta pantalla y no podrás recuperar la foto.',
    zh: '照片已经保存到手机了吗？结束后，访问码将从屏幕上消失，你将无法再次获取照片。',
  },
  finish_valid: {
    pt: 'Válido por 30 minutos', en: 'Valid for 30 minutes', de: '30 Minuten gültig',
    es: 'Válido por 30 minutos', zh: '有效期 30 分钟',
  },

  // -- página do celular (phone/index.html) -----------------------------------
  phone_title: { pt: 'Suas fotos', en: 'Your photos', de: 'Deine Fotos', es: 'Tus fotos', zh: '你的照片' },
  phone_code_hint: {
    pt: 'Digite aqui o código que aparece no totem', en: 'Enter the code shown on the kiosk screen',
    de: 'Gib hier den Code ein, der am Terminal steht', es: 'Escribe aquí el código que aparece en el tótem',
    zh: '在此输入终端上显示的访问码',
  },
  phone_code_submit: {
    pt: 'Confirmar', en: 'Confirm', de: 'Bestätigen', es: 'Confirmar', zh: '确认',
  },
  phone_code_wrong: {
    pt: 'Código incorreto. Confira o código mostrado no totem.',
    en: 'Incorrect code. Check the code shown on the kiosk screen.',
    de: 'Falscher Code. Vergleiche mit dem Code am Terminal.',
    es: 'Código incorrecto. Revisa el código que aparece en el tótem.',
    zh: '访问码错误。请核对终端上显示的访问码。',
  },
  phone_code_locked: {
    pt: 'Muitas tentativas erradas: por segurança, este código foi bloqueado. Se alguém do seu grupo já tem a foto, peça para compartilhar com você.',
    en: 'Too many wrong attempts: this code was locked for security. If someone in your group already has the photo, ask them to share it with you.',
    de: 'Zu viele falsche Versuche: Der Code wurde aus Sicherheitsgründen gesperrt. Wenn jemand aus deiner Gruppe das Foto schon hat, bitte die Person, es mit dir zu teilen.',
    es: 'Demasiados intentos fallidos: por seguridad, este código se bloqueó. Si alguien de tu grupo ya tiene la foto, pídele que te la comparta.',
    zh: '错误次数过多，此访问码已被锁定。如果同伴已拿到照片，请让他们分享给你。',
  },
  phone_full: {
    pt: 'Esta foto já foi aberta em 15 celulares. Peça para alguém do grupo compartilhar com você.',
    en: 'This photo has already been opened on 15 phones. Ask someone in your group to share it.',
    de: 'Dieses Foto wurde schon auf 15 Handys geöffnet. Bitte jemanden aus der Gruppe, es zu teilen.',
    es: 'Esta foto ya se abrió en 15 celulares. Pide a alguien del grupo que te la comparta.',
    zh: '这张照片已在 15 部手机上打开。请让同伴分享给你。',
  },
  phone_waiting_title: {
    pt: 'Preparando suas fotos', en: 'Getting your photos ready',
    de: 'Deine Fotos werden vorbereitet', es: 'Preparando tus fotos', zh: '正在准备你的照片',
  },
  phone_download: { pt: 'Baixar', en: 'Download', de: 'Herunterladen', es: 'Descargar', zh: '下载' },
  phone_share: {
    pt: 'Salvar ou compartilhar', en: 'Save or share', de: 'Speichern oder teilen',
    es: 'Guardar o compartir', zh: '保存或分享',
  },
  phone_session_expired: {
    pt: 'Esta sessão expirou. Volte ao totem para começar outra.',
    en: 'This session has expired. Go back to the kiosk to start another.',
    de: 'Diese Sitzung ist abgelaufen. Starte am Terminal eine neue.',
    es: 'Esta sesión caducó. Vuelve al tótem para iniciar otra.',
    zh: '此会话已过期。请返回终端开始新的会话。',
  },
  phone_thanks: {
    pt: 'Obrigado pela visita!', en: 'Thanks for visiting!', de: 'Danke für deinen Besuch!',
    es: '¡Gracias por tu visita!', zh: '感谢你的光临！',
  },
  rating_title: {
    pt: 'O que achou do AI.me?', en: 'How did you like AI.me?', de: 'Wie hat dir AI.me gefallen?',
    es: '¿Qué te pareció AI.me?', zh: '你觉得 AI.me 怎么样？',
  },
  rating_stars: {
    pt: 'Nota de 1 a 5 estrelas', en: 'Rating from 1 to 5 stars', de: 'Bewertung von 1 bis 5 Sternen',
    es: 'Nota de 1 a 5 estrellas', zh: '1 到 5 星评分',
  },
  rating_comment: {
    pt: 'Comentário (opcional)', en: 'Comment (optional)', de: 'Kommentar (optional)',
    es: 'Comentario (opcional)', zh: '评论（选填）',
  },
  rating_privacy: {
    pt: 'A avaliação é anônima: não escreva seu nome, telefone ou e-mail.',
    en: 'Your rating is anonymous: please do not write your name, phone or e-mail.',
    de: 'Die Bewertung ist anonym: Schreib bitte keinen Namen, keine Telefonnummer und keine E-Mail.',
    es: 'La valoración es anónima: no escribas tu nombre, teléfono ni correo.',
    zh: '评价是匿名的：请勿填写姓名、电话或邮箱。',
  },
  rating_send: { pt: 'Enviar avaliação', en: 'Send rating', de: 'Bewertung senden', es: 'Enviar valoración', zh: '提交评价' },
  rating_thanks: {
    pt: 'Obrigado pela avaliação!', en: 'Thanks for your rating!', de: 'Danke für deine Bewertung!',
    es: '¡Gracias por tu valoración!', zh: '感谢你的评价！',
  },
  rating_error: {
    pt: 'Não foi possível enviar. Tente de novo.', en: "Couldn't send it. Please try again.",
    de: 'Senden fehlgeschlagen. Versuch es noch einmal.', es: 'No se pudo enviar. Inténtalo de nuevo.',
    zh: '提交失败，请重试。',
  },

  // -- aviso de privacidade (LGPD) -----------------------------------------
  // Quem mudar este texto muda também CONSENT_VERSION, em settings.js.
  // A primeira camada: o essencial, em três frases.
  consent_title: {
    pt: 'Antes da foto', en: 'Before the photo', de: 'Vor dem Foto', es: 'Antes de la foto', zh: '拍照之前',
  },
  consent_short_where: {
    pt: 'Sua foto vai ao Google Gemini, uma IA fora do Brasil, só para criar o seu souvenir.',
    en: 'Your photo goes to Google Gemini, an AI service outside Brazil, only to create your souvenir.',
    de: 'Dein Foto geht an Google Gemini, einen KI-Dienst außerhalb Brasiliens, nur um dein Souvenir zu erstellen.',
    es: 'Tu foto va a Google Gemini, un servicio de IA fuera de Brasil, solo para crear tu recuerdo.',
    zh: '你的照片会发送到巴西境外的 AI 服务谷歌 Gemini，仅用于制作纪念照。',
  },
  consent_short_time: {
    pt: 'O souvenir é seu: é só salvar no celular. No nosso servidor, a foto original é apagada assim que o souvenir fica pronto, e o souvenir, em até {hours} horas.',
    en: 'The souvenir is yours: just save it on your phone. On our server, the original photo is deleted as soon as the souvenir is ready, and the souvenir within {hours} hours.',
    de: 'Das Souvenir gehört dir: Speichere es einfach auf deinem Handy. Auf unserem Server wird das Originalfoto gelöscht, sobald das Souvenir fertig ist, und das Souvenir nach höchstens {hours} Stunden.',
    es: 'El recuerdo es tuyo: solo guárdalo en tu celular. En nuestro servidor, la foto original se borra en cuanto el recuerdo está listo, y el recuerdo, en un máximo de {hours} horas.',
    zh: '纪念照归你所有，保存到手机即可。在我们的服务器上，原始照片会在纪念照生成后立即删除，纪念照最多保留 {hours} 小时。',
  },
  consent_short_data: {
    pt: 'Sem cadastro: nada de nome, e-mail ou telefone.',
    en: 'No sign-up: no name, e-mail or phone number needed.',
    de: 'Keine Anmeldung: kein Name, keine E-Mail, keine Telefonnummer.',
    es: 'Sin registro: nada de nombre, correo ni teléfono.',
    zh: '无需注册：我们不会询问你的姓名、邮箱或电话。',
  },
  consent_more: {
    pt: 'Saiba mais sobre a privacidade', en: 'More about privacy', de: 'Mehr zum Datenschutz',
    es: 'Más sobre la privacidad', zh: '了解隐私详情',
  },

  // A segunda camada, aberta por "Saiba mais": o que o art. 9º da LGPD pede.
  consent_details_title: {
    pt: 'Sua privacidade', en: 'Your privacy', de: 'Dein Datenschutz', es: 'Tu privacidad', zh: '你的隐私',
  },
  consent_lead: {
    pt: 'Pela Lei Geral de Proteção de Dados (LGPD), precisamos da sua autorização.',
    en: "Under Brazil's data protection law (LGPD), we need your permission.",
    de: 'Nach dem brasilianischen Datenschutzgesetz (LGPD) brauchen wir deine Zustimmung.',
    es: 'Según la ley brasileña de protección de datos (LGPD), necesitamos tu autorización.',
    zh: '根据巴西《个人数据保护法》（LGPD），我们需要你的同意。',
  },
  consent_purpose_label: { pt: 'Para quê:', en: 'What for:', de: 'Wozu:', es: 'Para qué:', zh: '用途：' },
  consent_purpose: {
    pt: 'a foto serve só para criar o seu souvenir.',
    en: 'the photo is used only to create your souvenir.',
    de: 'das Foto dient nur dazu, dein Souvenir zu erstellen.',
    es: 'la foto solo sirve para crear tu recuerdo.',
    zh: '照片只用于制作你的纪念照。',
  },
  consent_basis_label: { pt: 'Base legal:', en: 'Legal basis:', de: 'Rechtsgrundlage:', es: 'Base legal:', zh: '法律依据：' },
  consent_basis: {
    pt: 'o seu consentimento, dado ao tocar em Concordo (LGPD, art. 7º, I). Sem ele, nenhuma foto é tirada.',
    en: 'your consent, given by tapping I agree (LGPD, art. 7, I). Without it, no photo is taken.',
    de: 'deine Einwilligung, die du mit „Ich stimme zu“ gibst (LGPD, Art. 7, I). Ohne sie wird kein Foto gemacht.',
    es: 'tu consentimiento, dado al tocar Acepto (LGPD, art. 7, I). Sin él, no se toma ninguna foto.',
    zh: '你点击“同意”时给予的同意（LGPD 第 7 条第 I 款）。未经同意，不会拍摄任何照片。',
  },
  consent_where_label: { pt: 'Para onde vai:', en: 'Where it goes:', de: 'Wohin:', es: 'Adónde va:', zh: '去向：' },
  consent_where: {
    pt: 'para o Google Gemini, um serviço de IA que processa a imagem fora do Brasil e não a usa para treinar modelos; o Google pode guardar uma cópia por tempo limitado, só para detectar abusos.',
    en: 'to Google Gemini, an AI service that processes the image outside Brazil and does not use it to train models; Google may keep a copy for a limited time, only to detect abuse.',
    de: 'an Google Gemini, einen KI-Dienst, der das Bild außerhalb Brasiliens verarbeitet und es nicht zum Trainieren von Modellen nutzt; Google kann eine Kopie für begrenzte Zeit aufbewahren, nur um Missbrauch zu erkennen.',
    es: 'a Google Gemini, un servicio de IA que procesa la imagen fuera de Brasil y no la usa para entrenar modelos; Google puede guardar una copia por un tiempo limitado, solo para detectar abusos.',
    zh: '发送到谷歌 Gemini（一项 AI 服务），在巴西境外处理，不会用于训练模型；谷歌可能会在有限时间内保留副本，仅用于检测滥用行为。',
  },
  consent_time_label: {
    pt: 'Por quanto tempo:', en: 'For how long:', de: 'Wie lange:', es: 'Por cuánto tiempo:', zh: '保存期限：',
  },
  consent_time: {
    pt: 'a foto original é apagada do nosso servidor assim que o souvenir fica pronto. O souvenir que você salvar no celular é seu; a cópia no servidor, e o link do QR Code, duram até {hours} horas.',
    en: 'the original photo is deleted from our server as soon as the souvenir is ready. The souvenir you save on your phone is yours; the copy on the server, and the QR code link, last up to {hours} hours.',
    de: 'das Originalfoto wird von unserem Server gelöscht, sobald das Souvenir fertig ist. Das Souvenir, das du auf deinem Handy speicherst, gehört dir; die Kopie auf dem Server und der Link des QR-Codes bleiben höchstens {hours} Stunden.',
    es: 'la foto original se borra de nuestro servidor en cuanto el recuerdo está listo. El recuerdo que guardes en tu celular es tuyo; la copia en el servidor, y el enlace del código QR, duran hasta {hours} horas.',
    zh: '纪念照生成后，原始照片会立即从我们的服务器上删除。你保存到手机里的纪念照归你所有；服务器上的副本和二维码链接最多保留 {hours} 小时。',
  },
  consent_data_label: {
    pt: 'Sem cadastro:', en: 'No sign-up:', de: 'Keine Anmeldung:', es: 'Sin registro:', zh: '无需注册：',
  },
  consent_data: {
    pt: 'não pedimos nome, e-mail nem telefone, e a foto não é usada para identificar ninguém.',
    en: "we don't ask for your name, e-mail or phone number, and the photo is not used to identify anyone.",
    de: 'wir fragen nicht nach Name, E-Mail oder Telefonnummer, und das Foto wird nicht genutzt, um jemanden zu identifizieren.',
    es: 'no pedimos nombre, correo ni teléfono, y la foto no se usa para identificar a nadie.',
    zh: '我们不会询问你的姓名、邮箱或电话，照片也不会用于识别任何人。',
  },
  consent_who_label: { pt: 'Responsável:', en: 'Data controller:', de: 'Verantwortlich:', es: 'Responsable:', zh: '负责人：' },
  consent_who: {
    pt: '{who}. Para exercer os seus direitos (LGPD, art. 18), como pedir a exclusão antes do prazo, fale com quem cuida do totem.',
    en: '{who}. To exercise your rights (LGPD, art. 18), such as having it deleted sooner, talk to the person looking after the kiosk.',
    de: '{who}. Um deine Rechte auszuüben (LGPD, Art. 18), etwa eine frühere Löschung, wende dich an die Betreuung des Terminals.',
    es: '{who}. Para ejercer tus derechos (LGPD, art. 18), como pedir que se borre antes, habla con la persona a cargo del tótem.',
    zh: '{who}。如需行使你的权利（LGPD 第 18 条），例如提前删除，请联系现场工作人员。',
  },
  consent_confirm: {
    pt: 'Ao tocar em Concordo, você confirma que tem 18 anos ou mais e que todo mundo na foto está de acordo.',
    en: 'By tapping I agree, you confirm that you are 18 or older and that everyone in the photo agrees.',
    de: 'Mit „Ich stimme zu“ bestätigst du, dass du mindestens 18 Jahre alt bist und alle auf dem Foto einverstanden sind.',
    es: 'Al tocar Acepto, confirmas que tienes 18 años o más y que todas las personas de la foto están de acuerdo.',
    zh: '点击“同意”即表示你已年满 18 岁，且照片中的每个人都同意。',
  },

  // -- botões ----------------------------------------------------------------
  btn_consent_yes: { pt: 'Concordo', en: 'I agree', de: 'Ich stimme zu', es: 'Acepto', zh: '同意' },
  btn_consent_no: { pt: 'Não concordo', en: "I don't agree", de: 'Ich stimme nicht zu', es: 'No acepto', zh: '不同意' },
  btn_home: { pt: 'Início', en: 'Home', de: 'Zum Start', es: 'Inicio', zh: '回到首页' },
  btn_photo: { pt: 'Tirar foto', en: 'Take photo', de: 'Foto machen', es: 'Tomar foto', zh: '拍照' },
  btn_retake: { pt: 'Tirar outra', en: 'Take another', de: 'Noch eine', es: 'Otra foto', zh: '再拍一张' },
  btn_again: { pt: 'Tirar de novo', en: 'Retake', de: 'Nochmal', es: 'Repetir', zh: '重拍' },
  btn_use: { pt: 'Usar esta foto', en: 'Use this photo', de: 'Dieses Foto nehmen', es: 'Usar esta foto', zh: '就用这张' },
  btn_finish: { pt: 'Terminei', en: "I'm done", de: 'Fertig', es: 'Terminé', zh: '我拍好了' },
  btn_done: { pt: 'Encerrar', en: 'Finish', de: 'Beenden', es: 'Terminar', zh: '结束' },
  btn_back: { pt: 'Voltar', en: 'Back', de: 'Zurück', es: 'Volver', zh: '返回' },
  btn_back_to_qr: { pt: 'Voltar', en: 'Go back', de: 'Zurück', es: 'Volver', zh: '返回' },
  btn_end_anyway: { pt: 'Encerrar', en: 'End', de: 'Beenden', es: 'Terminar', zh: '结束' },
  btn_try_again: {
    pt: 'Tentar de novo', en: 'Try again', de: 'Nochmal versuchen', es: 'Intentar de nuevo', zh: '重试',
  },

  // -- falhas ----------------------------------------------------------------
  error_title: {
    pt: 'Algo deu errado', en: 'Something went wrong', de: 'Etwas ist schiefgelaufen',
    es: 'Algo salió mal', zh: '出了点问题',
  },
  error_camera: {
    pt: 'A câmera não está respondendo', en: 'The camera is not responding',
    de: 'Die Kamera antwortet nicht', es: 'La cámara no responde', zh: '相机没有响应',
  },
  error_network: {
    pt: 'Sem conexão com o servidor', en: 'No connection to the server',
    de: 'Keine Verbindung zum Server', es: 'Sin conexión con el servidor', zh: '无法连接服务器',
  },
  error_session: {
    pt: 'Não foi possível iniciar a sessão', en: 'The session could not be started',
    de: 'Die Sitzung konnte nicht gestartet werden', es: 'No se pudo iniciar la sesión', zh: '无法开始本次会话',
  },
  error_generation: {
    pt: 'Não foi possível criar a sua imagem', en: 'Your image could not be created',
    de: 'Dein Bild konnte nicht erstellt werden', es: 'No se pudo crear tu imagen', zh: '无法生成你的图片',
  },
  error_advice: {
    pt: 'Tente de novo em instantes ou procure a recepção',
    en: 'Try again in a moment or ask at reception',
    de: 'Versuche es gleich noch einmal oder frag an der Rezeption',
    es: 'Inténtalo de nuevo en un momento o pregunta en la recepción',
    zh: '请稍后重试或咨询前台',
  },
};

/** Guarda o idioma selecionado no momento no painel. */
export class Translator extends EventTarget {
  #code = DEFAULT_LANGUAGE;

  constructor(code = DEFAULT_LANGUAGE) {
    super();
    if (LANGUAGES.some((language) => language.code === code)) this.#code = code;
  }

  get code() {
    return this.#code;
  }

  /** Troca o idioma. Devolve true quando algo de fato mudou. */
  set(code) {
    if (code === this.#code || !LANGUAGES.some((language) => language.code === code)) return false;
    this.#code = code;
    this.dispatchEvent(new Event('change'));
    return true;
  }

  get(key, params = null) {
    const entry = STRINGS[key];
    if (!entry) return key;
    const text = entry[this.#code] ?? entry[FALLBACK_LANGUAGE] ?? key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  /** Reescreve todos os nós traduzíveis dentro de `root`. */
  apply(root = document) {
    for (const element of root.querySelectorAll('[data-i18n]')) {
      element.textContent = this.get(element.dataset.i18n);
    }
    for (const element of root.querySelectorAll('[data-i18n-label]')) {
      element.setAttribute('aria-label', this.get(element.dataset.i18nLabel));
    }
    if (root === document) document.documentElement.lang = this.#code === 'zh' ? 'zh-Hans' : this.#code;
  }
}
