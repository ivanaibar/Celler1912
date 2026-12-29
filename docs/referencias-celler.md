# Referencias del Celler 1912

La escena recrea la entrada actual en el carrer Major, 55. La crónica de 2025 sitúa la ampliación hacia Major en la esquina con Sant Roc y describe el espacio al fondo como parte de la bodega anterior. [Ficha de L’Hospitalet Turisme](https://hospitaletturisme.l-h.cat/detallDirectori.aspx?Fw9EVw48XS5jG45Z7hy1cV0DTJj8QszG1U4c5Ylxg34qazAfZpmUJ5hFCz9jKfomnhECy6045a4ouKNyd4eZkYKzUem65ZhyOVp=) · [Crónica y fotografías de 2025](https://www.elnacional.cat/es/gourmeteria/opinion-criticas/bodega-centenaria-hospitalet-es-centro-neuralgico-vermu-anchoas_1370099_102.html)

| Referencia | Qué aporta a la escena |
| --- | --- |
| [Street View desde Major, julio de 2024](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=41.3594079%2C2.0976883) | Calle estrecha adoquinada, aceras de losas, bolardos negros, fachada salmón con cercos claros y balcones de hierro. Desde enfrente, los ventanales quedan a la izquierda de la puerta y la plaza de Sant Roc a la derecha. Los arcos apuntados y el friso cerámico están en la fachada opuesta. |
| [Fotos de la ficha en Google Maps](https://www.google.com/maps/place/Celler+1912/@41.3594079,2.0976883,17z/data=!4m6!3m5!1s0x12a499230a685ac5:0xb5b124b86bb49267!8m2!3d41.3594079!4d2.0976883!16s%2Fg%2F1q5bm3770) y [fotos de Víctor Antich](https://www.elnacional.cat/es/gourmeteria/opinion-criticas/bodega-centenaria-hospitalet-es-centro-neuralgico-vermu-anchoas_1370099_102.html) | Mostrador con frente gris y encimera de madera, vitrina, nevera de madera, botas horizontales elevadas, estantes, mesas de barril, taburetes y suelo cerámico. Una foto de la galería muestra botelleros junto a un paso interior. |
| [Instagram del Celler](https://www.instagram.com/celler1912/?hl=es) | Las publicaciones accesibles muestran las bandejas de la vitrina, el acabado de la encimera y las mesas de barril. |

El croquis a mano aportado por el propietario del proyecto guía la distribución interior. Sitúa la barra en U y la cocina a la izquierda de la entrada, el mobiliario en la galería de la derecha y el acceso a los dos lavabos al fondo. Las zonas rayadas se representan como volúmenes fijos. El croquis no indica medidas, por lo que las anchuras, distancias y dimensiones del mobiliario son aproximadas. Las fotos orientan los acabados y el aspecto del mobiliario. La geometría, los materiales y la rotulación de la escena se crearon para el proyecto.

El reportaje de 2025 muestra el frente gris de la barra con encimera y repisa de madera, las bandejas bajo una tira blanca en la vitrina, la nevera con puertas de madera y herrajes a la vista, y los botelleros junto a las botas. Estos detalles se recrean con geometría y vetas generadas en la escena. La luz fría de los ventanales de Sant Roc se combina con pantallas metálicas y focos empotrados, con intensidades aproximadas. [Fotografías de Víctor Antich](https://www.elnacional.cat/es/gourmeteria/opinion-criticas/bodega-centenaria-hospitalet-es-centro-neuralgico-vermu-anchoas_1370099_102.html)

## Cliente de prueba en Blender

Abre la visita con `?piloto-cliente` para ver a un cliente al lado de la barra. La secuencia se reproduce una vez al cargar. El personaje estilizado y sus movimientos se crearon para el proyecto en Blender. Usa piezas articuladas y una animación de nueve segundos. El taburete de referencia está en `(-3.32, 1.31)` en el plano del suelo.

[El script del piloto](../scripts/art/cliente-piloto.py) recrea la escena en Blender. El archivo [cliente-piloto.glb](../src/assets/characters/cliente-piloto.glb) se exportó desde el servidor local de dcc-mcp-blender con `export_animation_mode=SCENE` y `export_anim_scene_split_object=false`. Babylon.js carga el modelo al abrir el piloto. [dcc-mcp-blender](https://github.com/dcc-mcp/dcc-mcp-blender)
