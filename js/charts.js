let activeChart = null;

const DARK_SOFT_COLORS = [
  "rgba(124, 147, 255, 0.82)", // Indigo suave
  "rgba(56, 189, 248, 0.78)",  // Azul céu
  "rgba(52, 211, 153, 0.78)",  // Menta
  "rgba(251, 191, 36, 0.78)",  // Âmbar suave
  "rgba(248, 113, 113, 0.78)", // Coral suave
  "rgba(167, 139, 250, 0.8)",  // Lavanda
  "rgba(244, 114, 182, 0.78)", // Rosa suave
  "rgba(45, 212, 191, 0.78)",  // Turquesa
];

function renderChart(canvas, type, labels, values, datasetLabel) {
  if (activeChart) {
    activeChart.destroy();
  }

  const backgroundColors =
    type === "line"
      ? "rgba(124, 147, 255, 0.16)"
      : labels.map((_, i) => DARK_SOFT_COLORS[i % DARK_SOFT_COLORS.length]);

  activeChart = new Chart(canvas, {
    type,
    data: {
      labels,
      datasets: [
        {
          label: datasetLabel,
          data: values,
          backgroundColor: backgroundColors,
          borderColor:
            type === "line"
              ? "rgba(124, 147, 255, 0.95)"
              : type === "doughnut"
                ? "#151e31"
                : "transparent",
          borderWidth: type === "line" ? 2.5 : type === "doughnut" ? 3 : 0,
          borderRadius: type === "bar" ? 10 : 0,
          borderSkipped: false,
          fill: type === "line",
          tension: 0.4,
          pointRadius: type === "line" ? 4 : 0,
          pointBackgroundColor: "#151e31",
          pointBorderColor: "rgba(124, 147, 255, 0.95)",
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: type === "doughnut" ? "68%" : undefined,
      animation: {
        duration: 600,
        easing: "easeOutQuart",
      },
      plugins: {
        legend: {
          display: type === "doughnut",
          position: "bottom",
          labels: {
            color: "#cbd5e1",
            padding: 18,
            usePointStyle: true,
          },
        },
      },
      scales:
        type === "doughnut"
          ? {}
          : {
              x: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: "#94a3b8" },
              },
              y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: "rgba(148, 163, 184, 0.1)" },
                ticks: { color: "#94a3b8" },
              },
            },
    },
  });
}