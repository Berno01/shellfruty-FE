import { Component, OnInit, inject, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { HistorialService } from "../../services/historial.service";
import { SucursalService } from "../../../../core/services/sucursal.service";
import { AuthService } from "../../../../core/services/auth.service";
import { HistorialDiaItem } from "../../models/historial.models";
import { VentaDetalle } from "../../../ventas/models/venta.models";

@Component({
  selector: "app-historial-dia",
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <!-- Header -->
        <div class="flex items-center gap-3 mb-6">
          <button
            (click)="volver()"
            class="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">
              {{ formatFechaCompleta(fecha()) }}
            </h1>
            <p class="text-sm text-gray-500 mt-0.5">
              {{ ventasPorDia().length }} ventas
              @if (sucursalNombre()) {
                · {{ sucursalNombre() }}
              }
            </p>
          </div>
        </div>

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
              (click)="cargarVentas()"
              class="mt-3 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        }

        <!-- Sin resultados -->
        @if (!cargando() && !error() && ventasPorDia().length === 0) {
          <div
            class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center"
          >
            <p class="text-gray-400 font-medium">
              No hay ventas registradas para este día
            </p>
          </div>
        }

        <!-- Tabla Desktop -->
        @if (!cargando() && !error() && ventasPorDia().length > 0) {
          <div
            class="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-gray-100 bg-gray-50/50">
                    <th
                      class="text-center px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-16"
                    >
                      #
                    </th>
                    <th
                      class="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Hora
                    </th>
                    <th
                      class="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Sucursal
                    </th>
                    <th
                      class="text-center px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider"
                    >
                      Items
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
                      class="text-center px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-24"
                    >
                      Detalle
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  @for (venta of ventasPorDia(); track venta.id_venta) {
                    <tr class="hover:bg-gray-50/50 transition-colors">
                      <td class="px-6 py-4 text-center">
                        <span class="text-xs font-mono text-gray-400">
                          {{ venta.id_venta }}
                        </span>
                      </td>
                      <td class="px-6 py-4">
                        <span class="text-sm font-medium text-gray-700">
                          {{ formatearHora(venta.fecha) }}
                        </span>
                      </td>
                      <td class="px-6 py-4">
                        <span
                          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100"
                        >
                          {{ venta.nombre_sucursal }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-center">
                        <span
                          class="inline-flex items-center justify-center w-7 h-7 rounded-full bg-orange-100 text-orange-700 text-xs font-bold"
                        >
                          {{ venta.num_items }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-semibold text-emerald-600">
                          Bs. {{ venta.monto_efectivo | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-semibold text-blue-600">
                          Bs. {{ venta.monto_qr | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-right">
                        <span class="text-sm font-bold text-gray-900">
                          Bs. {{ venta.total | number : "1.2-2" }}
                        </span>
                      </td>
                      <td class="px-6 py-4 text-center">
                        <button
                          (click)="verDetalleVenta(venta.id_venta)"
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
                          Ver
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr class="border-t-2 border-gray-200 bg-pink-50/30">
                    <td class="px-6 py-4" colspan="4">
                      <span class="text-sm font-bold text-gray-700"
                        >Totales del día</span
                      >
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-sm font-bold text-emerald-600">
                        Bs.
                        {{
                          totalesDia().total_efectivo | number : "1.2-2"
                        }}
                      </span>
                    </td>
                    <td class="px-6 py-4 text-right">
                      <span class="text-sm font-bold text-blue-600">
                        Bs. {{ totalesDia().total_qr | number : "1.2-2" }}
                      </span>
                    </td>
                    <td class="px-6 py-4 text-right" colspan="2">
                      <span class="text-sm font-bold text-gray-900 text-base">
                        Bs. {{ totalesDia().total | number : "1.2-2" }}
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        }

        <!-- Mobile Cards (renderizado independiente del contenedor desktop) -->
        @if (!cargando() && !error() && ventasPorDia().length > 0) {
          <div class="md:hidden flex flex-col gap-3">
            @for (venta of ventasPorDia(); track venta.id_venta) {
              <div
                class="bg-white rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-teal-500 p-4"
              >
                <div class="flex items-start justify-between mb-4">
                  <p class="text-base font-bold text-gray-900">
                    {{ getUsername(venta) }}
                  </p>
                  <span
                    class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-100 text-teal-700"
                  >
                    {{ formatearHoraConSegundos(venta.fecha) }}
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      Sucursal
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      {{ venta.nombre_sucursal }}
                    </p>
                  </div>
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      Vasos
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      {{ venta.num_items }}
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      Efectivo
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      Bs. {{ venta.monto_efectivo | number : "1.2-2" }}
                    </p>
                  </div>
                  <div>
                    <p
                      class="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1"
                    >
                      QR
                    </p>
                    <p class="text-base font-bold text-gray-900">
                      Bs. {{ venta.monto_qr | number : "1.2-2" }}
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
                      Bs. {{ venta.total | number : "1.2-2" }}
                    </p>
                  </div>
                  <button
                    (click)="verDetalleVenta(venta.id_venta)"
                    class="w-10 h-10 rounded-full bg-teal-500 hover:bg-teal-600 active:bg-teal-700 transition-colors flex items-center justify-center shadow-sm"
                    aria-label="Ver detalle"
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
                Totales del día
              </p>
              <div class="grid grid-cols-3 gap-2">
                <div class="bg-emerald-100 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-emerald-700 uppercase mb-0.5"
                  >
                    Efectivo
                  </p>
                  <p class="text-xs font-bold text-emerald-800">
                    Bs. {{ totalesDia().total_efectivo | number : "1.2-2" }}
                  </p>
                </div>
                <div class="bg-blue-100 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-blue-700 uppercase mb-0.5"
                  >
                    QR
                  </p>
                  <p class="text-xs font-bold text-blue-800">
                    Bs. {{ totalesDia().total_qr | number : "1.2-2" }}
                  </p>
                </div>
                <div class="bg-gray-200 rounded-lg p-2 text-center">
                  <p
                    class="text-[10px] font-bold text-gray-700 uppercase mb-0.5"
                  >
                    Total
                  </p>
                  <p class="text-xs font-bold text-gray-900">
                    Bs. {{ totalesDia().total | number : "1.2-2" }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Modal Detalle de Venta -->
        @if (ventaDetalleModal()) {
          <div
            class="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              class="fixed inset-0 bg-black/40"
              (click)="cerrarModal()"
            ></div>
            <div
              class="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto z-10"
            >
              <div
                class="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10"
              >
                <div>
                  <h3 class="text-lg font-bold text-gray-900">
                    Venta #{{ ventaDetalleModal()?.id_venta }}
                  </h3>
                  <p class="text-xs text-gray-500 mt-0.5">
                    {{ formatearHora(ventaDetalleModal()?.fecha || "") }}
                  </p>
                </div>
                <button
                  (click)="cerrarModal()"
                  class="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5 text-gray-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div class="p-6">
                @if (ventaDetalleModal(); as venta) {
                  <!-- Detalles -->
                  <div class="space-y-3 mb-6">
                    @for (detalle of venta.detalles; track detalle.id_detalle_venta) {
                      <div
                        class="flex items-start gap-4 p-3 rounded-xl bg-gray-50"
                      >
                        @if (detalle.url_foto) {
                          <img
                            [src]="sanitizeUrl(detalle.url_foto)"
                            class="w-14 h-14 rounded-xl object-cover"
                            alt=""
                          />
                        }
                        <div class="flex-1 min-w-0">
                          <p class="text-sm font-bold text-gray-900">
                            {{ detalle.nombre_menu }}
                          </p>
                          @if (detalle.personalizaciones?.length) {
                            <div class="flex flex-wrap gap-1 mt-1.5">
                              @for (pers of detalle.personalizaciones; track pers.id_detalle_personalizacion) {
                                <span
                                  class="inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700"
                                >
                                  +{{ pers.cantidad }}x Ing #{{ pers.id_ingrediente }}
                                </span>
                              }
                            </div>
                          }
                          <div class="flex items-center gap-4 mt-1.5">
                            <span class="text-xs text-gray-500">
                              {{ detalle.cantidad }} x Bs.
                              {{ detalle.precio_unitario | number : "1.2-2" }}
                            </span>
                          </div>
                        </div>
                        <div class="text-right">
                          <p class="text-sm font-bold text-gray-900">
                            Bs. {{ detalle.total | number : "1.2-2" }}
                          </p>
                        </div>
                      </div>
                    }
                  </div>

                  <!-- Totales -->
                  <div
                    class="border-t border-gray-200 pt-4 space-y-2"
                  >
                    @if (venta.monto_efectivo > 0) {
                      <div class="flex justify-between">
                        <span class="text-sm text-gray-500">Efectivo</span>
                        <span class="text-sm font-semibold text-emerald-600">
                          Bs. {{ venta.monto_efectivo | number : "1.2-2" }}
                        </span>
                      </div>
                    }
                    @if (venta.monto_qr > 0) {
                      <div class="flex justify-between">
                        <span class="text-sm text-gray-500">QR</span>
                        <span class="text-sm font-semibold text-blue-600">
                          Bs. {{ venta.monto_qr | number : "1.2-2" }}
                        </span>
                      </div>
                    }
                    <div
                      class="flex justify-between border-t border-gray-200 pt-2"
                    >
                      <span class="text-sm font-bold text-gray-900">Total</span>
                      <span class="text-base font-bold text-gray-900">
                        Bs. {{ venta.total | number : "1.2-2" }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class HistorialDiaComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private historialService = inject(HistorialService);
  private sucursalService = inject(SucursalService);
  private authService = inject(AuthService);

  fecha = signal("");
  idSucursal = signal<number | null>(null);

  ventasPorDia = signal<HistorialDiaItem[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  ventaDetalleModal = signal<VentaDetalle | null>(null);

  totalesDia = computed(() => {
    let efectivo = 0;
    let qr = 0;
    let total = 0;
    for (const v of this.ventasPorDia()) {
      efectivo += Number(v.monto_efectivo);
      qr += Number(v.monto_qr);
      total += Number(v.total);
    }
    return { total_efectivo: efectivo, total_qr: qr, total };
  });

  sucursalNombre = computed(() => {
    const id = this.idSucursal();
    if (id) {
      return this.sucursalService.getNombreSucursal(id);
    }
    return "";
  });

  ngOnInit(): void {
    const raw = this.route.snapshot.paramMap.get("fecha") || "";
    this.fecha.set(this.extraerFecha(raw));
    const idSuc = this.route.snapshot.queryParamMap.get("id_sucursal");
    if (idSuc) {
      this.idSucursal.set(Number(idSuc));
    }
    this.cargarVentas();
  }

  cargarVentas(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.historialService
      .getVentasPorDia(this.fecha(), this.idSucursal())
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.ventasPorDia.set(response.data);
          } else {
            this.error.set("Error al cargar las ventas del día");
          }
          this.cargando.set(false);
        },
        error: (err) => {
          this.error.set(
            err?.error?.message ||
              "Error de conexión al cargar las ventas del día",
          );
          this.cargando.set(false);
        },
      });
  }

  verDetalleVenta(id: number): void {
    this.historialService.getVentaDetalle(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.ventaDetalleModal.set(response.data);
        }
      },
    });
  }

  cerrarModal(): void {
    this.ventaDetalleModal.set(null);
  }

  volver(): void {
    this.router.navigate(["/historial"]);
  }

  sanitizeUrl(url: string): string {
    return url ? url.replace(/\\/g, "") : "";
  }

  formatearHora(fecha: string): string {
    try {
      const d = new Date(fecha);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${hh}:${mm}`;
    } catch {
      return fecha;
    }
  }

  formatearHoraConSegundos(fecha: string): string {
    try {
      const d = new Date(fecha);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      return `${hh}:${mm}:${ss}`;
    } catch {
      return fecha;
    }
  }

  getUsername(venta: HistorialDiaItem): string {
    if (venta.username) {
      return venta.username;
    }
    const current = this.authService.currentUser?.username;
    if (current) {
      return current;
    }
    return `#${venta.id_venta}`;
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
