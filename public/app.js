const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");
let rows = [];
const NS = "http://www.w3.org/2000/svg";
function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}
function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}
function drawChart(key) {
  chart.replaceChildren();
  // TODO 1: получите максимальное значение rows по ключу key.
  if (!rows.length) return;
  const values = rows.map(item => item[key]);
  const maxValue = Math.max(...values);
  const average = values.reduce((acc, n) => acc + n, 0) / rows.length;

  // TODO 2: определите ширину столбца и масштаб по высоте.
  const bottom = 310;
  const plotHeight = bottom - 42;
  const step = 620 / rows.length;
  const width = step * 0.65;
  const scale = plotHeight / (maxValue || 1);
  const averageY = bottom - average * scale;

  // TODO 3: в цикле создайте <rect> и <text> для каждого месяца через svgElement.
  for (let i = 0; i < rows.length; i++) {
    const x = 10 + step * i + step / 2;
    const height = values[i] * scale;
    const y = bottom - height;
    const bar = svgElement("rect", {
      x: x - width / 2, y, width, height, fill: "#3158d5"
    });
    const month = svgElement("text", {
      x, y: bottom + 27, "text-anchor": "middle"
    }, rows[i].month);
    let labelY = y - 10;
    if (labelY > averageY - 6 && labelY < averageY + 20)
      labelY = averageY - 6;
    const value = svgElement("text", {
      x, y: labelY, "text-anchor": "middle"
    }, values[i]);

    // TODO 4: добавьте элементы в chart, не забыв подписи значений и ось X.
    chart.append(bar, month, value);
  }
  chart.append(svgElement("line", {
    x1: 10, x2: 630, y1: bottom, y2: bottom, stroke: "#16243a"
  }));
  chart.append(svgElement("line", {
    x1: 10, x2: 640, y1: averageY, y2: averageY, stroke: "#b63b12", "stroke-width": 2
  }));
  chart.append(svgElement("text", {
    x: 646, y: averageY + 5, fill: "#992f10"
  }, "Среднее: " + average));
  chart.setAttribute("aria-label", metricHeader.textContent + " по месяцам. Среднее: " + average);
}
function updateDashboard() {
  const key = metric.value;
  metricHeader.textContent = key === "visits" ? "Посещения" : "Заявки";
  // TODO 5: вызовите drawChart(key) и renderTable(key).
  drawChart(key);
  renderTable(key);

  // TODO 6: вычислите сумму и максимум, обновите sum, max, metricHeader.
  if (!rows.length) {
    sum.textContent = "-";
    max.textContent = "-";
    chart.setAttribute("aria-label", "Нет данных");
    status.textContent = "Нет данных за период";
    return;
  }
  const values = rows.map(item => item[key]);
  sum.textContent = values.reduce((acc, n) => acc + n, 0);
  max.textContent = Math.max(...values);
}
async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";
    // TODO 7: вызовите updateDashboard.
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
// TODO 8: подпишитесь на изменение metric и на кнопку reload.
metric.addEventListener("change", updateDashboard);
document.querySelector("#reload").addEventListener("click", loadMetrics);
loadMetrics();
