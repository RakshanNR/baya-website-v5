/* Contact form (messaging rebuild 14 Dec 2026, SPEC §1.4): presets from ?enquiry= / ?product=, the two tabs, hidden source_page,
   submitted_at and UTM fields, a work-email check, an in-place success state and GA4 generate_lead on success. inc/messaging.php. */
(function () {
  var FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|gmx|mail|yandex|zoho|qq|163|126)\./i;
  var q = new URLSearchParams(location.search);
  try { ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) sessionStorage.setItem('baya_' + k, q.get(k)); }); } catch (e) {}
  document.querySelectorAll('[data-baya-contact]').forEach(function (box) {
    var form = box.querySelector('form'), enq = form.elements.enquiry, prod = form.elements.product, note = box.querySelector('.bf-note'), err = box.querySelector('.bf-error');
    var all = Array.prototype.map.call(enq.options, function (o) { return [o.value, o.text]; });
    function fill(list) { var v = enq.value; enq.innerHTML = ''; list.forEach(function (o) { enq.add(new Option(o[1], o[0])); }); if (list.some(function (o) { return o[0] === v; })) enq.value = v; }
    function tab(name) {
      box.querySelectorAll('.bf-tab').forEach(function (b) { var on = b.dataset.tab === name; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
      if (name === 'general') { fill(all.filter(function (o) { return ['press', 'partner', 'general'].indexOf(o[0]) > -1; })); if (['press', 'partner', 'general'].indexOf(enq.value) < 0) enq.value = 'press'; }
      else fill(all);
      note.hidden = enq.value !== 'support';
    }
    box.querySelectorAll('.bf-tab').forEach(function (b) { b.addEventListener('click', function () { tab(b.dataset.tab); }); });
    enq.addEventListener('change', function () { note.hidden = enq.value !== 'support'; });
    var e = q.get('enquiry');
    if (e === 'demo') { all.push(['demo', 'Ask for a demo']); }
    if (e && ['press', 'partner', 'general'].indexOf(e) > -1) { tab('general'); enq.value = e; }
    else { tab('architect'); if (e && all.some(function (o) { return o[0] === e; })) { fill(all); enq.value = e; } }
    note.hidden = enq.value !== 'support';
    var p = q.get('product'); if (p && prod.querySelector('option[value="' + p.replace(/[^a-z0-9-]/g, '') + '"]')) prod.value = p;
    var from = q.get('from'); var ref = ''; try { ref = document.referrer && new URL(document.referrer).origin === location.origin ? new URL(document.referrer).pathname : ''; } catch (x) {}
    form.elements.source_page.value = (from && from.charAt(0) === '/') ? from : (ref || '/contact/');
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { try { form.elements[k].value = q.get(k) || sessionStorage.getItem('baya_' + k) || ''; } catch (x) {} });
    form.elements.email.addEventListener('input', function () { form.elements.email.setCustomValidity(''); });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); err.hidden = true;
      var em = form.elements.email;
      em.setCustomValidity(FREE.test(em.value) ? 'Please use your work email so we can reply from the right team.' : '');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.elements.submitted_at.value = new Date().toISOString();
      var btn = form.querySelector('.bf-submit'); btn.disabled = true;
      fetch(window.bayaContact.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) })
        .then(function (r) { if (!r.ok) throw r; return r.json(); })
        .then(function () {
          form.hidden = true; box.querySelector('.bf-tabs').hidden = true; box.querySelector('.bf-done').hidden = false;
          if (window.gtag) gtag('event', 'generate_lead', { form_type: 'contact', enquiry_type: enq.value, product: prod.value, source_page: form.elements.source_page.value });
        })
        .catch(function () { err.textContent = 'Something went wrong. Please try again in a minute.'; err.hidden = false; btn.disabled = false; });
    });
  });
})();
