import productos from './productos.js';
import carrito from './carrito.js';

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
    }

    return pageData;
}

export default getPageContext;