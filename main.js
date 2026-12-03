

$(function () {

  /* Pide un archivo .json al servidor sin recargar la página (AJAX) */
  function cargarJSON(url) {
    return $.ajax({ url: url, dataType: "json" });
  }

  /* Si se abre con doble clic (file://) el navegador bloquea AJAX */
  var ayudaLocal = location.protocol === "file:"
    ? " Abre el sitio con Live Server (VS Code) o desde el sitio publicado."
    : "";

  /* ---------- 1. MENÚ MÓVIL ---------- */
  $("#menuBoton").on("click", function () {
    $("#menuNav").slideToggle(250);                      // 250 ms de animación
    var abierto = $(this).attr("aria-expanded") === "true";
    $(this).attr("aria-expanded", !abierto);             // Accesibilidad
  });

  /* ---------- 2. SLIDER DEL BANNER (solo en index.html) ---------- */
  var $slides = $(".slide");
  var $puntos = $(".punto");

  if ($slides.length) {
    var actual = 0, animando = false, temporizador;

    function mostrarSlide(nuevo) {
      if (animando || nuevo === actual) return;
      animando = true;

      // El slide actual se desvanece y, al terminar, aparece el nuevo
      $slides.eq(actual).fadeOut(400, function () {
        $slides.eq(nuevo).fadeIn(400, function () { animando = false; });
      });

      $puntos.removeClass("activo").attr("aria-current", "false");
      $puntos.eq(nuevo).addClass("activo").attr("aria-current", "true");
      actual = nuevo;
    }

    // Cambio automático cada 5 segundos
    function iniciarAutomatico() {
      temporizador = setInterval(function () {
        mostrarSlide((actual + 1) % $slides.length);
      }, 5000);
    }

    // Clic en un punto: va a ese slide y reinicia el temporizador
    $puntos.on("click", function () {
      clearInterval(temporizador);
      mostrarSlide($(this).index());
      iniciarAutomatico();
    });

    $slides.eq(0).show();
    iniciarAutomatico();
  }

  /* ---------- 3. DETALLE DE SERVICIOS ----------
     Se usa $(document).on(...) porque las tarjetas se crean después,
     cuando AJAX termina de cargar el catálogo. */
  $(document).on("click", ".boton-detalle", function () {
    $(this).closest(".servicio").find(".servicio__detalle").slideToggle(300);
    var abierto = $(this).attr("aria-expanded") === "true";
    $(this).attr("aria-expanded", !abierto)
           .text(abierto ? "Ver detalle" : "Ocultar detalle");
  });

  /* ---------- 4. MANIPULACIÓN DEL DOM (JavaScript puro) ---------- */

  // 4.1 Año actual en el pie (getElementById + textContent)
  document.getElementById("anio").textContent = new Date().getFullYear();

  // 4.2 Saludo según la hora (getElementById + innerHTML)
  var saludo = document.getElementById("saludo");
  if (saludo) {
    var hora = new Date().getHours();
    var momento = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
    saludo.innerHTML = momento + ', bienvenido a Sopor<span class="verde">TEC</span>';
  }

  // 4.3 Contador de caracteres (querySelector + evento "input")
  var caja = document.querySelector("#falla");
  var contador = document.querySelector("#contadorFalla");
  if (caja && contador) {
    caja.addEventListener("input", function () {
      contador.textContent = caja.value.length + " / 300 caracteres";
    });
  }

  /* ---------- 5. FORMULARIO DE CONTACTO ----------
     Cada campo tiene su expresión regular (regex) y sus mensajes.
     ^ inicio · $ final · \d dígito · {9} nueve veces · [^\s@] todo menos espacio y @ */
  var reglas = {
    nombre:   { regex: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,}$/, vacio: "Escribe tu nombre.",
                error: "Usa solo letras y escribe al menos 3." },
    correo:   { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, vacio: "Escribe tu correo electrónico.",
                error: "El correo debe tener el formato nombre@dominio.com." },
    telefono: { regex: /^9\d{8}$/, vacio: "Escribe tu número de celular.",
                error: "Debe tener 9 dígitos y empezar con 9 (ej.: 999888777)." },
    falla:    { regex: /^[\s\S]{10,}$/, vacio: "Cuéntanos qué falla tiene tu equipo.",
                error: "Describe la falla con al menos 10 caracteres." }
  };

  // Revisa un campo: muestra su error (rojo) o lo marca como correcto (verde)
  function validar(id) {
    var regla = reglas[id];
    var valor = $("#" + id).val().trim();
    var mensaje = valor === "" ? regla.vacio : regla.regex.test(valor) ? "" : regla.error;

    $("#error-" + id).text(mensaje);
    $("#" + id).toggleClass("invalido", mensaje !== "")
               .toggleClass("valido", mensaje === "")
               .attr("aria-invalid", mensaje !== "");
    return mensaje === "";
  }

  var $form = $("#formContacto");
  if ($form.length) {
    // Validación al salir de cada campo
    $.each(reglas, function (id) {
      $("#" + id).on("blur", function () { validar(id); });
    });

    $form.on("submit", function (e) {
      e.preventDefault();                       // Evita que la página se recargue

      // Se validan todos (sin cortar en el primero) para mostrar todos los errores
      var correcto = true;
      $.each(reglas, function (id) {
        if (!validar(id)) correcto = false;
      });

      var $exito = $("#mensajeExito");
      if (correcto) {
        $exito.text("¡Gracias, " + $("#nombre").val().trim() + "! Recibimos tu solicitud y te responderemos pronto.").show();
        $form[0].reset();
        $form.find(".valido").removeClass("valido");
        // Nota: el formulario es demostrativo; para recibir los datos haría falta un backend.
      } else {
        $exito.hide();
      }
    });
  }

  /* ---------- 6. CATÁLOGO DE SERVICIOS (AJAX + JSON) ---------- */
  var $catalogo = $("#catalogo");
  if ($catalogo.length) {
    cargarJSON("data/servicios.json")
      .done(function (servicios) {
        // Una tarjeta por cada servicio del archivo JSON
        var html = servicios.map(function (s) {
          return '<article class="servicio">' +
                   '<div class="servicio__cabecera"><h3>' + s.nombre + '</h3><span class="precio">S/ ' + s.precio + '</span></div>' +
                   '<button class="boton-detalle" type="button" aria-expanded="false">Ver detalle</button>' +
                   '<div class="servicio__detalle"><p>' + s.detalle + '</p></div>' +
                 '</article>';
        }).join("");
        $catalogo.html(html);
      })
      .fail(function () {
        $catalogo.html('<p class="estado-carga estado-carga--error">No pudimos cargar el catálogo.' + ayudaLocal + '</p>');
      });
  }

  /* ---------- 7. SEGUIMIENTO DE REPARACIONES (AJAX + JSON + regex) ---------- */
  var ETAPAS = ["Diagnóstico", "Cotización", "Espera de repuestos", "Reparación", "Entrega"];
  var regexCodigo = /^ST-\d{4}$/;            // "ST", guion y 4 números
  var $seguimiento = $("#formSeguimiento");

  if ($seguimiento.length) {
    var $codigo = $("#codigo");
    var $resultado = $("#resultado");

    // Muestra un contenido con efecto jQuery (se oculta y luego se desliza)
    function mostrar(html) {
      $resultado.hide().html(html).slideDown(300);
    }
    function aviso(texto) {
      mostrar('<p class="estado-carga estado-carga--error">' + texto + '</p>');
    }

    // Arma la ficha de una reparación con su línea de tiempo
    function fichaReparacion(r) {
      var estado = r.finalizado ? "Entregado" : ETAPAS[r.etapaActual - 1];

      var etapas = ETAPAS.map(function (nombre, i) {
        var clase = r.finalizado || i < r.etapaActual - 1 ? "hecha" : i === r.etapaActual - 1 ? "actual" : "pendiente";
        var info = r.etapas[i] ? r.etapas[i].fecha + " — " + r.etapas[i].nota : "Aún no inicia.";
        return '<li class="' + clase + '"><strong>' + nombre + '</strong><span>' + info + '</span></li>';
      }).join("");

      var evidencias = r.evidencias.map(function (e) { return "<li>" + e + "</li>"; }).join("");

      return '<div class="panel reparacion">' +
               '<div class="reparacion__cabecera"><h2>' + r.codigo + '</h2>' +
                 '<span class="estado' + (r.finalizado ? " estado--listo" : "") + '">' + estado + '</span></div>' +
               '<p><strong>Equipo:</strong> ' + r.equipo + '</p>' +
               '<p><strong>Falla reportada:</strong> ' + r.falla + '</p>' +
               '<p><strong>Ingreso:</strong> ' + r.ingreso + ' | <strong>Cliente:</strong> ' + r.cliente + '</p>' +
               '<h3>Etapas del servicio</h3><ol class="etapas">' + etapas + '</ol>' +
               '<h3>Evidencias del diagnóstico</h3><ul class="evidencias">' + evidencias + '</ul>' +
             '</div>';
    }

    $seguimiento.on("submit", function (e) {
      e.preventDefault();
      var codigo = $codigo.val().trim().toUpperCase();
      $resultado.slideUp(150);

      // 1) Validación con regex
      var error = codigo === "" ? "Escribe tu código de seguimiento."
                : !regexCodigo.test(codigo) ? "El código tiene el formato ST-1234 (ST, guion y 4 números)." : "";
      $("#error-codigo").text(error);
      $codigo.toggleClass("invalido", error !== "");
      if (error) return;

      // 2) Petición AJAX al JSON y búsqueda del código
      cargarJSON("data/reparaciones.json")
        .done(function (lista) {
          var r = lista.find(function (item) { return item.codigo === codigo; });
          if (r) mostrar(fichaReparacion(r));
          else aviso("No encontramos el código " + codigo + ". Revisa que esté bien escrito.");
        })
        .fail(function () {
          aviso("No pudimos consultar los datos." + ayudaLocal);
        });
    });
  }

});
