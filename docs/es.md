# Neo Smart Blinds

Persianas y toldos Neo Smart Blinds: abrir, cerrar y posición

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Neo Smart Blinds** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración se comunica con su **Neo Smart Controller** por su red local (API HTTP local, sin nube ni cuenta). Abra la pestaña **Configuración** e indique:

- **Dirección del controlador**: la dirección IP o el nombre de host del controlador (asígnele una IP fija en el router).
- **Puerto del controlador**: 8838 por defecto.
- **Persianas**: una persiana por línea (o separadas por `;`), como `Nombre=código`, p. ej. `Salón=123456.1`. El código es el id del controlador, un punto y el canal de la persiana. Si la renombra, conserva su dispositivo en Gladys, porque el código la identifica.

Guarde y use **Probar la conexión** para comprobar que el controlador responde.

## Uso

Abra la pestaña **Descubrimiento**: cada persiana configurada aparece como un dispositivo con dos características, el **estado** (abrir / parar / cerrar) y la **posición** (0 % cerrada, 100 % abierta). Añádalos a sus habitaciones y paneles.

El controlador Neo no sabe dónde está realmente una persiana: Gladys muestra la última posición **ordenada**. Una persiana movida con su mando no se refleja.

## Escenas y paneles

- **Disparador** _Conexión del controlador modificada_: se dispara cuando el controlador deja de responder o vuelve a hacerlo (filtro por estado; variables `status` y `host`). El controlador se comprueba cada minuto.
- **Acción** _Abrir, cerrar o parar una persiana_ y **acción** _Ajustar la posición de una persiana_ (0 a 100). Ambas devuelven `sent`.
- **Widget** _Persianas_: posición en vivo de las persianas (hasta 4), conexión del controlador y botones _Abrir todo_ / _Parar todo_ / _Cerrar todo_.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-neo-smart-blinds/issues).
