import { Button } from "../../../components/ui/button";
import { dateLabel } from "../../../lib/utils";
import type { ForecastInput } from "../domain/marketForecast";
import type { Group, Product } from "../domain/model";
import { ServiceForecast, supportsServiceForecast } from "./ServiceForecast";

const formatter = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 });
const shift = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);
const atCut = (rows: ForecastInput[]) => rows.reduce((total, row) => total + row.features[3], 0);

export function CoordinationPanel({ groups, inputs, products, today, forecastUnavailable, onPrepare }: {
  groups: Group[];
  inputs: ForecastInput[];
  products: Product[];
  today: string;
  forecastUnavailable?: boolean;
  onPrepare: (product: Product, group?: Group) => void;
}) {
  const monday = shift(today, -((new Date(today).getUTCDay() + 6) % 7));
  const sunday = shift(monday, 6);
  const serviceEnabled = !!import.meta.env.VITE_FORECAST_API_URL;
  const current = inputs.filter(row => row.week === monday);
  const opportunities = products.filter(product =>
    groups.some(group => group.product.id === product.id) || current.some(row => row.productId === product.id));
  const weeksClosed = [...new Set(inputs.filter(row => row.week < monday).map(row => row.week))];
  const closed = weeksClosed.sort().reverse().flatMap(week => products.flatMap(product => {
    if (!supportsServiceForecast(product)) return [];
    const rows = inputs.filter(row => row.week === week && row.productId === product.id && typeof row.actual === "number");
    return rows.length ? [{ product, week, coverage: rows.length, baseline: atCut(rows),
      actual: rows.reduce((total, row) => total + (row.actual ?? 0), 0) }] : [];
  }));

  return (
    <section className="rounded-2xl border border-[#dce7dc] bg-white p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Solicitudes y pronóstico</h2>
      <p className="mt-2 text-sm muted">El pronóstico cubre una semana por producto. Las solicitudes pendientes se muestran por fecha y modalidad.</p>
      {forecastUnavailable && <p className="mt-2 text-sm muted">El historial del pronóstico no está disponible por ahora.</p>}
      {!opportunities.length && <p className="mt-2 text-sm muted">No hay solicitudes pendientes.</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {opportunities.map(product => {
          const rows = current.filter(row => row.productId === product.id);
          const pending = groups.filter(group => group.product.id === product.id);
          const supported = supportsServiceForecast(product);
          return (
            <li key={product.id} className="grid content-start gap-3 rounded-xl border border-[#dce7dc] bg-[#f7faf6] p-4">
              <h3 className="font-semibold">{product.name} {product.brand} · {product.kg} kg</h3>
              {supported && (
                <div className="grid gap-2 rounded-lg border border-[#dce7dc] bg-white p-3 text-sm">
                  <h4 className="font-semibold">Pronóstico semanal · {dateLabel(monday)} al {dateLabel(sunday)}</h4>
                  {rows.length ? <>
                    <p>Referencia registrada al corte: <strong>{formatter.format(atCut(rows))} unidades</strong>.</p>
                    <p className="muted">Registradas antes del lunes a las 00:00 en Lima, en {rows.length} {rows.length === 1 ? "puesto con historial" : "puestos con historial"}.</p>
                  </> : <p className="muted">{forecastUnavailable ? "Historial temporalmente no disponible." : "Historial insuficiente para la semana vigente. Se necesitan ocho semanas por puesto y producto."}</p>}
                  {serviceEnabled && (rows.length > 0 || forecastUnavailable) &&
                    <ServiceForecast key={product.id + monday} product={product} week={monday} />}
                </div>
              )}
              <h4 className="text-sm font-semibold">Solicitudes pendientes por fecha</h4>
              {pending.length ? <ul className="grid gap-2">
                {pending.map(group => (
                  <li key={group.key} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 text-sm">
                    <div>
                      <p><strong>{group.total} unidades</strong> · {dateLabel(group.date)} · {group.mode === "pickup" ? "Recojo" : "Entrega"}</p>
                      {supported && group.date > sunday && <p className="muted">Pronóstico disponible al iniciar esa semana.</p>}
                    </div>
                    <Button variant="outline" onClick={() => onPrepare(product, group)}>{group.quote ? "Revisar propuesta" : "Preparar propuesta"}</Button>
                  </li>
                ))}
              </ul> : <>
                <p className="text-sm muted">Sin solicitudes pendientes para este producto.</p>
                <Button className="justify-self-start" variant="outline" onClick={() => onPrepare(product)}>Preparar propuesta</Button>
              </>}
            </li>
          );
        })}
      </ul>
      <details className="mt-6 border-t border-[#dce7dc] pt-4 text-sm">
        <summary className="cursor-pointer font-semibold">Cierres semanales</summary>
        <p className="mt-2 muted">Compara las unidades registradas al inicio y al cierre de cada semana para los mismos puestos con historial.</p>
        {closed.length ? <ul className="mt-3 grid gap-2">
          {closed.map(({ product, week, coverage, baseline, actual }) => (
            <li key={week + product.id}>
              {dateLabel(week)} · {product.name} {product.brand} · {formatter.format(baseline)} al corte / {actual} al cierre · {coverage} {coverage === 1 ? "puesto" : "puestos"}
            </li>
          ))}
        </ul> : <p className="mt-2 muted">Todavía no hay cierres comparables.</p>}
      </details>
    </section>
  );
}
