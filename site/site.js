'use strict';
/* Points the download buttons at the files of the newest release.
   Without this script, or if GitHub cannot be reached, every button still opens the releases page. */
(function () {
  var API = 'https://api.github.com/repos/cbevss/kodo/releases/latest';
  var ua = navigator.userAgent || '';
  var os = /Windows/i.test(ua) ? 'windows' : /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : /Linux|X11/i.test(ua) ? 'linux' : /Mac/i.test(ua) ? 'mac' : '';
  var mainKey = os === 'windows' ? 'windows-x64.exe' : os === 'linux' ? 'x86_64.AppImage' : os === 'android' ? '-android.apk' : '';
  var label = document.getElementById('dl-main-label');
  var note = document.getElementById('dl-main-note');
  var main = document.getElementById('dl-main');

  function all(text) { return text + ' <a href="#download">All downloads</a>'; }
  if (os === 'windows') label.textContent = 'Download for Windows';
  else if (os === 'linux') label.textContent = 'Download for Linux';
  else if (os === 'android') { label.textContent = 'Download for Android'; note.innerHTML = 'Free, for phones and tablets. <a href="#download">How to install it</a>'; }
  else if (os === 'mac') { main.setAttribute('href', '#download'); label.textContent = 'See downloads'; note.innerHTML = 'There is no macOS app yet, but Kodo also runs <a href="/app/">in your browser</a>.'; }
  else if (os === 'ios') { main.setAttribute('href', '#download'); label.textContent = 'See downloads'; note.innerHTML = 'There is no iPhone app yet, but Kodo also runs <a href="/app/">in your browser</a>.'; }

  function mb(bytes) { return Math.round(bytes / 1048576) + ' MB'; }
  function safe(url) { return typeof url === 'string' && url.indexOf('https://github.com/cbevss/kodo/releases/download/') === 0; }

  if (!window.fetch) return;
  fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
    .then(function (rel) {
      var assets = (rel && rel.assets) || [];
      var version = String(rel.tag_name || '').replace(/^v/, '');
      function find(suffix) {
        for (var i = 0; i < assets.length; i++) if (String(assets[i].name).slice(-suffix.length) === suffix && safe(assets[i].browser_download_url)) return assets[i];
        return null;
      }
      var rows = document.querySelectorAll('tr[data-asset]');
      for (var i = 0; i < rows.length; i++) {
        var a = find(rows[i].getAttribute('data-asset'));
        if (!a) continue;
        rows[i].querySelector('[data-link]').setAttribute('href', a.browser_download_url);
        rows[i].querySelector('[data-size]').textContent = mb(a.size);
      }
      if (/^\d+\.\d+\.\d+$/.test(version)) {
        var when = rel.published_at ? new Date(rel.published_at) : null;
        var date = when && !isNaN(when) ? ', released ' + when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        document.getElementById('dl-version').textContent = 'Version ' + version + date + '. Free.';
      }
      var sums = find('SHA256SUMS.txt');
      if (sums) document.getElementById('dl-sums').setAttribute('href', sums.browser_download_url);
      var m = mainKey && find(mainKey);
      if (m) {
        main.setAttribute('href', m.browser_download_url);
        if (os === 'android') note.innerHTML = 'Android 8 and newer, ' + mb(m.size) + ', free. <a href="#download">How to install it</a>';
        else note.innerHTML = all((os === 'windows' ? 'Windows 10 and 11' : 'AppImage, 64-bit') + ', ' + mb(m.size) + ', free.');
      }
    })
    .catch(function () { /* keep the releases-page links */ });
})();
