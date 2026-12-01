/* WhatsApp com etiqueta de origem: "Olá! Gostaria de agendar uma consulta. (site · Google)"
   contexto = onde clicou (site, blog, varizes); origem = de onde a pessoa chegou ao site. */
(function () {
  var NUM = '5511943211890';
  var TEXTO = 'Olá! Gostaria de agendar uma consulta. ';
  var CHAVE = 'waOrigem';

  function detectar() {
    var p = new URLSearchParams(location.search);
    var src = (p.get('utm_source') || '').toLowerCase();
    var med = (p.get('utm_medium') || '').toLowerCase();
    if (p.has('gclid') || p.has('gbraid') || p.has('wbraid') ||
        (src.indexOf('google') > -1 && /cpc|ppc|paid|ads/.test(med))) return 'Google Ads';
    if (/^(ig|instagram)/.test(src)) return 'Instagram';
    if (/^(fb|facebook)/.test(src)) return 'Facebook';
    if (src) return src;
    var ua = navigator.userAgent || '';
    if (/Instagram/.test(ua)) return 'Instagram';
    if (/FBAN|FBAV/.test(ua)) return 'Facebook';
    var ref = '';
    try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) {}
    if (!ref || ref === location.hostname.replace(/^www\./, '')) return '';
    if (/(^|\.)google\.[a-z.]+$/.test(ref)) return 'Google';
    if (/(^|\.)instagram\.com$/.test(ref)) return 'Instagram';
    if (/(^|\.)facebook\.com$/.test(ref)) return 'Facebook';
    if (/(^|\.)bing\.com$/.test(ref)) return 'Bing';
    return ref;
  }

  // A origem vale para a visita inteira (sessão da aba); navegar entre páginas do site não apaga.
  var origem = detectar();
  try {
    if (origem) sessionStorage.setItem(CHAVE, origem);
    else origem = sessionStorage.getItem(CHAVE) || '';
  } catch (e) {}

  var path = location.pathname;
  var contexto = path.indexOf('/blog/') === 0 ? 'blog'
    : path.indexOf('/vasosevarizes') === 0 ? 'varizes' : 'site';

  window.waTag = function () { return '(' + contexto + (origem ? ' · ' + origem : '') + ')'; };

  function aplicar() {
    var url = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(TEXTO + window.waTag());
    document.querySelectorAll('a[href*="wa.me/' + NUM + '"], a[href*="api.whatsapp.com/send?phone=' + NUM + '"]')
      .forEach(function (a) { a.href = url; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();
