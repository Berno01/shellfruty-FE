import { Injectable, inject } from "@angular/core";
import { HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { ApiService } from "../../../core/services/api.service";
import { VentaDetalle } from "../../ventas/models/venta.models";
import {
  HistorialResumenItem,
  HistorialDiaItem,
  ApiHistorialResponse,
} from "../models/historial.models";

@Injectable({ providedIn: "root" })
export class HistorialService {
  private apiService = inject(ApiService);

  getResumen(
    fechaInicio?: string | null,
    fechaFin?: string | null,
    idSucursal?: number | null,
  ): Observable<ApiHistorialResponse<HistorialResumenItem[]>> {
    let params = new HttpParams();
    if (fechaInicio) {
      params = params.set("fecha_inicio", fechaInicio);
    }
    if (fechaFin) {
      params = params.set("fecha_fin", fechaFin);
    }
    if (idSucursal) {
      params = params.set("id_sucursal", idSucursal.toString());
    }
    return this.apiService.get<ApiHistorialResponse<HistorialResumenItem[]>>(
      "historial",
      params,
    );
  }

  getVentasPorDia(
    fecha: string,
    idSucursal?: number | null,
  ): Observable<ApiHistorialResponse<HistorialDiaItem[]>> {
    let params = new HttpParams();
    if (idSucursal) {
      params = params.set("id_sucursal", idSucursal.toString());
    }
    return this.apiService.get<ApiHistorialResponse<HistorialDiaItem[]>>(
      `historial/dia/${fecha}`,
      params,
    );
  }

  getVentaDetalle(
    id: number,
  ): Observable<ApiHistorialResponse<VentaDetalle>> {
    return this.apiService.get<ApiHistorialResponse<VentaDetalle>>(
      `historial/venta/${id}`,
    );
  }
}
