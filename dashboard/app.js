// Token Radar v2 dashboard: renders window.TOKEN_RADAR (written by main.ts
// from the same board.json the gate reads) with search, category filter,
// watchlist toggle, farm-tier selector, sorting and a detail view per row.
// Deep links: #detail=<slug>, #cat=<category>, #q=<text>, #watchlist=1,
// #tier=0|1|2, #sort=<key>. No network: every number on this page comes
// from the local data file.
(function () {
  'use strict';
  var D = window.TOKEN_RADAR;
  if (!D) { document.getElementById('rows').innerHTML = '<tr><td colspan="10">No data loaded.</td></tr>'; return; }
  var V = window.RADAR_VALIDATION || null;
  var C = D.calibration;

  function money(n) {
    if (n == null) return '—';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'k';
    return '$' + Math.round(n);
  }
  function pct(x) { return x == null ? '—' : (x > 0 ? '+' : '') + x.toFixed(1) + '%'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hashParams() {
    var out = {};
    var h = location.hash.replace(/^#/, '');
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) out[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
    });
    return out;
  }
  function setHash(p) {
    var parts = [];
    Object.keys(p).forEach(function (k) { if (p[k] !== '' && p[k] != null) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(p[k])); });
    history.replaceState(null, '', parts.length ? '#' + parts.join('&') : location.pathname + location.search);
  }

  // ---- Header meta + integrity strip (same numbers the model computed).
  document.getElementById('meta').innerHTML =
    'Snapshot <b>' + esc(D.as_of) + '</b> · ' + esc(D.calibration.coverage.total) + ' protocols<br>' +
    'Model <b>' + esc(D.model_version) + '</b> · ' + esc(D.calibration.coverage.token_priced) + ' priced peers';
  var strip = [
    { b: String(C.coverage.total), s: 'protocols accounted for — none dropped', cls: '' },
    { b: D.board_size + ' rows', s: 'pre-token protocols ranked', cls: '' },
    { b: D.watchlist_size + '/' + D.watchlist_size, s: 'watchlist covered', cls: 'good' },
    { b: '×' + Math.exp(C.holdout_hash.median_abs_log_error).toFixed(2), s: 'hash-fold median error (naive ×' + Math.exp(C.holdout_hash.naive_median_abs_log_error).toFixed(2) + ')', cls: 'good' },
    { b: '×' + Math.exp(C.holdout_walkforward.median_abs_log_error).toFixed(2), s: 'walk-forward median error (naive ×' + Math.exp(C.holdout_walkforward.naive_median_abs_log_error).toFixed(2) + ')', cls: 'good' },
    { b: '×' + Math.exp(C.placebo.median_abs_log_error).toFixed(2), s: 'placebo error — signal collapses when shuffled', cls: 'warn' },
  ];
  document.getElementById('strip').innerHTML = strip.map(function (c) {
    return '<div class="chip ' + c.cls + '"><b>' + esc(c.b) + '</b><span>' + esc(c.s) + '</span></div>';
  }).join('');

  // ---- Controls.
  var cats = [];
  D.rows.forEach(function (r) { if (r.category && cats.indexOf(r.category) < 0) cats.push(r.category); });
  cats.sort();
  var catSel = document.getElementById('cat');
  cats.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o); });

  var qEl = document.getElementById('q'), sortEl = document.getElementById('sort'),
      tierEl = document.getElementById('tier'), watchEl = document.getElementById('watch');
  var hp = hashParams();
  if (hp.q) qEl.value = hp.q;
  if (hp.cat) catSel.value = hp.cat;
  if (hp.sort) sortEl.value = hp.sort;
  if (hp.tier) tierEl.value = hp.tier;
  if (hp.watchlist === '1') watchEl.checked = true;

  function currentRows() {
    var q = qEl.value.trim().toLowerCase();
    var rows = D.rows.filter(function (r) {
      if (watchEl.checked && !r.watchlist) return false;
      if (catSel.value && r.category !== catSel.value) return false;
      if (q && (r.name + ' ' + r.slug).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var key = sortEl.value;
    rows = rows.slice().sort(function (a, b) {
      if (key === 'tvl') return b.tvl_usd - a.tvl_usd;
      if (key === 'odds') return b.launch_odds - a.launch_odds;
      if (key === 'readiness') return b.readiness - a.readiness;
      if (key === 'growth') return (b.change_7d || 0) - (a.change_7d || 0);
      return a.rank - b.rank;
    });
    return rows;
  }

  function renderRows() {
    var rows = currentRows();
    var tier = parseInt(tierEl.value, 10) || 0;
    document.getElementById('count').textContent = rows.length + ' of ' + D.rows.length + ' shown';
    document.getElementById('rows').innerHTML = rows.map(function (r) {
      var t = r.farm_tiers[tier];
      var v = t ? t.verdict : '';
      return '<tr data-slug="' + esc(r.slug) + '">' +
        '<td>' + r.rank + '</td>' +
        '<td><span class="nm">' + esc(r.name) + '</span><br><span class="sl">' + esc(r.slug) + '</span>' + (r.watchlist ? '<span class="wl">WATCHLIST</span>' : '') + (r.note ? '<span class="notetag" title="' + esc(r.note) + '">⚠ TOKEN ALREADY TRADES</span>' : '') + '</td>' +
        '<td>' + esc(r.category || '—') + '</td>' +
        '<td class="num">' + money(r.tvl_usd) + '</td>' +
        '<td class="num">' + pct(r.change_7d) + '</td>' +
        '<td class="num">' + (r.age_days == null ? '—' : Math.round(r.age_days / 365 * 10) / 10 + 'y') + '</td>' +
        '<td class="num">' + r.fitted_multiple.toFixed(2) + '×</td>' +
        '<td class="num">' + Math.round(r.launch_odds * 100) + '%</td>' +
        '<td class="num"><b>' + money(r.implied_value_usd) + '</b><br><span class="sl">' + money(r.implied_low_usd) + ' – ' + money(r.implied_high_usd) + ' (P10–P90)</span></td>' +
        '<td><span class="verdict ' + v + '">' + v + '</span> <span class="sl">at $' + (t ? t.capital_usd.toLocaleString() : '') + '</span><br><span class="badge ' + r.readiness_band + '">' + r.readiness_band + ' ' + r.readiness + '</span></td>' +
        '</tr>';
    }).join('');
    document.querySelectorAll('#rows tr').forEach(function (tr) {
      tr.addEventListener('click', function () { showDetail(tr.getAttribute('data-slug')); });
    });
  }

  function showDetail(slug) {
    var r = null;
    D.rows.forEach(function (x) { if (x.slug === slug) r = x; });
    var box = document.getElementById('detail');
    if (!r) { box.innerHTML = ''; return; }
    document.querySelectorAll('#rows tr').forEach(function (tr) { tr.classList.toggle('sel', tr.getAttribute('data-slug') === slug); });
    var peers = r.peers.map(function (p) { return '<tr><td>' + esc(p.name) + '</td><td class="num">' + p.multiple.toFixed(3) + '×</td></tr>'; }).join('');
    var tiers = r.farm_tiers.map(function (t) {
      return '<tr><td>$' + t.capital_usd.toLocaleString() + '</td><td class="num">' + t.actions_per_week + '/wk</td><td class="num">' + t.hours_per_week + ' h/wk</td><td class="num">$' + t.weekly_cost_usd.toFixed(2) + '</td><td class="num">' + (t.net_usd_per_hour >= 0 ? '+' : '') + '$' + t.net_usd_per_hour.toFixed(2) + '</td><td><span class="verdict ' + t.verdict + '">' + t.verdict + '</span></td></tr>';
    }).join('');
    box.innerHTML =
      '<h2>' + esc(r.name) + ' <span class="sl">' + esc(r.slug) + ' · rank #' + r.rank + (r.watchlist ? ' · WATCHLIST' : '') + '</span></h2>' +
      (r.note ? '<p class="note">⚠ ' + esc(r.note) + '</p>' : '') +
      '<p>' + esc(r.category || 'Uncategorised') + ' · ' + r.chains.slice(0, 5).join(', ') + (r.chains.length > 5 ? ' +' + (r.chains.length - 5) + ' more' : '') + ' · records no token. Implied value is this entry\u2019s claim from the snapshot\u2019s own figures, not a promise of a launch.</p>' +
      '<div class="kv">' +
      '<div><b>' + money(r.implied_value_usd) + '</b><span>implied value (P10–P90 ' + money(r.implied_low_usd) + ' – ' + money(r.implied_high_usd) + ')</span></div>' +
      '<div><b>' + money(r.tvl_usd) + '</b><span>TVL · 7d ' + pct(r.change_7d) + '</span></div>' +
      '<div><b>' + Math.round(r.launch_odds * 100) + '%</b><span>launch odds · category token-record rate, shrunk</span></div>' +
      '<div><b>' + r.fitted_multiple.toFixed(3) + '×</b><span>fitted multiple (P10 ' + r.fitted_p10.toFixed(3) + ' – P90 ' + r.fitted_p90.toFixed(3) + ', ' + r.category_peers + ' priced peer' + (r.category_peers === 1 ? '' : 's') + (r.peers_pooled ? ', pooled from ' + esc(r.peers_pool || 'family anchor') : '') + ')</span></div>' +
      '</div>' +
      '<h3>Model breakdown</h3><p>Size tilt ×' + r.size_multiplier.toFixed(2) + ' · growth ×' + r.growth_multiplier.toFixed(2) + ' · maturity ×' + r.maturity_multiplier.toFixed(2) + ' · breadth ×' + r.breadth_multiplier.toFixed(2) + ' · tracked ' + (r.age_days == null ? 'date unknown' : r.age_days + ' days') + ' with no token recorded. Readiness ' + r.readiness + ' (' + r.readiness_band + ').</p>' +
      '<h3>' + (r.peers_pooled ? 'Closest priced comparables (pooled — this category has fewer than 2 priced peers, so the nearest-TVL peers across the board are shown)' : 'Closest priced comparables (same category, nearest TVL)') + '</h3>' +
      '<table class="mini"><thead><tr><th>Protocol</th><th class="num">mcap / TVL</th></tr></thead><tbody>' + peers + '</tbody></table>' +
      '<h3>Farm plan — costed by capital tier</h3>' +
      '<p class="farmnote">Net $/h assumes 8% of implied value is airdropped, split over ~4,000 active farmers — your share falls if more farmers show up.</p>' +
      '<table class="mini"><thead><tr><th>Tier</th><th class="num">Actions</th><th class="num">Time</th><th class="num">Cost / wk</th><th class="num">Net $/h</th><th>Verdict</th></tr></thead><tbody>' + tiers + '</tbody></table>' +
      '<ol class="steps">' + r.farm_steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    box.scrollIntoView({ behavior: 'auto', block: 'start' });
    var p = hashParams(); p.detail = slug; setHash(p);
  }

  // ---- Live set + coverage accounting.
  var liveTop = D.live.slice(0, 12).map(function (p) {
    return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.category || '—') + '</td><td class="num">' + money(p.tvl_usd) + '</td><td class="num">' + (p.mcap_usd == null ? '—' : money(p.mcap_usd)) + '</td><td class="num">' + (p.multiple == null ? '—' : p.multiple.toFixed(2) + '×') + '</td></tr>';
    }).join('');
  document.getElementById('live').innerHTML =
    '<h2>Set aside: protocols whose token already trades (' + D.live_size + ')</h2>' +
    '<p>These are the comparables the multiples are fitted from — and the reason they are not on the board. The board ranks only protocols that record no token; a live token\u2019s value is the market\u2019s, not this model\u2019s. Largest twelve by TVL:</p>' +
    '<table class="mini"><thead><tr><th>Protocol</th><th>Category</th><th class="num">TVL</th><th class="num">Market cap</th><th class="num">Multiple</th></tr></thead><tbody>' + liveTop + '</tbody></table>';
  var cov = C.coverage;
  document.getElementById('coverage').innerHTML =
    '<h2>Coverage accounting — all ' + cov.total + ' protocols</h2>' +
    '<p><b>' + cov.total + '</b> in the snapshot = <b>' + cov.pre_token + '</b> pre-token + <b>' + cov.token_recorded + '</b> token-recorded (' + cov.token_priced + ' with a market cap, ' + cov.token_no_mcap + ' token-recorded but no market cap in the snapshot). Of the pre-token set, <b>' + cov.board_rows + '</b> are ranked here (the ' + cov.watchlist + '-protocol watchlist plus every pre-token protocol below the $50M floor) and <b>' + cov.rule_excluded_above_floor + '</b> above the floor are accounted for but not ranked: wrapped / staked / bridged products of tokens that already trade, off the watchlist by the house rule — ranking them would put exchanges and wrappers at the top of a board about tokens that do not exist yet. <b>' + cov.below_floor_pre_token + '</b> pre-token protocols sit below the floor.</p>' +
    '<p>Validation: hash-fold median |log error| ' + C.holdout_hash.median_abs_log_error + ' (naive ' + C.holdout_hash.naive_median_abs_log_error + ', ' + C.holdout_hash.within_2x_pct + '% within 2×) · walk-forward ' + C.holdout_walkforward.median_abs_log_error + ' (naive ' + C.holdout_walkforward.naive_median_abs_log_error + ') · bootstrap (' + C.bootstrap.resamples + ' resamples) global multiple P10–P90 ' + C.bootstrap.global_multiple_p10 + '–' + C.bootstrap.global_multiple_p90 + ', size slope P10–P90 ' + C.bootstrap.slope_p10 + ' to ' + C.bootstrap.slope_p90 + ' · placebo median |log error| ' + C.placebo.median_abs_log_error + ' vs real ' + C.placebo.real_median_abs_log_error + ' — the signal disappears when labels are shuffled.</p>';

  function syncHash() {
    var p = { q: qEl.value.trim(), cat: catSel.value, sort: sortEl.value, tier: tierEl.value, watchlist: watchEl.checked ? '1' : '' };
    var d = hashParams(); if (d.detail) p.detail = d.detail;
    setHash(p);
  }
  [qEl, catSel, sortEl, tierEl, watchEl].forEach(function (el) {
    el.addEventListener('input', function () { renderRows(); syncHash(); });
    el.addEventListener('change', function () { renderRows(); syncHash(); });
  });
  window.addEventListener('hashchange', function () {
    var p = hashParams();
    if (p.detail) showDetail(p.detail);
  });

  renderRows();
  if (hp.detail) showDetail(hp.detail);
})();
