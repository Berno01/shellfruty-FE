export interface HistorialResumenItem {
  fecha: string;
  total_efectivo: number;
  total_qr: number;
  total: number;
}

export interface HistorialDiaItem {
  id_venta: number;
  fecha: string;
  nombre_sucursal: string;
  num_items: number;
  monto_efectivo: number;
  monto_qr: number;
  total: number;
  username?: string;
}

export interface ApiHistorialResponse<T> {
  success: boolean;
  data: T;
}
