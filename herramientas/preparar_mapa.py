"""Prepara la cartografía de la recreación a partir de los datos de `datos/`.

Entrada : Natural Earth 1:10 m (tierra e islas), MTN50 h. 977 (1945, IGN), OSM (Escombreras actual).
Salida  : docs/mapa-datos.js, docs/img/*.webp
Uso     : python herramientas/preparar_mapa.py   (necesita shapely y pillow)
"""
import json, math, pathlib
from PIL import Image
from shapely.geometry import shape, box, LineString
from shapely.ops import unary_union

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DATOS, DOCS = RAIZ / "datos", RAIZ / "docs"
CAJA = (-15.0, 30.0, 19.0, 47.0)
K = 6378.137  # km; mismas unidades que animacion.js


def xy(lon, lat):
    return K * math.radians(lon), K * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def proyecta(geom):
    from shapely.ops import transform
    return transform(lambda x, y, z=None: tuple(zip(*[xy(a, b) for a, b in zip(x, y)])), geom)


def anillos(geom, minimo=0.0):
    polis = [geom] if geom.geom_type == "Polygon" else [g for g in getattr(geom, "geoms", []) if g.geom_type == "Polygon"]
    salida = []
    for p in polis:
        for r in (p.exterior, *p.interiors):
            if p.area >= minimo:
                salida.append([round(c, 2) for x, y in r.coords for c in (x, y)])
    return salida


# --- Tierra -----------------------------------------------------------------
tierra = []
for f in ("ne_10m_land", "ne_10m_minor_islands"):
    for rasgo in json.loads((DATOS / f"{f}_recorte.geojson").read_text())["features"]:
        tierra.append(shape(rasgo["geometry"]).buffer(0))
tierra = proyecta(unary_union(tierra).intersection(box(*CAJA)))
x0, y0 = xy(CAJA[0], CAJA[1]); x1, y1 = xy(CAJA[2], CAJA[3])
marco = box(x0, y0, x1, y1)

# --- Líneas de agua (como en los mapas grabados) ------------------------------
aguas = []
for d in (5, 11, 18, 26, 36, 48, 62):
    zona = tierra.buffer(d, quad_segs=3).simplify(1.2)
    borde = zona.boundary.intersection(marco.buffer(-1))
    lineas = [borde] if borde.geom_type == "LineString" else list(getattr(borde, "geoms", []))
    aguas.append([[round(c, 1) for x, y in l.coords for c in (x, y)] for l in lineas if l.length > 12])

# --- Dársena de Escombreras actual (OpenStreetMap) -----------------------------
zona = box(-0.9745, 37.5535, -0.9440, 37.5745)
hoy = []
for e in json.loads((DATOS / "osm_escombreras_actual.json").read_text())["elements"]:
    if e.get("tags", {}).get("natural") != "coastline":
        continue
    tramo = LineString([(p["lon"], p["lat"]) for p in e["geometry"]]).intersection(zona)
    for l in ([tramo] if tramo.geom_type == "LineString" else getattr(tramo, "geoms", [])):
        if l.length:
            hoy.append([round(c, 3) for a, b in l.coords for c in xy(a, b)])

def difumina(tam, caja):
    """Máscara: el mapa se funde con el mar vectorial lejos de la costa, en los bordes y donde acaba el papel."""
    from PIL import ImageDraw, ImageFilter
    w, h = tam[0] // 4, tam[1] // 4
    (X0, Y0), (X1, Y1) = xy(caja[0], caja[1]), xy(caja[2], caja[3])
    px = lambda x, y: ((x - X0) / (X1 - X0) * w, (Y1 - y) / (Y1 - Y0) * h)
    km = w / (X1 - X0)
    m = Image.new("L", (w, h), 0)
    zona = tierra.buffer(3.6).intersection(box(X0 + 1, Y0, X1 - 1, Y1 - 1))
    zona = zona.intersection(box(X0, xy(0, 37.5145)[1], X1, Y1))  # la hoja termina hacia 37,50 N
    for p in getattr(zona, "geoms", [zona]):
        ImageDraw.Draw(m).polygon([px(*q) for q in p.exterior.coords], fill=255)
    return m.filter(ImageFilter.GaussianBlur(0.42 * km)).resize(tam, Image.BICUBIC)


# --- Mapas ráster ---------------------------------------------------------------
hojas = {"bahia": (-1.050, 37.535, -0.920, 37.625), "entorno": (-1.200, 37.480, -0.780, 37.740)}
mapa = {"tierra": anillos(tierra.simplify(0.35), 1.5), "aguas": aguas, "hoy": hoy, "hojas": {}}
(DOCS / "img").mkdir(parents=True, exist_ok=True)
for nombre, (a, b, c, d) in hojas.items():
    im = Image.open(DATOS / f"mtn50_0977_1945_{nombre}.jpg").convert("RGB")
    if nombre == "entorno":
        im.putalpha(difumina(im.size, (a, b, c, d)))
    else:  # bordes suaves para que no se note el salto entre las dos imágenes
        from PIL import ImageFilter
        w, h = im.size[0] // 4, im.size[1] // 4
        m = Image.new("L", (w, h), 0); m.paste(255, (22, 22, w - 22, h - 22))
        im.putalpha(m.filter(ImageFilter.GaussianBlur(9)).resize(im.size, Image.BICUBIC))
    im.save(DOCS / "img" / f"{nombre}.webp", quality=74, method=6)
    mapa["hojas"][nombre] = [round(v, 4) for v in (*xy(a, b), *xy(c, d))]
for origen, destino, ancho in (("commons_zaandijk", "zaandijk", 900), ("commons_restos_pecio", "restos", 900)):
    im = Image.open(DATOS / f"{origen}.jpg").convert("RGB")
    im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS).save(DOCS / "img" / f"{destino}.webp", quality=78, method=6)

(DOCS / "mapa-datos.js").write_text("// Generado por herramientas/preparar_mapa.py\nwindow.MAPA=" + json.dumps(mapa, separators=(",", ":")) + ";\n")
for f in ("mapa-datos.js", "img/bahia.webp", "img/entorno.webp", "img/zaandijk.webp", "img/restos.webp"):
    print(f, (DOCS / f).stat().st_size // 1024, "KB")
print("anillos", len(mapa["tierra"]), "tramos actuales", len(hoy))
