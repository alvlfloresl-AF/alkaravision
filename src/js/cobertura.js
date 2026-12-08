import { coberturaData } from "../data/cobertura.js";

const btnConsultarZona = document.getElementById("btnConsultarZona");

if (btnConsultarZona) {
  btnConsultarZona.addEventListener("click", () => {
    const municipios = coberturaData.zonas.map((z) => z.nombre).join(", ");
    console.log("Zonas con cobertura:", municipios);
  });
}