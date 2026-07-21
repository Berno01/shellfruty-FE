import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterModule } from "@angular/router";
import { HistorialService } from "./services/historial.service";
import { SucursalService } from "../../core/services/sucursal.service";
import { AuthService } from "../../core/services/auth.service";
import { HistorialResumenItem } from "./models/historial.models";
import { HistorialChartComponent } from "./components/historial-chart/historial-chart.component";

@Component({
  selector: "app-historial",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HistorialChartComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <!-- Header -->
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Historial de Ventas</h1>
          <p class="text-sm text-gray-500 mt-1">
            Resumen diario de ingresos por sucursal
          </p>
        </div>

        <!-- Filtros -->
        <div
          class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6"
        >
          <div class="flex flex-wrap items-end gap-4">
            <div class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5"
                >Desde</label
              >
              <input
                type="date"
                [(ngModel)]="fechaInicio"
                (change)="cargarResumen()"
                class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5"
                >Hasta</label
              >
              <input
                type="date"
                [(ngModel)]="fechaFin"
                (change)="cargarResumen()"
                class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div class="flex-1 min-w-[150px]">
              <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5"
                >Sucursal</label
              >
              <select
                [ngModel]="idSucursalFiltro()"
                (ngModelChange)="idSucursalFiltro.set($event); cargarResumen()"
                class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all bg-white"
              >
                <option [ngValue]="null">Todas las sucursales</option>
                @for (suc of sucursales(); track suc.id_sucursal) {
                  <option [ngValue]="suc.id_sucursal">
                    {{ suc.nombre_sucursal }}
                  </option>
                }
              </select>
            </div>
          </div>
        </div>

        <!-- Gráfica -->
        @if (!cargando() && !error() && resumen().length > 0) {
          <app-historial-chart [data]="resumen()"></app-historial-chart>
        }

        <!-- Loading -->
        @if (cargando()) {
          <div class="flex justify-center py-16">
            <div
              class="w-10 h-10 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin"
            ></div>
          </div>
        }

        <!-- Error -->
        @if (error()) {
          <div
            class="bg-red-50 border border-red-200 rounded-2xl p-6 text-center"
          >
            <p class="text-red-600 font-medium">{{ error() }}</p>
            <button
              (click)="cargarResumen()"
              class="mt-3 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        }

        <!-- Sin resultados -->
        @if (!cargando() && !error() && resumen().length === 0) {
          <div
            class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center"
          >
            <p class="text-gray-400 font-medium">
              No hay ventas en el rango de fechas seleccionado
            </p>
          </div>
        }

        <!-- Tabla Desktop -->
        @if (!cargando() && !error() && resumen().length > 0) {
          <div
            class="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-100 bg-gray-50/50">
                    <th
                      class="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Fecha
                    </th>
                    <th
                      class="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Sucursal
                    </th>
                    <th
                      class="text-right px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Efectivo
                    </th>
                    <th
                      class="text-right px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      QR
                    </th>
                    <th
                      class="text-right px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Total
                    </th>
                    <th
                      class="text-center px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Opciones
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  @for (item of resumen(); track item.fecha) {
                    <tr
                      class="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                      (click)="verDetalleDia(item.fecha)"
                    >
                      <td class="px-6 py-4">
                        <span class="text-sm font-bold text-gray-900">
                          {{ formatFechaCompleta(item.fecha) }}
                        </span>
                      </td>
                      <td class="px-6 py-4">
                        <span
                          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100"
                        >
                          {{ sucursalNombre() }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-semibold text-emerald-600">
                          Bs. {{ item.total_efectivo | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-semibold text-blue-600">
                          Bs. {{ item.total_qr | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-bold text-gray-900 text-base">
                          Bs. {{ item.total | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-center">
                        <button
                          (click)="verDetalleDia(item.fecha); $event.stopPropagation()"
                          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-pink-600 bg-pink-50 hover:bg-pink-100 transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-3.5 w-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                          Ver día
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
                <!-- Footer totales -->
                <tfoot>
                  <tr class="border-t-2 border-gray-200 bg-pink-50/30">
                    <td class="px-6 py-4" colspan="2">
                      <span class="text-sm font-bold text-gray-700"
                        >Totales del período</span
                      >
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-sm font-bold text-emerald-600">
                        Bs.
                        {{
                          totalesPeriodo().total_efectivo | number : "1.2-2"
                        }}
                      </span>
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-sm font-bold text-blue-600">
                        Bs. {{ totalesPeriodo().total_qr | number : "1.2-2" }}
                      </span>
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-sm font-bold text-gray-900 text-base">
                        Bs. {{ totalesPeriodo().total | number : "1.2-2" }}
                      </span>
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        }

        <!-- Mobile Cards -->
        @if (!cargando() && !error() && resumen().length > 0) {
          <div class="md:hidden flex flex-col gap-3">
            @for (item of resumen(); track item.fecha) {
              <div
                class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 cursor-pointer active:bg-gray-50 transition-colors"
                (click)="verDetalleDia(item.fecha)"
              >
                <div class="flex items-start justify-between mb-4">
                  <p class="text-sm font-bold text-gray-900">
                    {{ formatFechaCompleta(item.fecha) }}
                  </p>
                  <span
                    class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700"
                  >
                    {{ sucursalNombre() }}
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      Efectivo
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      Bs. {{ item.total_efectivo | number : "1.2-2" }}
                    </p>
                  </div>
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      QR
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      Bs. {{ item.total_qr | number : "1.2-2" }}
                    </p>
                  </div>
                </div>

                <div class="flex items-end justify-between">
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      Total
                    </p>
                    <p class="text-lg font-bold text-emerald-500">
                      Bs. {{ item.total | number : "1.2-2" }}
                    </p>
                  </div>
                  <button
                    (click)="verDetalleDia(item.fecha); $event.stopPropagation()"
                    class="w-10 h-10 rounded-full bg-pink-500 hover:bg-pink-600 active:bg-pink-700 transition-colors flex items-center justify-center shadow-sm"
                    aria-label="Ver día"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      class="h-4 w-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2.5"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            }

            <!-- Footer mobile -->
            <div
              class="bg-pink-50/50 rounded-2xl border border-pink-100 p-4"
            >
              <p class="text-xs font-bold text-gray-700 mb-3">
                Totales del período
              </p>
              <div class="grid grid-cols-3 gap-2">
                <div class="bg-emerald-100 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-emerald-700 uppercase mb-0.5"
                  >
                    Efectivo
                  </p>
                  <p class="text-xs font-bold text-emerald-800">
                    Bs. {{ totalesPeriodo().total_efectivo | number : "1.2-2" }}
                  </p>
                </div>
                <div class="bg-blue-100 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-blue-700 uppercase mb-0.5"
                  >
                    QR
                  </p>
                  <p class="text-xs font-bold text-blue-800">
                    Bs. {{ totalesPeriodo().total_qr | number : "1.2-2" }}
                  </p>
                </div>
                <div class="bg-gray-200 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-gray-700 uppercase mb-0.5"
                  >
                    Total
                  </p>
                  <p class="text-xs font-bold text-gray-900">
                    Bs. {{ totalesPeriodo().total | number : "1.2-2" }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class HistorialComponent implements OnInit {
  private historialService = inject(HistorialService);
  private sucursalService = inject(SucursalService);
  private authService = inject(AuthService);
  private router = inject(Router);

  fechaInicio = "";
  fechaFin = "";
  idSucursalFiltro = signal<number | null>(null);

  resumen = signal<HistorialResumenItem[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  sucursales = signal<{ id_sucursal: number; nombre_sucursal: string }[]>([]);

  totalesPeriodo = computed(() => {
    let efectivo = 0;
    let qr = 0;
    let total = 0;
    for (const item of this.resumen()) {
      efectivo += Number(item.total_efectivo);
      qr += Number(item.total_qr);
      total += Number(item.total);
    }
    return { total_efectivo: efectivo, total_qr: qr, total };
  });

  sucursalNombre = computed(() => {
    const id = this.idSucursalFiltro();
    if (id) {
      return (
        this.sucursalService.getNombreSucursal(id) ||
        "Sucursal"
      );
    }
    return "Todas";
  });

  ngOnInit(): void {
    this.sucursales.set(this.sucursalService.getSucursales());
    if (this.sucursales().length === 0) {
      this.sucursalService.loadSucursales().subscribe({
        next: () => this.sucursales.set(this.sucursalService.getSucursales()),
      });
    }
    this.cargarResumen();
  }

  cargarResumen(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.historialService
      .getResumen(this.fechaInicio, this.fechaFin, this.idSucursalFiltro())
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.resumen.set(response.data);
          } else {
            this.error.set("Error al cargar el historial");
          }
          this.cargando.set(false);
        },
        error: (err) => {
          this.error.set(
            err?.error?.message || "Error de conexión al cargar el historial",
          );
          this.cargando.set(false);
        },
      });
  }

  verDetalleDia(fecha: string): void {
    const datePart = this.extraerFecha(fecha);
    const queryParams: any = {};
    if (this.idSucursalFiltro()) {
      queryParams["id_sucursal"] = this.idSucursalFiltro();
    }
    this.router.navigate(["/historial/dia", datePart], { queryParams });
  }

  formatFechaCompleta(fecha: string): string {
    const datePart = this.extraerFecha(fecha);
    const dias = [
      "Domingo",
      "Lunes",
      "Martes",
      "Miércoles",
      "Jueves",
      "Viernes",
      "Sábado",
    ];
    const meses = [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ];

    const [year, month, day] = datePart.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return `${dias[date.getDay()]}, ${day} de ${meses[month - 1]} de ${year}`;
  }

  private extraerFecha(fecha: string): string {
    return fecha.split("T")[0];
  }
}
