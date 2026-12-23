/**
 * Meridian B2B Intelligence Workbench Controller
 */
(() => {
  const DATA = window.MERIDIAN_DATA;
  const companyMap = new Map(DATA.companies.map((c) => [c.id, c]));

  const state = {
    view: 'people',
    credits: 1250,
    revealedEmails: new Set(),
    revealedMobiles: new Set(),
    selectedIds: new Set(),
    query: '',
    filters: {
      seniority: new Set(),
      industry: new Set(),
      location: new Set(),
      status: new Set(),
      intentOnly: false,
    },
    lists: DATA.lists.map((l) => ({ ...l, contactIds: [...l.contactIds] })),
    sequences: DATA.sequences.map((s) => ({ ...s })),
  };

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const stack = $('toast-stack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function logActivity(tag, text) {
    const ul = $('activity-log');
    if (!ul) return;
    const li = document.createElement('li');
    li.innerHTML = `<span>${tag}</span> ${text}`;
    ul.prepend(li);
  }

  function logCredit(delta, note) {
    state.credits += delta;
    $('credit-balance').textContent = state.credits.toLocaleString();
    $('kpi-credits').textContent = state.credits.toLocaleString();
    const ul = $('credit-ledger');
    if (ul) {
      const li = document.createElement('li');
      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      li.innerHTML = `<span>${sign}</span> ${note}`;
      ul.prepend(li);
    }
  }

  function chargeCredits(amount, note) {
    if (state.credits < amount) {
      toast(`Insufficient credits (need ${amount})`);
      return false;
    }
    logCredit(-amount, note);
    return true;
  }

  function maskEmail(email) {
    const [u, d] = email.split('@');
    return `${u[0]}•••@${d}`;
  }

  function getFilteredPeople() {
    const q = state.query.trim().toLowerCase();
    return DATA.people.filter((p) => {
      const comp = companyMap.get(p.companyId);
      if (state.filters.seniority.size && !state.filters.seniority.has(p.seniority)) return false;
      if (state.filters.industry.size && (!comp || !state.filters.industry.has(comp.industry))) return false;
      if (state.filters.location.size && !state.filters.location.has(p.location)) return false;
      if (state.filters.status.size && !state.filters.status.has(p.status)) return false;
      if (state.filters.intentOnly && p.intent !== 'High') return false;
      if (q) {
        const hay = `${p.name} ${p.title} ${comp?.name || ''} ${comp?.domain || ''} ${p.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderFilterGroup(containerId, values, key) {
    const box = $(containerId);
    box.innerHTML = '';
    values.forEach((val) => {
      const label = document.createElement('label');
      label.className = 'check-item';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = state.filters[key].has(val);
      cb.addEventListener('change', () => {
        if (cb.checked) state.filters[key].add(val);
        else state.filters[key].delete(val);
        renderPeople();
      });
      label.appendChild(cb);
      label.appendChild(document.createTextNode(val));
      box.appendChild(label);
    });
  }

  function initFilters() {
    renderFilterGroup('filter-seniority', ['C-Suite', 'VP', 'Head', 'Director', 'Manager'], 'seniority');
    renderFilterGroup('filter-industry', ['SaaS', 'Fintech', 'AI Infra', 'HealthTech', 'Logistics'], 'industry');
    renderFilterGroup('filter-location', ['United States', 'India', 'United Kingdom', 'Germany', 'Singapore'], 'location');
    renderFilterGroup('filter-status', ['Verified', 'Catch-all', 'Unverified'], 'status');

    $('filter-intent').addEventListener('change', (e) => {
      state.filters.intentOnly = e.target.checked;
      renderPeople();
    });

    $('btn-clear-filters').addEventListener('click', () => {
      Object.values(state.filters).forEach((v) => {
        if (v instanceof Set) v.clear();
      });
      state.filters.intentOnly = false;
      $('filter-intent').checked = false;
      state.query = '';
      $('global-search').value = '';
      initFilters();
      renderPeople();
    });
  }

  function updateBulkBar() {
    const count = state.selectedIds.size;
    $('bulk-count').textContent = String(count);
    $('bulk-bar').hidden = count === 0;
  }

  function renderPeople() {
    const rows = getFilteredPeople();
    $('people-count').textContent = `${rows.length} matched`;
    const tbody = $('people-tbody');
    tbody.innerHTML = '';

    rows.forEach((p) => {
      const comp = companyMap.get(p.companyId);
      const emailOpen = state.revealedEmails.has(p.id);
      const mobileOpen = state.revealedMobiles.has(p.id);
      const intentClass = p.intent === 'High' ? 'tag-high' : p.intent === 'Medium' ? 'tag-med' : 'tag-low';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="col-check"><input type="checkbox" class="row-check" data-id="${p.id}" ${state.selectedIds.has(p.id) ? 'checked' : ''} /></td>
        <td>
          <span class="cell-primary">${p.name}</span>
          <span class="cell-sub">${p.title}</span>
        </td>
        <td>
          <span class="cell-primary">${comp.name}</span>
          <span class="cell-sub mono">${comp.domain} &bull; ${comp.industry}</span>
        </td>
        <td>
          ${emailOpen
            ? `<span class="revealed-val">${p.email}</span>`
            : `<button type="button" class="reveal-btn" data-reveal-email="${p.id}">Reveal email</button>`}
        </td>
        <td>
          ${mobileOpen
            ? `<span class="revealed-val">${p.mobile}</span>`
            : `<button type="button" class="reveal-btn" data-reveal-mobile="${p.id}">Reveal (8 cr)</button>`}
        </td>
        <td>${p.location}</td>
        <td><span class="tag ${intentClass}">${p.intent}</span></td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('input')) return;
        openDrawer(p);
      });

      tr.querySelector('.row-check').addEventListener('change', (e) => {
        if (e.target.checked) state.selectedIds.add(p.id);
        else state.selectedIds.delete(p.id);
        updateBulkBar();
      });

      const emailBtn = tr.querySelector('[data-reveal-email]');
      if (emailBtn) {
        emailBtn.addEventListener('click', () => {
          if (chargeCredits(1, `Email reveal: ${p.name}`)) {
            state.revealedEmails.add(p.id);
            $('kpi-revealed').textContent = String(state.revealedEmails.size);
            logActivity('ENR', `Revealed email for ${p.name} (${p.status}).`);
            toast(`Unlocked ${p.email} (-1 credit)`);
            renderPeople();
          }
        });
      }

      const mobileBtn = tr.querySelector('[data-reveal-mobile]');
      if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
          if (chargeCredits(8, `Mobile reveal: ${p.name}`)) {
            state.revealedMobiles.add(p.id);
            logActivity('TEL', `Revealed mobile for ${p.name}.`);
            toast(`Unlocked mobile for ${p.name} (-8 credits)`);
            renderPeople();
          }
        });
      }

      tbody.appendChild(tr);
    });
  }

  function renderCompanies() {
    const q = state.query.trim().toLowerCase();
    const list = DATA.companies.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.domain} ${c.industry} ${c.stack.join(' ')}`.toLowerCase().includes(q);
    });
    $('companies-count').textContent = `${list.length} accounts`;
    const tbody = $('companies-tbody');
    tbody.innerHTML = '';
    list.forEach((c) => {
      const intentClass = c.intent === 'High' ? 'tag-high' : c.intent === 'Medium' ? 'tag-med' : 'tag-low';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="cell-primary">${c.name}</span><span class="cell-sub mono">${c.domain}</span></td>
        <td>${c.industry}</td>
        <td class="mono tabular">${c.employees}</td>
        <td class="mono tabular">${c.funding}</td>
        <td><div class="stack-tags">${c.stack.map((t) => `<span class="tag">${t}</span>`).join('')}</div></td>
        <td><span class="tag ${intentClass}">${c.intent}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderLists() {
    $('lists-total').textContent = `${state.lists.length} lists`;
    $('rail-lists-count').textContent = String(state.lists.length);
    const grid = $('lists-grid');
    grid.innerHTML = '';
    state.lists.forEach((l) => {
      const card = document.createElement('article');
      card.className = 'list-card';
      card.innerHTML = `
        <span class="mono meta-note">SAVED LIST</span>
        <h2>${l.name}</h2>
        <span class="mono tabular">${l.contactIds.length} contacts</span>
        <button type="button" class="btn btn-outline btn-sm" data-export-list="${l.id}">Export CSV</button>
      `;
      card.querySelector('[data-export-list]').addEventListener('click', () => {
        const subset = DATA.people.filter((p) => l.contactIds.includes(p.id));
        downloadCSV(subset, `${l.name.toLowerCase().replace(/\s+/g, '-')}.csv`);
      });
      grid.appendChild(card);
    });
  }

  function renderSequences() {
    $('seq-total').textContent = `${state.sequences.length} cadences`;
    $('rail-seq-count').textContent = String(state.sequences.length);
    $('kpi-sequences').textContent = String(state.sequences.filter((s) => s.status === 'Active').length);
    const stack = $('sequences-stack');
    stack.innerHTML = '';
    state.sequences.forEach((s) => {
      const card = document.createElement('article');
      card.className = 'seq-card';
      const active = s.status === 'Active';
      card.innerHTML = `
        <div>
          <h2>${s.name}</h2>
          <span class="meta-note mono">${s.steps} steps &bull; <strong class="${active ? 'tag-high' : 'tag-low'}" style="padding:1px 6px;">${s.status.toUpperCase()}</strong></span>
        </div>
        <div class="seq-metrics mono tabular">
          <div><strong>${s.enrolled}</strong> enrolled</div>
          <div><strong>${s.openRate}</strong> open</div>
          <div><strong>${s.replyRate}</strong> reply</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-toggle-seq="${s.id}">
          ${active ? 'Pause' : 'Resume'}
        </button>
      `;
      card.querySelector('[data-toggle-seq]').addEventListener('click', () => {
        s.status = active ? 'Paused' : 'Active';
        renderSequences();
        toast(`${s.name}: ${s.status}`);
      });
      stack.appendChild(card);
    });
  }

  function openDrawer(p) {
    const comp = companyMap.get(p.companyId);
    const emailOpen = state.revealedEmails.has(p.id);
    const mobileOpen = state.revealedMobiles.has(p.id);
    $('drawer-name').textContent = p.name;
    $('drawer-title').textContent = `${p.title} at ${comp.name}`;
    $('drawer-body').innerHTML = `
      <div class="drawer-section">
        <span class="mono meta-note">CONTACT DETAILS</span>
        <div><strong>Email:</strong> <span class="mono">${emailOpen ? p.email : maskEmail(p.email)}</span></div>
        <div><strong>Mobile:</strong> <span class="mono">${mobileOpen ? p.mobile : 'Locked (8 credits)'}</span></div>
        <div><strong>Verification:</strong> <span class="tag ${p.status === 'Verified' ? 'tag-high' : 'tag-med'}">${p.status}</span></div>
        <div style="display:flex;gap:8px;margin-top:6px;">
          ${!emailOpen ? `<button type="button" class="btn btn-olive btn-sm" id="dr-reveal-email">Reveal email (1 cr)</button>` : ''}
          <button type="button" class="btn btn-outline btn-sm" id="dr-add-seq">Add to sequence</button>
        </div>
      </div>
      <div class="drawer-section">
        <span class="mono meta-note">COMPANY INTEL</span>
        <div><strong>${comp.name}</strong> (<span class="mono">${comp.domain}</span>)</div>
        <div class="meta-note">${comp.industry} &bull; ${comp.employees} employees &bull; ${comp.funding}</div>
        <div class="stack-tags">${comp.stack.map((t) => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
    `;
    $('contact-drawer').hidden = false;
    const revBtn = $('dr-reveal-email');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        if (chargeCredits(1, `Email reveal: ${p.name}`)) {
          state.revealedEmails.add(p.id);
          $('kpi-revealed').textContent = String(state.revealedEmails.size);
          renderPeople();
          openDrawer(p);
          toast(`Unlocked ${p.email}`);
        }
      });
    }
    $('dr-add-seq').addEventListener('click', () => {
      state.sequences[0].enrolled += 1;
      renderSequences();
      logActivity('SEQ', `Enrolled ${p.name} in ${state.sequences[0].name}.`);
      toast(`Enrolled ${p.name} in "${state.sequences[0].name}"`);
    });
  }

  $('drawer-close').addEventListener('click', () => ($('contact-drawer').hidden = true));

  // Bulk actions
  $('select-all-people').addEventListener('change', (e) => {
    const visible = getFilteredPeople();
    if (e.target.checked) visible.forEach((p) => state.selectedIds.add(p.id));
    else state.selectedIds.clear();
    updateBulkBar();
    renderPeople();
  });

  $('bulk-reveal').addEventListener('click', () => {
    let n = 0;
    for (const id of state.selectedIds) {
      if (!state.revealedEmails.has(id) && chargeCredits(1, `Bulk email reveal`)) {
        state.revealedEmails.add(id);
        n++;
      }
    }
    $('kpi-revealed').textContent = String(state.revealedEmails.size);
    renderPeople();
    toast(`Revealed ${n} email(s)`);
  });

  $('bulk-list').addEventListener('click', () => {
    const target = state.lists[0];
    for (const id of state.selectedIds) {
      if (!target.contactIds.includes(id)) target.contactIds.push(id);
    }
    renderLists();
    toast(`Saved ${state.selectedIds.size} contact(s) to "${target.name}"`);
  });

  $('bulk-seq').addEventListener('click', () => {
    state.sequences[0].enrolled += state.selectedIds.size;
    renderSequences();
    toast(`Enrolled ${state.selectedIds.size} contact(s) in sequence`);
  });

  // Create new list
  $('form-new-list').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('new-list-name');
    const name = input.value.trim();
    if (!name) return;
    state.lists.push({ id: `l${Date.now()}`, name, contactIds: [] });
    input.value = '';
    renderLists();
    toast(`Created list "${name}"`);
  });

  // Waterfall enrich simulator
  $('enrich-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chargeCredits(1, 'Waterfall match API')) return;
    const name = $('enrich-name').value.trim();
    const domain = $('enrich-domain').value.trim().toLowerCase();
    const slug = name.toLowerCase().replace(/[^a-z\s]/g, '').trim().split(/\s+/).join('.');
    const result = $('enrich-result');
    result.hidden = true;
    $('enrich-state').textContent = 'RUNNING...';
    const steps = Array.from(document.querySelectorAll('.wf-step'));
    steps.forEach((s) => {
      s.classList.remove('is-done', 'is-miss');
      s.querySelector('.wf-status').textContent = 'waiting';
    });

    const timeline = [
      { idx: 0, delay: 280, cls: 'is-miss', txt: 'no direct hit' },
      { idx: 1, delay: 620, cls: 'is-done', txt: 'MX valid (Google Workspace)' },
      { idx: 2, delay: 980, cls: 'is-done', txt: '250 OK (verified)' },
      { idx: 3, delay: 1320, cls: 'is-done', txt: 'appended title & LinkedIn' },
    ];
    timeline.forEach((t) => {
      setTimeout(() => {
        steps[t.idx].classList.add(t.cls);
        steps[t.idx].querySelector('.wf-status').textContent = t.txt;
        if (t.idx === 3) {
          $('enrich-state').textContent = 'MATCHED';
          result.hidden = false;
          result.textContent = `MATCHED: ${name} -> ${slug}@${domain} | Confidence: 96% | Cost: 1 credit`;
          logActivity('API', `Waterfall match verified ${slug}@${domain}.`);
          toast(`Enriched ${slug}@${domain} (-1 credit)`);
        }
      }, t.delay);
    });
  });

  // Top up credits
  $('btn-topup').addEventListener('click', () => {
    logCredit(500, 'Demo wallet top-up');
    toast('Added +500 demo credits');
  });

  // CSV export helper
  function downloadCSV(rows, filename) {
    const header = ['Name', 'Title', 'Company', 'Domain', 'Email', 'Location', 'Intent'];
    const lines = [
      header.join(','),
      ...rows.map((p) => {
        const comp = companyMap.get(p.companyId);
        const email = state.revealedEmails.has(p.id) ? p.email : maskEmail(p.email);
        return [p.name, p.title, comp?.name || '', comp?.domain || '', email, p.location, p.intent]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',');
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    toast(`Exported ${rows.length} row(s) to ${filename}`);
  }

  $('btn-export-top').addEventListener('click', () => {
    downloadCSV(getFilteredPeople(), 'meridian-leads.csv');
  });

  // View switching
  document.querySelectorAll('.rail-item[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-view');
      state.view = target;
      document.querySelectorAll('.rail-item').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('is-active'));
      $(`view-${target}`).classList.add('is-active');
    });
  });

  // Global search + Ctrl+K shortcut
  $('global-search').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderPeople();
    renderCompanies();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('global-search').focus();
    }
    if (e.key === 'Escape') $('contact-drawer').hidden = true;
  });

  // Boot
  initFilters();
  renderPeople();
  renderCompanies();
  renderLists();
  renderSequences();
})();
