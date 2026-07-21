import { Component, Input, OnChanges, inject, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { BaseChartDirective } from "ng2-charts";
import { ChartConfiguration, ChartData } from "chart.js";
import { HistorialResumenItem } from "../../models/historial.models";

@Component({
  selector: "app-historial-chart",
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
      <div class="flex items-center gap-2 mb-4">
        <span class="text-sm font-bold text-gray-700">Ingresos diarios</span>
        <span class="flex items-center gap-1.5 text-[10px] text-gray-500 ml-auto">
          <span class="w-3 h-3 rounded-sm bg-emerald-400"></span> Efectivo
          <span class="w-3 h-3 rounded-sm bg-sky-400"></span> QR
        </span>
      </div>
      <div class="relative h-64 sm:h-80">
        @if (chartData(); as cdata) {
          <canvas
            baseChart
            [type]="'bar'"
            [data]="cdata"
            [options]="chartOptions"
            class="w-full h-full"
          >
          </canvas>
        }
      </div>
    </div>
  `,
})
export class HistorialChartComponent implements OnChanges {
  @Input({ required: true }) data: HistorialResumenItem[] = [];

  chartData = signal<ChartData<"bar"> | null>(null);

  chartOptions: ChartConfiguration<"bar">["options"] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#1f2937",
        titleColor: "#f9fafb",
        bodyColor: "#f9fafb",
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: Bs. ${ctx.raw}`,
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: {
          font: { size: 11 },
          color: "#9ca3af",
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        grid: { color: "#f3f4f6" },
        ticks: {
          font: { size: 11 },
          color: "#9ca3af",
          callback: (value) => `Bs. ${value}`,
        },
      },
    },
  };

  ngOnChanges(): void {
    if (!this.data.length) {
      this.chartData.set(null);
      return;
    }

    const labels = this.data.map((d) => this.formatearFechaCorta(d.fecha));

    this.chartData.set({
      labels,
      datasets: [
        {
          label: "Efectivo",
          data: this.data.map((d) => Number(d.total_efectivo)),
          backgroundColor: "#34d399",
          borderRadius: 4,
          borderSkipped: false,
        },
        {
          label: "QR",
          data: this.data.map((d) => Number(d.total_qr)),
          backgroundColor: "#38bdf8",
          borderRadius: 4,
          borderSkipped: false,
        },
      ],
    });
  }

  private formatearFechaCorta(fecha: string): string {
    const datePart = fecha.split("T")[0];
    const [_, month, day] = datePart.split("-");
    return `${Number(day)}/${month}`;
  }
}
