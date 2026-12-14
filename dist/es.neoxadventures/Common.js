/* Cualquier código JavaScript escrito aquí se cargará para todos los usuarios en cada carga de página. */
// ============================================================
// ============================================================
/*---------------------------MENÚ EDICIÓN PERSONALIDAZDO-------------------------------------

Extraído de http://es.starwars.wikia.com/wiki/MediaWiki:Common.js

--------------------------------------------------------------------------------*/
/* Añadir botones extra de edición--*/
if (typeof mwCustomEditButtons !== 'undefined' && mwCustomEditButtons) {
/* 
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/3/36/Icono_Tramas.png",
     "speedTip": "Plantilla Tramas",
     "tagOpen": "{{Trama\n|url            =\n|foro           = \n|nombre         =\n|tierra         =\n|autores        ={{a|}} \n|diai           =\n|mesi           =\n|añoi           =\n|diaf           =\n|mesf           =\n|añof           =\n\n|grupos         =\n\n|pjp            =\n|pjs            =\n|villanos       =\n|otros          =\n|dispositivos   =\n|localizaciones =\n\n|resumen        = \n|trama           = ",
     "tagClose": "\n}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/e/e4/Icono_Tramas_Autores.png",
     "speedTip": "Autores en Trama",
     "tagOpen": "{{a|",
     "tagClose": "}}",
     "sampleText": "Autor"};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/e/ea/Icono_Tramas_Grupos.png",
     "speedTip": "Grupos en Trama",
     "tagOpen": "{{Gt|",
     "tagClose": "|Trama Anterior|Trama Siguiente}}",
     "sampleText": "Grupo"};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/8/8e/Icono_Tramas_Pj.png",
     "speedTip": "Personajes en Trama",
     "tagOpen": "{{t|",
     "tagClose": "|Alias|Tierra}}",
     "sampleText": "Personaje"};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/7/7b/Icono_Personaje.png",
     "speedTip": "Plantilla Personajes",
     "tagOpen": "{{Personaje\n|imagen         =\n|nreal          =\n|orden          =\n|alias          =\n|oalias         =\n|parientes      =\n|grupo          =\n\n|estado marital =\n|estado         =\n\n|genero         =\n|especie        =\n|peso           =\n|altura         =\n|ojos           =\n|pelo           =\n|piel           =\n|etnia          =\n|rasgos         =\n\n|ciudad         =\n|pais           =\n|autor          =\n|edad           =\n\n|primera        =\n|ultima         =\n\n|historia       =\n|powergrid      =\n\n|poderes        =\n|habilidades    =\n|equipo         =\n|limitacion     =\n\n|psicologiaext  =\n|psicologiaint  =\n|psicologiagen  =",
     "tagClose": "}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/f/f7/Icono_Personaje_Grupo.png",
     "speedTip": "Grupos en Personaje",
     "tagOpen": "{{g|",
     "tagClose": "|tierra=}}",
     "sampleText": "Nombre del Grupo"};
----*/
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/2/29/Icono_Personaje_Powergrid.png",
     "speedTip": "Powergrid en Personaje",
     "tagOpen": "{{Powergrid\n| Caso            = \n| Inteligencia    = \n| Fuerza          = \n| Velocidad       = \n| Resistencia     = \n| Proyeccion      = \n| Lucha           = \n| Explicacion     =",
     "tagClose": "\n}}",
     "sampleText": ""};
/*
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/8/85/Icono_Desambiguacion.png",
     "speedTip": "Plantilla Desambiguaciones",
     "tagOpen": "{{Desambiguación\n|imagen          =\n|personaje       = \n|tierra          =\n|descripción     = \n|alt             ={{d|}}\n|otros           =\n|relacionados    =",
     "tagClose": "}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/3/3b/Icono_Desambiguacion_Pj.png",
     "speedTip": "Personajes en Desambiguación",
     "tagOpen": "{{d|",
     "tagClose": "|Tierra|Nombre de la Tierra\n|imagen   =\n|alias    =\n|link     =\n|relacion =\n}}",
     "sampleText": "Nombre"};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312135211/es.starwars/images/2/29/Button_user.png",
     "speedTip": "Plantilla Usuarios",
     "tagOpen": "{{Usuario\n|imagen = \n|foro   = \n|nreal  = \n|genero = \n|pais   = \n|dia    = \n|mes    = \n|año    = \n|avatar = \n|firma  = \n|pj     = \n|otros  = \n|usuario = \n|facebook   =ID de Facebook\n|twitter    =ID de Twitter\n|youtube    =User de Youtube\n|deviantart =User de Deviantart\n|google+    =Id de Google+\n|tumblr     =User de Tumblr\n|blogger    =URL de Blogger\n|skype      =URL de Blogger",
     "tagClose": "}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/5/56/Icono_Grupos.png",
     "speedTip": "Plantilla Grupos",
     "tagOpen": "\{{Grupo\n|imagen    = \n|nombre    = \n|onombre   = \n|activo    = \n|alineacion= \n\n|base      = \n|lider     = \n|actual    = \n|formal    = \n|aliados   = \n|enemigos  = \n|autor     = \n\n|primera   = \n|ultima    = \n\n|creacion  = \n|historia  = \n|equipo    = \n|transporte= \n|armas     = \n",
     "tagClose": "}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312002752/es.starwars/images/f/fd/Button_blockquote.png",
     "speedTip": "Plantilla Imagenes",
     "tagOpen": "{{Imagen|\n|",
     "tagClose": "\n|GRUPOS|url       =\n|dibujante = \n|colorista =\n}}",
     "sampleText": "{{i|Nombre|tierra}}"};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312135209/es.starwars/images/6/62/Button_desambig.png",
     "speedTip": "Plantilla Desambiguaciones de Grupos",
     "tagOpen": "{{DesambiguaciónG\n|imagen          = \n|grupo           = \n|tierra          = \n|descripción     = \n|alt             = {{d|}}\n|otros           = \n|relacionados    = ",
     "tagClose": "}}",
     "sampleText": ""};
 
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/es.starwars/images/7/73/Botón_planeta.png",
     "speedTip": "Plantilla Tierras",
     "tagOpen": "{{{{Tierra\n|alias           = \n|imagen          = \n|autor           = nombre autor-nombre autor-...\n|dia             = \n|mes             = \n|año             = \n|primera         = \n|ultima          = \n|historia        = \n|caracteristicas = \n|linea temporal  = \n|localizaciones  = \n|personajes      = \n|notas           = \n}}",
     "sampleText": ""};
 
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20120218201007/es.starwars/images/3/30/Boton_lugar.png",
     "speedTip": "Plantilla Lugar",
     "tagOpen": "{{Lugar\n|imagen = \n|size = \n|nombres = \n|localizacion = \n|autor = \n|historia = \n|descripcion = \n|afiliación = }}",
     "tagClose": "",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20120211214148/es.starwars/images/1/13/Botón_ciudad.png",
     "speedTip": "Plantilla Ciudad",
     "tagOpen": "{{Ciudad\n|fondoimagen  =\n|imagen       =\n|nombre       =",
     "tagClose": "\n|construido   =\n|destruido    =\n|reconstruido =\n|constructor  =\n|planeta      =\n|continente   =\n|localizacion =\n|clima        =\n|interes      =\n|poblacion    =\n|era          =\n|afiliacion   =\n}}",
     "sampleText": ""};

   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312002753/es.starwars/images/4/44/Button_comillas_latinas.png",
     "speedTip": "Referencia",
     "tagOpen": "<ref>",
     "tagClose": "</ref>",
     "sampleText": "Razón"};
--*/
   mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/es.starwars/images/c/c8/Button_redirect.png",
     "speedTip": "Redirect",
     "tagOpen": "#REDIRECT [[",
     "tagClose": "]]",
     "sampleText": "Inserta texto"};
/*
    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/es.starwars/images/6/64/Botón_categor%C3%ADa.png",
     "speedTip": "Categoría",
     "tagOpen": "[[Categoría:",
     "tagClose": "|{" + "{PAGENAME}}]]",
     "sampleText": "Nombre categoría"};

    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312002754/es.starwars/images/f/f1/Button_info-1.png",
     "speedTip": "Plantilla Información",
     "tagOpen": "{{Información\n|atencion=\n|descripcion=",
     "tagClose": "\n|fuente=\n|autor=\n|retoques=\n|licencia=\n|otras versiones=\n}}",
     "sampleText": ""};
--*/ 
    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/__cb20110312002752/es.starwars/images/f/fd/Button_blockquote.png",
     "speedTip": "Proponer el artículo para ser borrado",
     "tagOpen": "{{Borrar|",
     "tagClose": "}}",
     "sampleText": "Motivo"};

    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/1/11/Marcador.png",
     "speedTip": "Añadir un marcador de Usuario",
     "tagOpen": "{{marcador|",
     "tagClose": "}}",
     "sampleText": "Usuario"}; 

    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/es.starwars/images/8/8c/Button_RedX.png",
     "speedTip": "Posterior revisión",
     "tagOpen": "{{Esbozo",
     "tagClose": "}}"};
    
    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/b/ba/Boton_tres_puntos.png",
     "speedTip": "3 puntos",
     "tagOpen": "…",
     "tagClose": ""}; 
     
    mwCustomEditButtons[mwCustomEditButtons.length] = {
     "imageFile": "https://images.wikia.nocookie.net/neoxadventures/es/images/7/78/Boton_.png",
     "speedTip": "guion",
     "tagOpen": "—",
     "tagClose": ""};    
} 

/***************************************************
 * Comentarios de Facebook
 * Desactivado
 ***************************************************/

/*
(function(d, s, id) {
  var js, fjs = d.getElementsByTagName(s)[0];
  if (d.getElementById(id)) return;
  js = d.createElement(s); js.id = id;
  js.src = "//connect.facebook.net/es_ES/all.js#xfbml=1&appId=607147322650183";
  fjs.parentNode.insertBefore(js, fjs);
}(document, 'script', 'facebook-jssdk'));
*/

/***************************************************/
/**** Impedir el renombrado de página de usuario****/
/****            De es.pokemon.wikia.com         ***/
/***************************************************/
function disableUserpageMove() {
	var url = window.location.toString();
	var pn = mw.config.get('wgPageName', '');
	var pos = url.indexOf(pn);
	if (pos == -1) {
		url = decodeURIComponent(url);
	}
	pos = url.indexOf(pn);
	if (pos == -1) return; // fail :(
	var page = url.substr(url.indexOf(pn)+pn.length+1);
	pos = page.indexOf('?');
	if (pos != -1) {
		page = page.substr(0, pos);
	}
	pos = page.indexOf('/');
	if (pos != -1) {
		// Si hay barra es que se está trasladando una subpágina. Ok, lo permitimos
		return;
	}
	// Es página de usuario?
	var re_user = new RegExp('^(user|'+mw.config.get('wgFormattedNamespaces')['2']+'):', 'i');
	if (re_user.test(page)) {
		// Excluir admin y otros
		for (var i = 0; i < mw.config.get('wgUserGroups', []).length; i++) {
			if (mw.config.get('wgUserGroups')[i] == 'sysop' || mw.config.get('wgUserGroups')[i] == 'asistente' || mw.config.get('wgUserGroups')[i] == 'rollback') {
				return true;
			}
		}
		window.location = mw.config.get('wgArticlePath', '').replace('$1', 'Ayuda:Renombrar_mi_cuenta');
	}
}
 
if (mw.config.get('wgCanonicalSpecialPageName', '') == 'Movepage') {
	try {
		disableUserpageMove();
	} catch(e) {
		typeof(window.trataError)=='function'&&trataError(e);
	}
}


/***************************************************/
/****                FloatingToc                ****/
/****   http://dev.wikia.com/wiki/FloatingToc    ***/
/***************************************************/
/*Retirado momentaneamente hasta solucionar errores
importArticles({
    type: 'script',
    articles: [
        'u:dev:FloatingToc/code.js'
    ]
});*/

/************************************************/
/***            Link Preview                     ***/
/*** https://dev.fandom.com/wiki/LinkPreview     ***/
/************************************************
/***Desactivado por no funcional***/
/*** window.pPreview = $.extend(true, window.pPreview, {RegExp: (window.pPreview || {}).RegExp || {} });
window.pPreview.noimage = "https://vignette.wikia.nocookie.net/neoxadventures/images/f/fa/Logo_Blanco.png/revision/latest?cb=20180411164057&path-prefix=es";
window.pPreview.tlen = 1000;
window.pPreview.wholepage = true;
***/

/**************************************************
 * NeoXAdventures
 * Tablas cronológicas dinámicas
 **************************************************/

(function () {

    'use strict';

    
// Comprobación de carga del JavaScript

console.info('[NeoX] JavaScript de cronologías cargado');

// Detectar las tablas cronológicas

function detectarCronologias() {

    var tablas = document.querySelectorAll(
        'table.neox-cronologia'
    );

    console.info(
        '[NeoX] Tablas cronológicas encontradas:',
        tablas.length
    );

    tablas.forEach(function (tabla) {

        inicializarCronologia(tabla);

    });

}

// Inicialización de MediaWiki

mw.hook('wikipage.content').add(function () {

    detectarCronologias();

});

// Inicialización alternativa

if (document.readyState === 'loading') {

    document.addEventListener(
        'DOMContentLoaded',
        detectarCronologias
    );

} else {

    detectarCronologias();

}


    /**********************************************
     * FUNCIONES AUXILIARES
     **********************************************/

    function normalizar(texto) {

        return String(texto || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim();

    }

    function crearElemento(tipo, clase, texto) {

        var elemento = document.createElement(tipo);

        if (clase) {
            elemento.className = clase;
        }

        if (texto !== undefined) {
            elemento.textContent = texto;
        }

        return elemento;

    }

    function obtenerTexto(celda) {

        if (!celda) {
            return '';
        }

        var textos = [celda.textContent];

        celda.querySelectorAll('[title], img[alt]').forEach(
            function (elemento) {

                textos.push(
                    elemento.getAttribute('title') || ''
                );

                textos.push(
                    elemento.getAttribute('alt') || ''
                );

            }
        );

        return normalizar(textos.join(' '));

    }

    /**********************************************
     * INICIALIZACIÓN DE LA TABLA
     **********************************************/

    function inicializarCronologia(tabla) {

        if (tabla.dataset.neoxInicializada === 'si') {
            return;
        }

        if (!tabla.rows.length) {
            return;
        }

        var cabecera = tabla.rows[0];

        var columnas = Array.from(cabecera.cells);

        if (!columnas.length) {
            return;
        }

        tabla.dataset.neoxInicializada = 'si';

        var indices = {};

        columnas.forEach(function (celda, indice) {

            indices[normalizar(celda.textContent)] = indice;

        });

        var indiceTrama = indices['trama'];
        var indiceForo = indices['foro'];
        var indiceEstado = indices['estado'];

        function obtenerFilas() {

            return Array.from(tabla.rows).filter(
                function (fila) {

                    return fila !== cabecera
                        && fila.cells.length === columnas.length
                        && fila.cells[0].tagName === 'TD';

                }
            );

        }

        /******************************************
         * PANEL DE CONTROLES
         ******************************************/

        var panel = crearElemento(
            'div',
            'neox-cronologia-controles'
        );

        var titulo = crearElemento(
            'div',
            'neox-controles-titulo',
            'Opciones de consulta'
        );

        panel.appendChild(titulo);

        var filtros = crearElemento(
            'div',
            'neox-cronologia-filtros'
        );

        panel.appendChild(filtros);

        /******************************************
         * BUSCADOR
         ******************************************/

        var grupoBusqueda = crearElemento(
            'label',
            'neox-control-grupo'
        );

        grupoBusqueda.appendChild(
            crearElemento('span', '', 'Buscar')
        );

        var buscador = crearElemento(
            'input',
            'neox-cronologia-buscador'
        );

        buscador.type = 'search';

        buscador.placeholder =
            'Trama, personaje, foro...';

        grupoBusqueda.appendChild(buscador);

        filtros.appendChild(grupoBusqueda);

        /******************************************
         * FILTROS DESPLEGABLES
         ******************************************/

        function crearFiltro(indice, titulo, textoInicial) {

            if (indice === undefined) {
                return null;
            }

            var grupo = crearElemento(
                'label',
                'neox-control-grupo'
            );

            grupo.appendChild(
                crearElemento('span', '', titulo)
            );

            var selector = crearElemento('select');

            var opcionInicial = crearElemento(
                'option',
                '',
                textoInicial
            );

            opcionInicial.value = '';

            selector.appendChild(opcionInicial);

            var valores = new Map();

            obtenerFilas().forEach(function (fila) {

                var texto = fila.cells[indice]
                    .textContent.trim();

                if (texto && texto !== '—') {

                    valores.set(
                        normalizar(texto),
                        texto
                    );

                }

            });

            Array.from(valores.entries())
                .sort(function (a, b) {

                    return a[1].localeCompare(b[1], 'es');

                })
                .forEach(function (valor) {

                    var opcion = crearElemento(
                        'option',
                        '',
                        valor[1]
                    );

                    opcion.value = valor[0];

                    selector.appendChild(opcion);

                });

            grupo.appendChild(selector);

            filtros.appendChild(grupo);

            selector.addEventListener(
                'change',
                aplicarFiltros
            );

            return selector;

        }

        var filtroForo = crearFiltro(
            indiceForo,
            'Foro',
            'Todos los foros'
        );

        var filtroEstado = crearFiltro(
            indiceEstado,
            'Estado de conservación',
            'Todos los estados'
        );

        /******************************************
         * COLUMNAS VISIBLES
         ******************************************/

        var opciones = crearElemento(
            'details',
            'neox-columnas-opciones'
        );

        opciones.appendChild(
            crearElemento(
                'summary',
                '',
                'Mostrar / ocultar columnas'
            )
        );

        var listaColumnas = crearElemento(
            'div',
            'neox-columnas-lista'
        );

        opciones.appendChild(listaColumnas);

        var casillas = [];

        columnas.forEach(function (celda, indice) {

            var nombre = celda.textContent.trim();

            var etiqueta = crearElemento(
                'label',
                'neox-columna-opcion'
            );

            var casilla = crearElemento('input');

            casilla.type = 'checkbox';
            casilla.checked = true;

            // La columna Trama siempre permanece visible.

            if (indice === indiceTrama) {
                casilla.disabled = true;
            }

            etiqueta.appendChild(casilla);

            etiqueta.appendChild(
                document.createTextNode(' ' + nombre)
            );

            listaColumnas.appendChild(etiqueta);

            casillas.push(casilla);

            casilla.addEventListener(
                'change',
                aplicarColumnas
            );

        });

        panel.appendChild(opciones);

        /******************************************
         * CONTADOR Y RESTABLECIMIENTO
         ******************************************/

        var acciones = crearElemento(
            'div',
            'neox-cronologia-acciones'
        );

        var contador = crearElemento(
            'span',
            'neox-cronologia-contador'
        );

        contador.setAttribute('aria-live', 'polite');

        acciones.appendChild(contador);

        var boton = crearElemento(
            'button',
            'neox-cronologia-restablecer',
            'Restablecer'
        );

        boton.type = 'button';

        acciones.appendChild(boton);

        panel.appendChild(acciones);

        /******************************************
         * MOSTRAR Y OCULTAR COLUMNAS
         ******************************************/

        function aplicarColumnas() {

            Array.from(tabla.rows).forEach(function (fila) {

                if (fila.cells.length !== columnas.length) {
                    return;
                }

                Array.from(fila.cells).forEach(
                    function (celda, indice) {

                        celda.classList.toggle(
                            'neox-columna-oculta',
                            !casillas[indice].checked
                        );

                    }
                );

            });

        }

        /******************************************
         * APLICAR FILTROS
         ******************************************/

        function aplicarFiltros() {

            var consulta = normalizar(buscador.value);

            var palabras = consulta
                ? consulta.split(' ')
                : [];

            var foro = filtroForo
                ? filtroForo.value
                : '';

            var estado = filtroEstado
                ? filtroEstado.value
                : '';

            var filas = obtenerFilas();

            var visibles = 0;

            filas.forEach(function (fila) {

                var contenido = Array.from(fila.cells)
                    .map(obtenerTexto)
                    .join(' ');

                var coincideBusqueda = palabras.every(
                    function (palabra) {

                        return contenido.includes(palabra);

                    }
                );

                var coincideForo = !foro
                    || normalizar(
                        fila.cells[indiceForo].textContent
                    ) === foro;

                var coincideEstado = !estado
                    || normalizar(
                        fila.cells[indiceEstado].textContent
                    ) === estado;

                var visible = coincideBusqueda
                    && coincideForo
                    && coincideEstado;

                fila.classList.toggle(
                    'neox-fila-oculta',
                    !visible
                );

                if (visible) {
                    visibles++;
                }

            });

            contador.textContent =
                'Mostrando ' + visibles
                + ' de ' + filas.length
                + ' tramas';

        }

        /******************************************
         * EVENTOS
         ******************************************/

        buscador.addEventListener(
            'input',
            aplicarFiltros
        );

        boton.addEventListener('click', function () {

            buscador.value = '';

            if (filtroForo) {
                filtroForo.value = '';
            }

            if (filtroEstado) {
                filtroEstado.value = '';
            }

            casillas.forEach(function (casilla) {

                casilla.checked = true;

            });

            aplicarColumnas();
            aplicarFiltros();

        });

        /******************************************
         * INSERTAR EL PANEL
         ******************************************/

        var contenedor = tabla.closest(
            '.neox-cronologia-contenedor'
        ) || tabla;

        contenedor.parentNode.insertBefore(
            panel,
            contenedor
        );

        aplicarColumnas();
        aplicarFiltros();

    }

})();

// NEOX: botones para copiar fragmentos de código.
(function () {
    'use strict';

    mw.hook('wikipage.content').add(function ($content) {

        $content.find('.neox-copiar').each(function () {

            var contenedor = this;
            var codigo = contenedor.querySelector('pre');

            if (!codigo ||
                contenedor.querySelector('.neox-boton-copiar')) {
                return;
            }

            var boton = document.createElement('button');

            boton.type = 'button';
            boton.className = 'neox-boton-copiar';
            boton.textContent = 'Copiar código';

            boton.addEventListener('click', function () {

                navigator.clipboard.writeText(
                    codigo.textContent.trim()
                ).then(function () {

                    boton.textContent = '✓ Copiado';

                    setTimeout(function () {
                        boton.textContent = 'Copiar código';
                    }, 1800);

                }).catch(function () {

                    boton.textContent = 'Error al copiar';

                    setTimeout(function () {
                        boton.textContent = 'Copiar código';
                    }, 1800);

                });

            });

            contenedor.appendChild(boton);

        });

    });

}());