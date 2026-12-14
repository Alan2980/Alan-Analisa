const FALLBACK_CSV = `Mes,Categoria,Vendas,Clientes
Janeiro,Eletronicos,14500,32
Fevereiro,Roupas,9800,54
Marco,Eletronicos,18200,41
Abril,Alimentos,7400,89
Maio,Roupas,12300,63
Junho,Eletronicos,21000,48`;

const state = {
  headers: [],
  rows: [],
};

const csvInput = document.getElementById("csvInput");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const fileNameEl = document.getElementById("fileName");
const categorySelect = document.getElementById("categorySelect");
const valueSelect = document.getElementById("valueSelect");
const chartTypeSelect = document.getElementById("chartTypeSelect");
const searchInput = document.getElementById("searchInput");
const chartCanvas = document.getElementById("analysisChart");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const addRowForm = document.getElementById("addRowForm");
const dynamicFormFields = document.getElementById("dynamicFormFields");
const menuToggleBtn = document.getElementById("menuToggleBtn");
const actionsMenu = document.getElementById("actionsMenu");
const tableBody = document.getElementById("tableBody");

function formatNumber(num) {
  return num.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

function getNumericColumns(headers, rows) {
  return headers.filter((header) =>
    rows.some((row) => !Number.isNaN(parseNumber(row[header])))
  );
}

function populateSelects() {
  const numericCols = getNumericColumns(state.headers, state.rows);

  categorySelect.innerHTML = state.headers
    .map((h) => `<option value="${h}">${h}</option>`)
    .join("");

  valueSelect.innerHTML = numericCols
    .map((h) => `<option value="${h}">${h}</option>`)
    .join("");

  if (numericCols.length > 0) {
    valueSelect.value = numericCols[0];
  }
}

function renderAddForm() {
  const numericCols = getNumericColumns(state.headers, state.rows);

  dynamicFormFields.innerHTML = state.headers
    .map((header) => {
      const isNumeric = numericCols.includes(header);
      return `
        <div class="control-group">
          <label for="input_${header}">${header}</label>
          <input
            type="text"
            id="input_${header}"
            name="${header}"
            ${isNumeric ? 'inputmode="decimal" placeholder="Ex: 1500"' : `placeholder="Digite ${header}"`}
            required
          />
        </div>
      `;
    })
    .join("");
}

function updateKPIsAndChart() {
  const categoryCol = categorySelect.value;
  const valueCol = valueSelect.value;
  const chartType = chartTypeSelect.value;

  if (!categoryCol || !valueCol) return;

  const grouped = new Map();
  const numericValues = [];

  state.rows.forEach((row) => {
    const val = parseNumber(row[valueCol]);
    if (Number.isNaN(val)) return;

    numericValues.push(val);
    const key = row[categoryCol] || "Sem categoria";
    grouped.set(key, (grouped.get(key) || 0) + val);
  });

  const sum = numericValues.reduce((acc, n) => acc + n, 0);
  const avg = numericValues.length ? sum / numericValues.length : 0;
  const max = numericValues.length ? Math.max(...numericValues) : 0;

  document.getElementById("kpiRows").textContent = formatNumber(state.rows.length);
  document.getElementById("kpiSum").textContent = formatNumber(sum);
  document.getElementById("kpiAvg").textContent = formatNumber(avg);
  document.getElementById("kpiMax").textContent = formatNumber(max);

  renderChart(
    chartCanvas,
    chartType,
    Array.from(grouped.keys()),
    Array.from(grouped.values()),
    valueCol
  );
}

function renderTable(filterText = "") {
  const tableHead = document.getElementById("tableHead");
  const query = filterText.trim().toLowerCase();

  tableHead.innerHTML = `
    <tr>
      ${state.headers.map((h) => `<th>${h}</th>`).join("")}
      <th class="no-print">Ações</th>
    </tr>
  `;

  const filteredRows = state.rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) =>
      !query
        ? true
        : state.headers.some((h) => String(row[h]).toLowerCase().includes(query))
    )
    .slice(0, 50);

  tableBody.innerHTML = filteredRows
    .map(
      ({ row, index }) => `
        <tr>
          ${state.headers.map((h) => `<td>${row[h]}</td>`).join("")}
          <td class="no-print">
            <button type="button" class="btn-delete" data-index="${index}">Excluir</button>
          </td>
        </tr>
      `
    )
    .join("");
}

function loadCSVText(text, label) {
  const parsed = parseCSV(text);
  if (!parsed.headers.length) return;

  state.headers = parsed.headers;
  state.rows = parsed.rows;
  fileNameEl.textContent = label;

  populateSelects();
  renderAddForm();
  updateKPIsAndChart();
  renderTable(searchInput.value);
}

csvInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => loadCSVText(e.target.result, file.name);
  reader.readAsText(file, "UTF-8");
});

loadSampleBtn.addEventListener("click", async () => {
  try {
    const response = await fetch("data/exemplo.csv");
    if (!response.ok) throw new Error("Falha ao buscar CSV");
    const text = await response.text();
    loadCSVText(text, "data/exemplo.csv");
  } catch {
    loadCSVText(FALLBACK_CSV, "Dados de exemplo (embutidos)");
  }
});

categorySelect.addEventListener("change", updateKPIsAndChart);
valueSelect.addEventListener("change", updateKPIsAndChart);
chartTypeSelect.addEventListener("change", updateKPIsAndChart);
searchInput.addEventListener("input", (e) => renderTable(e.target.value));

addRowForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newRow = {};
  state.headers.forEach((header) => {
    const input = addRowForm.elements[header];
    newRow[header] = input ? input.value.trim() : "";
  });

  state.rows.push(newRow);
  addRowForm.reset();

  updateKPIsAndChart();
  renderTable(searchInput.value);
});

tableBody.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".btn-delete");
  if (!deleteBtn) return;

  const rowIndex = Number(deleteBtn.dataset.index);
  if (Number.isNaN(rowIndex)) return;

  state.rows.splice(rowIndex, 1);
  updateKPIsAndChart();
  renderTable(searchInput.value);
});

exportPdfBtn.addEventListener("click", async () => {
  const originalText = exportPdfBtn.textContent;
  exportPdfBtn.disabled = true;
  exportPdfBtn.textContent = "Gerando PDF...";

  const chartImageSrc = chartCanvas.toDataURL("image/png", 1.0);
  const now = new Date().toLocaleString("pt-BR");

  const tableClone = document.querySelector(".table-wrapper table").cloneNode(true);
  tableClone.querySelectorAll(".no-print").forEach((el) => el.remove());
  const tableHtml = tableClone.outerHTML;

  const pdfHtml = `
    <div style="width: 100%; padding: 24px 28px; background: #0b1120; color: #e2e8f0; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; box-sizing: border-box;">
      <div style="display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid rgba(148,163,184,0.2); padding-bottom:14px; margin-bottom:18px;">
        <div>
          <h1 style="font-size:22px; color:#7c93ff; margin:0;">Alan Analisa — Relatório</h1>
          <p style="font-size:12px; color:#94a3b8; margin:4px 0 0;">
            Arquivo: <strong style="color:#e2e8f0;">${fileNameEl.textContent}</strong> |
            Análise: <strong style="color:#e2e8f0;">${categorySelect.value} × ${valueSelect.value}</strong>
          </p>
        </div>
        <span style="font-size:11px; color:#94a3b8;">Gerado em ${now}</span>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:12px; margin-bottom:18px;">
        <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:14px;">
          <div style="font-size:11px; color:#94a3b8;">Total de Registros</div>
          <div style="font-size:20px; font-weight:700; color:#f8fafc; margin-top:4px;">${document.getElementById("kpiRows").textContent}</div>
        </div>
        <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:14px;">
          <div style="font-size:11px; color:#94a3b8;">Soma</div>
          <div style="font-size:20px; font-weight:700; color:#f8fafc; margin-top:4px;">${document.getElementById("kpiSum").textContent}</div>
        </div>
        <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:14px;">
          <div style="font-size:11px; color:#94a3b8;">Média</div>
          <div style="font-size:20px; font-weight:700; color:#f8fafc; margin-top:4px;">${document.getElementById("kpiAvg").textContent}</div>
        </div>
        <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:14px;">
          <div style="font-size:11px; color:#94a3b8;">Maior Valor</div>
          <div style="font-size:20px; font-weight:700; color:#f8fafc; margin-top:4px;">${document.getElementById("kpiMax").textContent}</div>
        </div>
      </div>

      <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:16px; margin-bottom:18px; break-inside:avoid;">
        <div style="font-size:14px; font-weight:600; color:#f1f5f9; margin-bottom:10px;">Visualização</div>
        <img src="${chartImageSrc}" style="width:100%; max-height:250px; object-fit:contain; display:block;" />
      </div>

      <div style="background:#151e31; border:1px solid rgba(148,163,184,0.16); border-radius:12px; padding:16px;">
        <div style="font-size:14px; font-weight:600; color:#f1f5f9; margin-bottom:10px;">Prévia dos Dados</div>
        ${tableHtml}
      </div>
    </div>
  `;

  const options = {
    margin: 0,
    filename: "alan-analisa-relatorio.pdf",
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      backgroundColor: "#0b1120",
      useCORS: true,
    },
    jsPDF: {
      unit: "mm",
      format: "a4",
      orientation: "landscape",
    },
  };

  try {
    await html2pdf().set(options).from(pdfHtml).save();
  } finally {
    exportPdfBtn.disabled = false;
    exportPdfBtn.textContent = originalText;
  }
});

menuToggleBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  const isOpen = actionsMenu.classList.toggle("open");
  menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
});

actionsMenu.addEventListener("click", () => {
  actionsMenu.classList.remove("open");
  menuToggleBtn.setAttribute("aria-expanded", "false");
});

document.addEventListener("click", (event) => {
  if (!menuToggleBtn.contains(event.target) && !actionsMenu.contains(event.target)) {
    actionsMenu.classList.remove("open");
    menuToggleBtn.setAttribute("aria-expanded", "false");
  }
});

// Carrega os dados de exemplo automaticamente ao abrir a página
loadSampleBtn.click();