/* ===== Visual SQL Query Builder — 100% client-side ===== */
(function () {
  'use strict';

  /* ---------- Schema ---------- */
  const SCHEMA = {
    users: { columns: [
      { name: 'id', type: 'INT' },
      { name: 'name', type: 'VARCHAR' },
      { name: 'email', type: 'VARCHAR' },
      { name: 'status', type: 'VARCHAR' },
      { name: 'created_at', type: 'DATE' }
    ]},
    orders: { columns: [
      { name: 'id', type: 'INT' },
      { name: 'user_id', type: 'INT' },
      { name: 'total', type: 'DECIMAL' },
      { name: 'status', type: 'VARCHAR' },
      { name: 'created_at', type: 'DATE' }
    ]},
    products: { columns: [
      { name: 'id', type: 'INT' },
      { name: 'name', type: 'VARCHAR' },
      { name: 'category', type: 'VARCHAR' },
      { name: 'price', type: 'DECIMAL' },
      { name: 'stock', type: 'INT' }
    ]}
  };
  const TABLES = Object.keys(SCHEMA);

  /* ---------- Operator sets by column type ---------- */
  const OPS = {
    string: ['=', '!=', 'LIKE', 'IN', 'IS NULL', 'IS NOT NULL'],
    number: ['=', '!=', '>', '>=', '<', '<=', 'IS NULL', 'IS NOT NULL'],
    date: ['=', '!=', '>', '>=', '<', '<=', 'IS NULL', 'IS NOT NULL']
  };
  const NULL_OPS = { 'IS NULL': true, 'IS NOT NULL': true };

  function opsForType(type) {
    if (type === 'VARCHAR') return OPS.string;
    if (type === 'INT' || type === 'DECIMAL') return OPS.number;
    return OPS.date;
  }

  /* ---------- DOM refs ---------- */
  const $ = (id) => document.getElementById(id);
  const builderRoot = $('builder-root');
  const sqlOutput = $('sql-output');
  const dialectSelect = $('dialect-select');
  const copyBtn = $('copy-sql-btn');
  const sampleBtn = $('sample-btn');
  const resetBtn = $('reset-btn');

  /* ---------- Schema helpers ---------- */

  function colType(qualified) {
    const parts = qualified.split('.');
    if (parts.length !== 2) return null;
    const t = SCHEMA[parts[0]];
    if (!t) return null;
    const c = t.columns.find((c) => c.name === parts[1]);
    return c ? c.type : null;
  }

  function fromValue() {
    const el = $('from-table');
    return el ? el.value : 'users';
  }

  function joinRows() {
    return Array.prototype.slice.call(builderRoot.querySelectorAll('.join-row'));
  }

  function whereRows() {
    return Array.prototype.slice.call(builderRoot.querySelectorAll('.where-row'));
  }

  /* Tables currently in the query (FROM + join targets, deduped) */
  function currentTables() {
    const tables = [fromValue()];
    joinRows().forEach((row) => {
      const t = row.querySelector('.j-table').value;
      if (t && tables.indexOf(t) === -1) tables.push(t);
    });
    return tables;
  }

  /* All qualified columns available to the query */
  function allColumns() {
    const cols = [];
    currentTables().forEach((t) => {
      SCHEMA[t].columns.forEach((c) => {
        cols.push({ v: t + '.' + c.name, type: c.type });
      });
    });
    return cols;
  }

  /* ---------- Option builders ---------- */

  function colOptions(selected) {
    const cols = allColumns();
    let html = '<option value="">— select column —</option>';
    cols.forEach((c) => {
      html += '<option value="' + c.v + '"' + (c.v === selected ? ' selected' : '') + '>' + c.v + '</option>';
    });
    return html;
  }

  function joinTableOptions(selected) {
    const from = fromValue();
    let html = '';
    TABLES.forEach((t) => {
      if (t === from) return;
      html += '<option value="' + t + '"' + (t === selected ? ' selected' : '') + '>' + t + '</option>';
    });
    return html;
  }

  /* ---------- Row factories ---------- */

  function addJoinRow(preset) {
    const wrap = $('join-rows');
    const row = document.createElement('div');
    row.className = 'builder-row join-row';
    row.innerHTML =
      '<select class="builder-select j-type" aria-label="Join type">' +
        ['INNER', 'LEFT', 'RIGHT'].map((t) => '<option' + (preset && preset.type === t ? ' selected' : '') + '>' + t + '</option>').join('') +
      '</select>' +
      '<select class="builder-select j-table" aria-label="Join table">' + joinTableOptions(preset && preset.table) + '</select>' +
      '<select class="builder-select j-left" aria-label="Left column"></select>' +
      '<span class="row-eq">=</span>' +
      '<select class="builder-select j-right" aria-label="Right column"></select>' +
      '<button type="button" class="btn-remove j-remove" aria-label="Remove join">✕</button>';
    wrap.appendChild(row);
    refreshJoinRow(row);
    return row;
  }

  function addWhereRow(preset) {
    const wrap = $('where-rows');
    const row = document.createElement('div');
    row.className = 'builder-row where-row';
    row.innerHTML =
      '<select class="builder-select w-col" aria-label="Filter column"></select>' +
      '<select class="builder-select w-op" aria-label="Operator"></select>' +
      '<input type="text" class="builder-input w-value" placeholder="value" aria-label="Filter value">' +
      '<button type="button" class="btn-remove w-remove" aria-label="Remove condition">✕</button>';
    wrap.appendChild(row);
    if (preset) {
      if (preset.col) row.querySelector('.w-col').value = preset.col;
      if (preset.value !== undefined) row.querySelector('.w-value').value = preset.value;
    }
    refreshWhereRow(row);
    return row;
  }

  /* ---------- Refresh helpers (keep selections valid) ---------- */

  function refreshJoinRow(row) {
    const jTable = row.querySelector('.j-table').value;
    const leftSel = row.querySelector('.j-left');
    const rightSel = row.querySelector('.j-right');
    const prevLeft = leftSel.value;
    const prevRight = rightSel.value;

    // Left column: any column in the query except the join target's table
    let leftHtml = '';
    allColumns().forEach((c) => {
      if (c.v.split('.')[0] === jTable) return;
      leftHtml += '<option value="' + c.v + '"' + (c.v === prevLeft ? ' selected' : '') + '>' + c.v + '</option>';
    });
    leftSel.innerHTML = leftHtml || '<option value="">—</option>';

    // Right column: columns of the join target table
    let rightHtml = '';
    SCHEMA[jTable].columns.forEach((c) => {
      const v = jTable + '.' + c.name;
      rightHtml += '<option value="' + v + '"' + (v === prevRight ? ' selected' : '') + '>' + v + '</option>';
    });
    rightSel.innerHTML = rightHtml;
  }

  function refreshWhereRow(row) {
    const colSel = row.querySelector('.w-col');
    const opSel = row.querySelector('.w-op');
    const valInput = row.querySelector('.w-value');
    const prevCol = colSel.value;
    const prevOp = opSel.value;

    colSel.innerHTML = colOptions(prevCol);
    const type = colType(colSel.value);
    const ops = type ? opsForType(type) : OPS.string;
    let opHtml = '';
    ops.forEach((o) => {
      opHtml += '<option value="' + o + '"' + (o === prevOp ? ' selected' : '') + '>' + o + '</option>';
    });
    opSel.innerHTML = opHtml;
    if (ops.indexOf(prevOp) === -1) opSel.value = ops[0];

    const isNullOp = NULL_OPS[opSel.value];
    valInput.style.display = isNullOp ? 'none' : '';
    valInput.disabled = isNullOp;
  }

  function rebuildCheckboxGroup(containerId, name, items, checkedSet, showType) {
    const wrap = $(containerId);
    let html = '';
    items.forEach((it) => {
      const checked = checkedSet.has(it.v) ? ' checked' : '';
      html += '<label class="check-item"><input type="checkbox" name="' + name + '" value="' + it.v + '"' + checked + '>' +
        '<span>' + it.label + '</span>' +
        (showType && it.type ? '<span class="check-type">' + it.type + '</span>' : '') +
        '</label>';
    });
    wrap.innerHTML = html || '<span style="color:#64748b;font-size:0.85rem;">No columns in query yet.</span>';
  }

  function refreshColumnOptions() {
    const cols = allColumns();

    // SELECT column checkboxes (preserve checked)
    const selCols = $('sel-cols');
    const starChecked = selCols.querySelector('input[name="sel-star"]');
    const starWasChecked = starChecked ? starChecked.checked : false;
    const checkedCols = new Set();
    selCols.querySelectorAll('input[name="sel-col"]:checked').forEach((c) => checkedCols.add(c.value));
    rebuildCheckboxGroup('sel-cols', 'sel-col',
      cols.map((c) => ({ v: c.v, label: c.v, type: c.type })), checkedCols, true);
    selCols.insertAdjacentHTML('afterbegin',
      '<label class="check-item"><input type="checkbox" name="sel-star" value="*"' + (starWasChecked ? ' checked' : '') + '>' +
      '<span>* (all columns)</span></label>');

    // Aggregate checkboxes: COUNT(*) + SUM/AVG/MIN/MAX on DECIMAL cols in query
    const checkedAggs = new Set();
    $('sel-aggs').querySelectorAll('input[name="sel-agg"]:checked').forEach((c) => checkedAggs.add(c.value));
    const aggItems = [{ v: 'COUNT|*', label: 'COUNT(*)', type: 'aggregate' }];
    cols.forEach((c) => {
      if (c.type !== 'DECIMAL') return;
      ['SUM', 'AVG', 'MIN', 'MAX'].forEach((fn) => {
        aggItems.push({ v: fn + '|' + c.v, label: fn + '(' + c.v + ')', type: 'aggregate' });
      });
    });
    rebuildCheckboxGroup('sel-aggs', 'sel-agg', aggItems, checkedAggs, true);

    // GROUP BY checkboxes
    const checkedGrp = new Set();
    $('grp-cols').querySelectorAll('input[name="grp-col"]:checked').forEach((c) => checkedGrp.add(c.value));
    rebuildCheckboxGroup('grp-cols', 'grp-col',
      cols.map((c) => ({ v: c.v, label: c.v, type: c.type })), checkedGrp, true);

    // FROM-side join table options (exclude current FROM)
    joinRows().forEach(refreshJoinRow);

    // WHERE rows: refresh column options + operators
    whereRows().forEach(refreshWhereRow);

    // ORDER BY options
    const orderSel = $('order-col');
    const prevOrder = orderSel.value;
    let orderHtml = '<option value="">— none —</option>';
    cols.forEach((c) => {
      orderHtml += '<option value="' + c.v + '"' + (c.v === prevOrder ? ' selected' : '') + '>' + c.v + '</option>';
    });
    orderSel.innerHTML = orderHtml;
  }

  /* ---------- SQL generation ---------- */

  function qIdent(name) {
    const dialect = dialectSelect.value;
    const parts = name.split('.');
    const q = dialect === 'MySQL' ? (t) => '`' + t + '`' : (t) => '"' + t + '"';
    return parts.map(q).join('.');
  }

  function sqlString(s) {
    return "'" + s.replace(/'/g, "''") + "'";
  }

  function literalFor(type, raw) {
    const v = raw.trim();
    if (type === 'INT' || type === 'DECIMAL') return v;
    return sqlString(v); // VARCHAR and DATE quoted as strings
  }

  function buildCondition(row) {
    const col = row.querySelector('.w-col').value;
    const op = row.querySelector('.w-op').value;
    const val = row.querySelector('.w-value').value;
    if (!col || !op) return null;
    if (NULL_OPS[op]) return qIdent(col) + ' ' + op;
    if (!val.trim()) return null;

    if (op === 'IN') {
      const items = val.split(',').map((s) => s.trim()).filter(Boolean);
      if (!items.length) return null;
      const type = colType(col);
      const list = items.map((it) => (type === 'INT' || type === 'DECIMAL') ? it : sqlString(it)).join(', ');
      return qIdent(col) + ' IN (' + list + ')';
    }
    return qIdent(col) + ' ' + op + ' ' + literalFor(colType(col), val);
  }

  function generateSQL() {
    const lines = [];

    // SELECT
    const selectItems = [];
    const star = builderRoot.querySelector('input[name="sel-star"]');
    if (star && star.checked) selectItems.push('*');
    builderRoot.querySelectorAll('input[name="sel-col"]:checked').forEach((c) => {
      selectItems.push(qIdent(c.value));
    });
    builderRoot.querySelectorAll('input[name="sel-agg"]:checked').forEach((c) => {
      const parts = c.value.split('|');
      selectItems.push(parts[0] === 'COUNT' ? 'COUNT(*)' : parts[0] + '(' + qIdent(parts[1]) + ')');
    });
    if (!selectItems.length) selectItems.push('*');
    lines.push('SELECT ' + selectItems.join(', '));

    // FROM
    lines.push('FROM ' + qIdent(fromValue()));

    // JOINs
    joinRows().forEach((row) => {
      const type = row.querySelector('.j-type').value;
      const table = row.querySelector('.j-table').value;
      const left = row.querySelector('.j-left').value;
      const right = row.querySelector('.j-right').value;
      if (!table || !left || !right) return;
      lines.push(type + ' JOIN ' + qIdent(table) + ' ON ' + qIdent(left) + ' = ' + qIdent(right));
    });

    // WHERE
    const conds = whereRows().map(buildCondition).filter(Boolean);
    if (conds.length) {
      lines.push('WHERE ' + conds[0]);
      for (let i = 1; i < conds.length; i++) lines.push('  AND ' + conds[i]);
    }

    // GROUP BY
    const grp = [];
    builderRoot.querySelectorAll('input[name="grp-col"]:checked').forEach((c) => grp.push(qIdent(c.value)));
    if (grp.length) lines.push('GROUP BY ' + grp.join(', '));

    // ORDER BY
    const orderCol = $('order-col').value;
    if (orderCol) {
      lines.push('ORDER BY ' + qIdent(orderCol) + ' ' + $('order-dir').value);
    }

    // LIMIT
    const limit = parseInt($('limit-input').value, 10);
    if (!isNaN(limit) && limit > 0) lines.push('LIMIT ' + limit);

    sqlOutput.textContent = lines.join('\n') + ';';
  }

  /* ---------- Builder skeleton ---------- */

  function renderBuilder() {
    builderRoot.innerHTML =
      '<div class="builder-block">' +
        '<h3 class="builder-heading">SELECT</h3>' +
        '<div class="check-grid" id="sel-cols"></div>' +
        '<div class="check-grid agg-grid" id="sel-aggs"></div>' +
      '</div>' +
      '<div class="builder-block">' +
        '<h3 class="builder-heading">FROM</h3>' +
        '<select id="from-table" class="builder-select" aria-label="Main table"></select>' +
      '</div>' +
      '<div class="builder-block">' +
        '<h3 class="builder-heading">JOIN' +
          '<button type="button" id="add-join-btn" class="btn btn-secondary">+ Add JOIN</button>' +
        '</h3>' +
        '<div id="join-rows"></div>' +
      '</div>' +
      '<div class="builder-block">' +
        '<h3 class="builder-heading">WHERE' +
          '<button type="button" id="add-where-btn" class="btn btn-secondary">+ Add condition</button>' +
        '</h3>' +
        '<div id="where-rows"></div>' +
      '</div>' +
      '<div class="builder-block">' +
        '<h3 class="builder-heading">GROUP BY</h3>' +
        '<div class="check-grid" id="grp-cols"></div>' +
      '</div>' +
      '<div class="builder-block">' +
        '<h3 class="builder-heading">ORDER BY &amp; LIMIT</h3>' +
        '<div class="builder-row">' +
          '<select id="order-col" class="builder-select" aria-label="Order by column"></select>' +
          '<select id="order-dir" class="builder-select" aria-label="Sort direction">' +
            '<option value="ASC">ASC</option><option value="DESC">DESC</option>' +
          '</select>' +
          '<label class="builder-field"><span class="builder-label">LIMIT</span>' +
            '<input type="number" id="limit-input" class="builder-input" min="1" step="1" placeholder="e.g. 10" aria-label="Row limit">' +
          '</label>' +
        '</div>' +
      '</div>';

    // FROM table options
    const fromSel = $('from-table');
    fromSel.innerHTML = TABLES.map((t) => '<option value="' + t + '"' + (t === 'users' ? ' selected' : '') + '>' + t + '</option>').join('');
  }

  function resetBuilder() {
    renderBuilder();
    // one empty WHERE row to start
    addWhereRow();
    refreshColumnOptions();
    generateSQL();
  }

  function loadSample() {
    resetBuilder();
    // JOIN orders ON users.id = orders.user_id
    addJoinRow({ type: 'INNER', table: 'orders' });
    const jrow = joinRows()[joinRows().length - 1];
    jrow.querySelector('.j-left').value = 'users.id';
    jrow.querySelector('.j-right').value = 'orders.user_id';
    refreshJoinRow(jrow);

    refreshColumnOptions();

    // SELECT users.name, orders.total
    builderRoot.querySelectorAll('input[name="sel-col"]').forEach((cb) => {
      cb.checked = cb.value === 'users.name' || cb.value === 'orders.total';
    });

    // WHERE orders.total > 100
    const wrow = whereRows()[whereRows().length - 1];
    wrow.querySelector('.w-col').value = 'orders.total';
    refreshWhereRow(wrow);
    wrow.querySelector('.w-op').value = '>';
    wrow.querySelector('.w-value').value = '100';

    // ORDER BY orders.total DESC, LIMIT 10
    $('order-col').value = 'orders.total';
    $('order-dir').value = 'DESC';
    $('limit-input').value = '10';

    generateSQL();
  }

  /* ---------- Events ---------- */

  builderRoot.addEventListener('change', function (e) {
    const t = e.target;
    if (t.id === 'from-table') {
      refreshColumnOptions();
    } else if (t.classList.contains('j-table')) {
      refreshJoinRow(t.closest('.join-row'));
    } else if (t.classList.contains('w-col') || t.classList.contains('w-op')) {
      refreshWhereRow(t.closest('.where-row'));
    }
    generateSQL();
  });

  builderRoot.addEventListener('input', function (e) {
    if (e.target.id === 'limit-input' || e.target.classList.contains('w-value')) {
      generateSQL();
    }
  });

  builderRoot.addEventListener('click', function (e) {
    const t = e.target;
    if (t.id === 'add-join-btn') {
      addJoinRow();
      refreshColumnOptions();
      generateSQL();
    } else if (t.id === 'add-where-btn') {
      addWhereRow();
      refreshColumnOptions();
      generateSQL();
    } else if (t.classList.contains('j-remove')) {
      t.closest('.join-row').remove();
      refreshColumnOptions();
      generateSQL();
    } else if (t.classList.contains('w-remove')) {
      t.closest('.where-row').remove();
      generateSQL();
    }
  });

  dialectSelect.addEventListener('change', generateSQL);

  sampleBtn.addEventListener('click', loadSample);
  resetBtn.addEventListener('click', resetBuilder);

  copyBtn.addEventListener('click', function () {
    const text = sqlOutput.textContent;
    if (!text) return;
    const done = () => {
      const original = this.textContent;
      this.textContent = 'Copied!';
      setTimeout(() => { this.textContent = original; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* give up */ }
    document.body.removeChild(ta);
    done();
  }

  /* ---------- Init ---------- */
  resetBuilder();
})();
