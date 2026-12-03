import { ArrowRight, ClipboardList, MapPin, ShoppingBasket, Users } from "lucide-react";
import { BrandLogo } from "../../../shared/ui/BrandLogo";

export function FieldOverview() {
  return (
    <div className="landing market-home">
      <header className="landing-header">
        <BrandLogo />
        <span className="market-location"><MapPin size={17} aria-hidden="true" /> Merprolima · Los Olivos</span>
      </header>
      <main className="landing-content">
        <section className="landing-hero">
          <div>
            <h1>Compra en conjunto con otros puestos de tu mercado</h1>
            <p className="landing-description">Organiza tu próxima reposición con otros puestos. Revisa qué productos se están reuniendo y confirma tu participación cuando te convenga.</p>
            <div className="landing-actions">
              <a className="market-entry" href="/iniciar-sesion">
                Iniciar sesión <ArrowRight size={18} />
              </a>
            </div>
            <p className="market-account">Acceso para tienda y coordinación.</p>
          </div>
          <section className="landing-illustration" aria-labelledby="landing-flow">
            <h2 id="landing-flow">De tu lista a una compra colectiva</h2>
            <ul className="landing-flow">
              <li><ClipboardList aria-hidden="true" /><span><strong>Registra tu reposición</strong><small>Indica producto, cantidad y fecha.</small></span></li>
              <li><Users aria-hidden="true" /><span><strong>Revisa las propuestas</strong><small>Consulta el volumen, el precio y la modalidad.</small></span></li>
              <li><ShoppingBasket aria-hidden="true" /><span><strong>Confirma tu participación</strong><small>Únete a la compra que te convenga.</small></span></li>
            </ul>
          </section>
        </section>
      </main>
    </div>
  );
}
