import productos from './productos.js';
import carrito from './carrito.js';
import { planesData } from './planes.js';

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
    }

    return pageData;
}

export default getPageContext;