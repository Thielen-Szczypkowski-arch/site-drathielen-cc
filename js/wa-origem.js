/* WhatsApp com etiqueta de origem: "Olá! Gostaria de agendar uma consulta. (site · Google)"
   contexto = onde clicou (site ou blog); origem = de onde a pessoa chegou ao site. */
(function () {
  var NUM = '5511943211890';
  var TEXTO = 'Olá! Gostaria de agendar uma consulta. ';
  var CHAVE = 'waOrigem';

  // utm_source (começo do valor) -> nome na etiqueta
  var NOMES = { instagram: 'Instagram', ig: 'Instagram', facebook: 'Facebook', fb: 'Facebook',
    whatsapp: 'WhatsApp', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn', bing: 'Bing',
    email: 'E-mail', cartao: 'Cartão', qrcode: 'QR code', qr: 'QR code' };
  // domínio de origem (referrer) -> nome
  var SITES = [[/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)facebook\.com$/, 'Facebook'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)tiktok\.com$/, 'TikTok'],
    [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'], [/(^|\.)bing\.com$/, 'Bing']];

  function detectar() {
    var p = new URLSearchParams(location.search);
    var src = (p.get('utm_source') || '').toLowerCase();
    var med = (p.get('utm_medium') || '').toLowerCase();
    if (p.has('gclid') || p.has('gbraid') || p.has('wbraid') ||
        (src.indexOf('google') > -1 && /cpc|ppc|paid|ads/.test(med))) return 'Google Ads';
    if (src.indexOf('google') > -1) return /maps|gbp|perfil/.test(src + ' ' + med) ? 'Google Maps' : 'Google';
    if (src) {
      // "instagram", "instagram_bio", "qr-recepcao"... (não confunde "ig" com "igreja")
      for (var k in NOMES) if (src.indexOf(k) === 0 && !/[a-z]/.test(src.charAt(k.length))) return NOMES[k];
      return src.replace(/[^a-z0-9 ._-]/g, '').slice(0, 30); // valor livre vindo do link: limpo e curto
    }
    var ua = navigator.userAgent || '';
    if (/Instagram/.test(ua)) return 'Instagram';
    if (/FBAN|FBAV/.test(ua)) return 'Facebook';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
    if (/LinkedInApp/.test(ua)) return 'LinkedIn';
    var ref = '';
    try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
    if (!ref || ref === location.hostname.replace(/^www\./, '')) return '';
    if (/(^|\.)google\.[a-z.]+$/.test(ref)) return /^maps\./.test(ref) ? 'Google Maps' : 'Google';
    for (var i = 0; i < SITES.length; i++) if (SITES[i][0].test(ref)) return SITES[i][1];
    return ref;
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
