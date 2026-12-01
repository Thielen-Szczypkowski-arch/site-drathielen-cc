/* WhatsApp com etiqueta de origem: "Olá! Gostaria de agendar uma consulta. (site · Google)"
   contexto = onde clicou (site ou blog); origem = de onde a pessoa chegou ao site. */
(function () {
  var NUM = '5511943211890';
  var TEXTO = 'Olá! Gostaria de agendar uma consulta. ';
  var CHAVE = 'waOrigem';

  // utm_source (começo do valor) -> nome na etiqueta
  var NOMES = { instagram: 'Instagram', ig: 'Instagram', facebook: 'Facebook', fb: 'Facebook',
    threads: 'Threads', whatsapp: 'WhatsApp', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn',
    bing: 'Bing', email: 'E-mail', cartao: 'Cartão', qrcode: 'QR code', qr: 'QR code',
    gbp: 'Google Maps', gmb: 'Google Maps' };
  // domínio de origem (referrer) -> nome (ordem importa: mais específico primeiro)
  var SITES = [[/(^|\.)(googleadservices|googlesyndication|doubleclick)\.(com|net)$/, 'Google Ads'],
    [/^mail\.google\./, 'E-mail'], [/^maps\.google\./, 'Google Maps'], [/(^|\.)google\.[a-z.]+$/, 'Google'],
    [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)facebook\.com$/, 'Facebook'],
    [/(^|\.)threads\.(net|com)$/, 'Threads'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
    [/(^|\.)tiktok\.com$/, 'TikTok'], [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'], [/(^|\.)bing\.com$/, 'Bing']];
  // Android: apps abrem o navegador com referrer "android-app://pacote/"
  var APPS = { 'com.google.android.googlequicksearchbox': 'Google', 'com.google.android.apps.maps': 'Google Maps',
    'com.google.android.youtube': 'YouTube', 'com.google.android.gm': 'E-mail', 'com.whatsapp': 'WhatsApp',
    'com.whatsapp.w4b': 'WhatsApp', 'com.instagram.android': 'Instagram', 'com.facebook.katana': 'Facebook',
    'com.facebook.orca': 'Facebook', 'com.linkedin.android': 'LinkedIn', 'com.zhiliaoapp.musically': 'TikTok' };

  function detectar() {
    var p = new URLSearchParams(location.search);
    var src = (p.get('utm_source') || '').toLowerCase();
    var med = (p.get('utm_medium') || '').toLowerCase();
    var camp = (p.get('utm_campaign') || '').toLowerCase();
    var pago = /(^|[^a-z])(cpc|ppc|paid|ads?)([^a-z]|$)/.test(med);
    // gad_source/gad_campaignid: o Google manda quando o Safari apaga o gclid
    if (p.has('gclid') || p.has('gbraid') || p.has('wbraid') || p.has('gad_source') || p.has('gad_campaignid') ||
        src.indexOf('adwords') > -1 || (src.indexOf('google') > -1 && pago)) return 'Google Ads';
    if (src.indexOf('google') > -1)
      return /maps|gbp|gmb|mybusiness|perfil/.test(src + ' ' + med + ' ' + camp) ? 'Google Maps' : 'Google';
    if (src) {
      // "instagram", "instagram_bio", "qr-recepcao"... (não confunde "ig" com "igreja")
      for (var k in NOMES) if (src.indexOf(k) === 0 && !/[a-z]/.test(src.charAt(k.length))) return NOMES[k] + (pago ? ' Ads' : '');
      return src.replace(/[^a-z0-9 ._-]/g, '').slice(0, 30); // valor livre vindo do link: limpo e curto
    }
    var ua = navigator.userAgent || '';
    if (/Instagram/.test(ua)) return 'Instagram';
    if (/FBAN|FBAV/.test(ua)) return 'Facebook';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
    if (/LinkedInApp/.test(ua)) return 'LinkedIn';
    var ref = '';
    try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
    if (/^android-app:/.test(document.referrer)) return APPS[ref] || ref.slice(0, 30);
    if (ref && ref !== location.hostname.replace(/^www\./, '')) {
      for (var i = 0; i < SITES.length; i++) if (SITES[i][0].test(ref)) return SITES[i][1];
      return ref.slice(0, 30);
    }
    if (p.has('fbclid')) return 'Facebook/Instagram'; // link do app aberto fora dele
    return '';
  }

  // A origem vale para a visita inteira (sessão da aba); navegar entre páginas do site não apaga.
  var origem = detectar();
  try {
    if (origem) sessionStorage.setItem(CHAVE, origem);
    else origem = sessionStorage.getItem(CHAVE) || '';
  } catch (e) {}

  var path = location.pathname;
  var contexto = path.indexOf('/blog/') === 0 ? 'blog' : 'site';

  window.waTag = function () { return '(' + contexto + (origem ? ' · ' + origem : '') + ')'; };

  function aplicar() {
    var url = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(TEXTO + window.waTag());
    document.querySelectorAll('a[href*="wa.me/' + NUM + '"], a[href*="api.whatsapp.com/send?phone=' + NUM + '"]')
      .forEach(function (a) { a.href = url; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();
