# /// script
# requires-python = ">=3.11"
# dependencies = ["osmium>=4.0", "shapely>=2.0"]
# ///
"""uv run scripts/berlin-tables.py /path/to/berlin-latest.osm.pbf [cached-overpass.json] [cached-grounds-dir]

PBF: https://download.geofabrik.de/europe/germany/berlin.html
The Berlin state boundary comes from Overpass; the local extract supplies street
names and enclosing areas. No reverse-geocoding service or user position needed.
"""
import json
from pathlib import Path
import sys
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import osmium
import shapely as geo
from shapely.geometry import shape

QUERY = '''[out:json][timeout:60];area["ISO3166-2"="DE-BE"]->.b;
(nwr["sport"~"(^|;)table_tennis(;|$)"](area.b);nwr["leisure"="table_tennis"](area.b);
nwr["playground"="table_tennis"](area.b););out center qt;'''


def fetch():
    url = 'https://overpass-api.de/api/interpreter?' + urlencode({'data': QUERY})
    request = Request(url, headers={'User-Agent': 'CourtFinder-Berlin/1.0 (https://tennis.marvinaziz.de/)'})
    with urlopen(request, timeout=100) as response:
        return json.load(response)


# Berlin's public green space register (dl-de-zero-2.0). A public site is
# evidence about its grounds only, not about the access rules for any table.
def public_grounds(cache):
    for layer, label in [('spielplaetze', 'playground'), ('gruenanlagen', 'green space')]:
        if cache:
            data = json.loads((cache / f'{layer}.json').read_text())
        else:
            url = ('https://gdi.berlin.de/services/wfs/gruenanlagen?service=WFS&version=2.0.0'
                   f'&request=GetFeature&typeNames=gruenanlagen:{layer}&outputFormat=application/json&srsName=EPSG:4326')
            with urlopen(url, timeout=100) as response:
                data = json.load(response)
        if len(data['features']) != int(data['numberMatched']) or len(data['features']) < 1500:
            raise ValueError(f'Incomplete Berlin register: {layer}')
        yield label, geo.STRtree([shape(f['geometry']) for f in data['features']
                                  if f['properties']['widmung'] == 'gewidmet'])


# Locally scaled coordinates for nearest-street and proximity comparisons only.
def point(lon, lat):
    return lon * 67800, lat * 111200


class Context(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.streets = []
        self.areas = []
        self.wkb = osmium.geom.WKBFactory()

    def way(self, way):
        t = way.tags
        if not t.get('highway') or not t.get('name') or t.get('highway') in ('motorway', 'motorway_link', 'trunk', 'steps', 'cycleway'):
            return
        line = [point(n.lon, n.lat) for n in way.nodes if n.location.valid()]
        if len(line) > 1:
            self.streets.append((geo.LineString(line), t['name']))

    def area(self, area):
        t = area.tags
        kind = None
        if t.get('boundary') == 'administrative' and t.get('admin_level') in ('9', '10'):
            kind = 'neighborhood'
        elif (t.get('amenity') in ('school', 'kindergarten', 'childcare')
              or t.get('landuse') in ('education', 'school')
              or t.get('building') in ('school', 'kindergarten')
              or t.get('school') == 'yard'):
            kind = 'school'
        elif t.get('amenity') == 'prison':
            kind = 'restricted'
        elif t.get('access') in ('private', 'no', 'residents', 'customers', 'permit'):
            kind = 'restricted'
        elif t.get('leisure') in ('park', 'playground', 'recreation_ground', 'sports_centre') or t.get('place') == 'square':
            kind = 'park'
        if not kind or (kind in ('park', 'neighborhood') and not t.get('name')):
            return
        try:
            shape = geo.from_wkb(self.wkb.create_multipolygon(area))
        except (RuntimeError, osmium.InvalidLocationError):
            return
        self.areas.append((shape, kind, t.get('name'), t.get('fee')))


def build(osm, context, grounds):
    areas = geo.STRtree([a[0] for a in context.areas])
    streets = geo.STRtree([s[0] for s in context.streets])
    records = []
    for el in osm['elements']:
        t = el['tags']
        # Don't turn a club office, shop, bar or multi-sport building into a table.
        if (t.get('leisure') not in (None, 'pitch', 'table_tennis')
                or any(k in t for k in ('shop', 'disused:shop', 'club', 'amenity', 'building', 'demolished:leisure', 'disused:leisure'))
                or 'verify sport' in t.get('fixme', '')):
            continue
        coords = el.get('center', el)
        lat, lon = coords['lat'], coords['lon']
        pt = geo.Point(lon, lat)
        within = sorted((context.areas[i] for i in areas.query(pt, predicate='within')), key=lambda a: a[0].area)
        def area_name(kind):
            return next((a[2] for a in within if a[1] == kind), None)
        street = context.streets[streets.nearest(geo.Point(*point(lon, lat)))][1]
        school = any(a[1] == 'school' for a in within)
        access = t.get('access')
        if access in ('no', 'private', 'residents', 'permit', 'customers'):
            access = 'restricted'
        elif any(a[1] in ('restricted', 'school') for a in within):
            access = 'restricted'
        elif access in ('yes', 'permissive'):
            access = 'public'
        else:
            access = None
        fee = 'yes' if any(a[3] == 'yes' for a in within) else t.get('fee')
        rec = dict(id=el['type'][0] + str(el['id']), lat=round(lat, 6), lng=round(lon, 6),
                   area=area_name('neighborhood'), park=area_name('park'), street=street,
                   access=access, fee=fee, net=t.get('pitch:net', t.get('net')), lit=t.get('lit'),
                   covered=t.get('covered'), wheelchair=t.get('wheelchair'), material=t.get('material'),
                   ground=t.get('surface'), checked=t.get('check_date'), indoor=t.get('indoor'))
        if school:
            rec['school'] = True
        if access != 'restricted':
            for label, polygons in grounds:
                if polygons.query(pt, predicate='within').size:
                    rec['grounds'] = label
                    break
        if t.get('wikimedia_commons', '').startswith('File:'):
            rec['commons'] = t['wikimedia_commons'][5:]
        if 'panoramax' in t:
            rec['panorama'] = t['panoramax']
        if 'round table' in t.get('note', '').lower() or 'Circular table' in t.get('note', ''):
            rec['round'] = True
        if 'net:material' in t:
            rec['netMaterial'] = t['net:material']
        records.append({k: v for k, v in rec.items() if v is not None})
    return sorted(records, key=lambda r: r['id'])


if __name__ == '__main__':
    data = json.loads(Path(sys.argv[2]).read_text()) if len(sys.argv) > 2 else fetch()
    if data.get('remark') or len(data['elements']) < 2000:
        raise ValueError('Check the Overpass response before replacing the snapshot')
    context = Context()
    context.apply_file(sys.argv[1], locations=True)
    grounds = list(public_grounds(Path(sys.argv[3]) if len(sys.argv) > 3 else None))
    tables = build(data, context, grounds)
    dest = Path(__file__).resolve().parents[1] / 'public' / 'berlin-tables.json'
    with dest.open('w') as f:
        f.write('{"source":"© OpenStreetMap contributors · https://www.openstreetmap.org/copyright",')
        f.write('"license":"ODbL 1.0 · https://opendatacommons.org/licenses/odbl/1-0/",')
        f.write('"groundsSource":"Berlin Grünanlagenbestand · dl-de-zero-2.0 · https://gdi.berlin.de/services/wfs/gruenanlagen",')
        f.write('"asOf":"' + data['osm3s']['timestamp_osm_base'][:10] + '","tables":[\n')
        f.write(',\n'.join(json.dumps(t, ensure_ascii=False, separators=(',', ':')) for t in tables))
        f.write('\n]}\n')
    print(len(tables), 'mapped records written to', dest)
