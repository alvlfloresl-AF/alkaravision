import productos from './productos.js';
import carrito from './carrito.js';
import { planesData } from './planes.js';
import coberturaData from './cobertura.js';

const getPageContext = (pagePath) => {
    console.log("Page Path to Provide:", pagePath);

    let pageData = {};

    switch (pagePath) {
        case '/productos.html':
            pageData = {
                productos: productos
            };
            break;

        case '/carrito.html':
            pageData = {
                carrito: carrito
            };
            break;

        case '/planes.html':
            pageData = {
                planes: planesData.planes,
                faqs: planesData.faqs
            };
            break;

        case '/cobertura.html':
            pageData = {
                subtituloSeccion: coberturaData.subtituloSeccion,
                tituloSeccion: coberturaData.tituloSeccion,
                imagenUrl: coberturaData.imagenUrl,
                imagenAlt: coberturaData.imagenAlt,
                tituloLista: coberturaData.tituloLista,
                textoBoton: coberturaData.textoBoton,
                zonas: coberturaData.zonas
            };
            break;
    }

    return pageData;
}

export default getPageContext;