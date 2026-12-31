# The sinking of the Castillo Olite. Cartagena, March 1939

[Versión en español](README.es.md)

**[Watch the reconstruction](https://coforfe.github.io/castillo-olite-1939/)** (9 minutes, in Spanish, with spoken narration)

[![The order to fire: the Castillo Olite in front of La Parajola battery](docs/img/vista.jpg)](https://coforfe.github.io/castillo-olite-1939/)

On 7 March 1939, with the Spanish Civil War about to end, a coastal gun sank a ship off Cartagena with some two thousand of Franco's soldiers on board. More than twelve hundred died. This page recreates it as a video on a 1945 map. A viewer next to the map tells the story in 29 scenes: the uprising in the city, the expedition, the sinking, and what happened in Cartagena afterwards until the end of the war.

## What is documented and what is reconstructed

- **Documented:** events, names, times and figures. Every scene cites its source, nearly always with the page.
- **Reconstructed:** the movement on the map. Between known points the courses are approximate, and so are the ship's manoeuvre at the harbour mouth and the exact place of the wreck.
- **Where sources disagree**, the viewer says so. The largest difference is the death toll: 1,476 according to Pérez Adán, 1,223 according to Gómez Vizcaíno and 1,200 according to the city council in June 1939.
- **NOT VERIFIED:** no historian has reviewed it. The reference book, Luis Miguel Pérez Adán's *El hundimiento del Castillo Olite* (2004 and 2024), could not be consulted; his 2006 paper was used instead.

## Main sources

- Pérez Adán, Luis Miguel (2006). "La expedición sobre Cartagena y el hundimiento del Castillo Olite – Marzo de 1939". [Dialnet](https://dialnet.unirioja.es/servlet/articulo?codigo=2571058)
- Gómez Vizcaíno, Juan Antonio (2009). "Los acontecimientos de marzo de 1939 en Cartagena". *Revista de Historia Naval*, 106, pp. 73-86. [Dialnet](https://dialnet.unirioja.es/servlet/articulo?codigo=3106198)
- Egea Bruno, Pedro María (2016). "El final de la guerra civil: Cartagena, marzo de 1939". *Hispania Nova*, 14, pp. 139-164. [PDF](https://e-revistas.uc3m.es/index.php/HISPNOV/en/article/download/2968/1673/)
- Gutiérrez Aroca, Juan Bautista (2023). "La tragedia naval del 'Castillo de Olite': la Cruz Roja estuvo allí". *Arte, Arqueología e Historia*, 30, pp. 201-210. [PDF](https://www.artearqueohistoria.com/spip/IMG/pdf/-278.pdf)

The full list, with what was taken from each source, is [at the end of the page](https://coforfe.github.io/castillo-olite-1939/#documentacion).

## Files

- `docs/`: the page. `guion.js` holds texts, routes and times; `animacion.js` draws them. `docs/index.html` also opens offline.
- `datos/`: source maps and photographs, with their [provenance](datos/PROCEDENCIA.md) (in Spanish).
- `herramientas/preparar_mapa.py`: builds `docs/mapa-datos.js` and the images from `datos/`.

## Licences

Code, [MIT](LICENSE). Texts and animation, [CC BY 4.0](LICENSE-CC-BY-4.0.md). Maps, photographs and fonts keep their own licences, listed in that same file. Made with the help of Claude, an AI model.
