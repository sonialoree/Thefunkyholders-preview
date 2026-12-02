import json
st = {
 "waxes": [{"id": "c3", "name": "Cargill NatureWax C3 (recipient)", "density": 0.9, "price": 29, "stockG": 7228}, {"id": "kp", "name": "Kerax KeraSoy Pillar (formă)", "density": 0.9, "price": 0, "stockG": 0}],
 "catalog": [
  {"id": "white-christmas", "name": "White Christmas", "stock": 2, "tags": ["aroma", "ulei-parfumat", "materie-prima"], "usedG": 61.7, "costRon": 26.5, "bottleG": 47},
  {"id": "marine", "name": "Marine", "stock": 1, "tags": ["aroma", "ulei-parfumat", "materie-prima"], "description": "Ulei parfumat. " * 30},
  {"id": "lindt-blood-orange", "name": "Lindt Blood Orange", "stock": 0, "minStock": 0, "tags": ["aroma", "ulei-parfumat", "materie-prima"]},
  {"id": "borcan-314-ml-elena-to-70-deep", "name": "Borcan 314 ml Elena TO 70 deep", "stock": 42, "costRon": 1.69, "diamCm": 7.5, "circMm": 238, "labelHmm": 70, "volMl": 314, "tags": ["recipient", "materie-prima"], "supplier": "Perpetuum", "photos": ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]},
  {"id": "borcan-161-ml-elena-deep-to-58-mm", "name": "Borcan 161 ml Elena Deep TO 58 mm", "stock": 48, "costRon": 1.03, "diamCm": 6, "volMl": 161, "tags": ["recipient", "materie-prima"], "supplier": "Perpetuum"},
  {"id": "capac-twist-off-70-mm-extra-deep-negru", "name": "Capac twist off 70 mm extra deep negru", "stock": 50, "costRon": 0.61, "tags": ["recipient", "materie-prima"]},
  {"id": "fitil-cerat-12-5-cm-ardere-6-cm", "name": "Fitil cerat 12,5 cm, ardere 6 cm", "stock": 118, "costRon": 0.75, "tags": ["fitil", "materie-prima"]},
  {"id": "fitil-cerat-10-cm-ardere-8-cm", "name": "Fitil cerat 10 cm, ardere 8 cm", "stock": 78, "costRon": 0.72, "tags": ["fitil", "materie-prima"]},
  {"id": "colorant-rosu-intens-10-g", "name": "Colorant Roșu Intens 10 g", "stock": 2, "costRon": 11.87, "tags": ["colorant", "materie-prima"]},
  {"id": "gold-foil-flakes", "name": "Gold Foil Flakes", "stock": 3, "tags": ["decoratiune", "materie-prima"]},
  {"id": "topitor-ceara-vevor-10-l", "name": "Topitor de ceară VEVOR 10 l", "stock": 1, "costRon": 374.01, "tags": ["echipament"]},
  {"id": "161-ml-elena-borcan", "name": "161 ml Elena Borcan", "priceRon": 93, "stock": 4, "tags": []},
  {"id": "sweet-lilac", "name": "Sweet Lilac", "stock": 0, "minStock": 0, "tags": ["instagram"], "photos": ["bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"]}
 ],
 "recipes": [
  {"id": "rec-1", "name": "161 ml Elena Borcan", "mode": "vol", "vol": 161, "frag": 8, "loss": 5, "waxId": "c3", "aromaId": "marine", "jarId": "borcan-161-ml-elena-deep-to-58-mm", "wickId": "fitil-cerat-12-5-cm-ardere-6-cm", "wickPer": 1, "note": "70 grade torn aroma.", "productId": "", "prodName": ""},
  {"id": "rec-2", "name": "312 ml Elena", "mode": "vol", "vol": 314, "frag": 8, "loss": 5, "waxId": "c3", "aromaId": "white-christmas", "jarId": "borcan-314-ml-elena-to-70-deep", "wickId": "fitil-cerat-10-cm-ardere-8-cm", "wickPer": 1, "productId": "", "prodName": ""}
 ],
 "batches": [
  {"id": "b1", "lot": "L261202-1", "date": "2026-12-02", "productId": "161-ml-elena-borcan", "qty": 2, "waxId": "c3", "waxG": 281.8, "waxNeed": 281.8, "aromas": [{"id": "white-christmas", "fragG": 22.5, "bottleG": 0, "bottles": 0}], "jarId": "borcan-161-ml-elena-deep-to-58-mm", "jarN": 2, "wickId": "fitil-cerat-12-5-cm-ardere-6-cm", "wickN": 2, "cureDays": 14, "readyAt": "2026-12-16"},
  {"id": "b0", "lot": "L261101-1", "date": "2026-11-01", "productId": "161-ml-elena-borcan", "qty": 2, "waxId": "c3", "waxG": 280, "waxNeed": 280, "aromas": [], "cureDays": 14, "readyAt": "2026-11-15"}
 ],
 "products": [{"id": "pc1", "name": "161 ml Elena Borcan", "price": 93, "cost": 30.99, "waxG": 134.2, "fragG": 10.7}, {"id": "pc2", "name": "312 ml Elena Borcan", "price": 123, "cost": 40.8, "waxG": 261.7, "fragG": 20.9}],
 "orders": [{"id": "ord-1", "client": "Maria", "contact": "0722", "address": "Str. X", "productIds": ["161-ml-elena-borcan"], "qtys": {"161-ml-elena-borcan": 1}, "taken": {}, "what": "", "total": 93, "due": "2026-12-10", "paid": True, "paidAt": "2026-12-02", "status": "de_pregatit", "awb": "", "scanCode": "TFH-1", "createdAt": "2026-12-02T10:00:00Z", "updatedAt": "2026-12-02T10:00:00Z"}],
 "expenses": [{"id": "e1", "supplier": "Perpetuum", "date": "2026-11-16", "docNo": "AX", "total": 232.11, "transportGross": 37.61, "stocked": True, "lines": [{"name": "Borcan", "qty": 50, "um": "buc", "unitGross": 1.69, "kind": "jars", "applied": {"id": "borcan-314-ml-elena-to-70-deep", "n": 50}}]},
              {"id": "e2", "supplier": "ceara-soia.ro", "date": "2026-11-26", "total": 799.43, "pending": True, "stocked": False, "lines": [{"name": "Cargill NatureWax C3 (recipient)", "qty": 23, "um": "kg", "unitGross": 23.5, "kind": "ceara"}]},
              {"id": "e3", "supplier": "Anthropic (Claude)", "date": "2026-12-01", "total": 569.65, "stocked": False, "lines": [{"name": "Claude Max", "qty": 1, "um": "lună", "unitGross": 569.65, "kind": "altele"}]}],
 "docs": [{"id": "doc-lbo-0%d" % i, "assetId": "c" * 32, "ctype": "image/jpeg", "name": "Fișa aromei Lindt Blood Orange (%d din 3)" % i, "date": "2026-11-29", "supplier": "ceara-soia.ro", "expId": "", "note": "", "createdAt": "2026-11-29T12:00:00Z"} for i in (1, 2, 3)]
        + [{"id": "doc-x", "assetId": "d" * 32, "ctype": "application/pdf", "size": 17000000, "name": "Etichete de iarnă 314 ml (PDF)", "date": "2026-11-30", "supplier": "Etichete de iarnă", "expId": "", "note": "", "createdAt": "2026-11-30T12:00:00Z"}],
 "energy": {"price": 1.57, "devices": [{"id": "topitor-ceara-vevor-10-l", "name": "Topitor de ceară VEVOR 10 l", "watts": 1100}], "running": None, "sessions": [{"id": "s1", "dev": "topitor-ceara-vevor-10-l", "w": 1100, "start": "2026-12-02T09:00:00Z", "end": "2026-12-02T11:00:00Z", "min": 120, "note": "tura"}], "bills": [{"id": "bill1", "supplier": "PPC Energie", "no": "26MI", "from": "2026-10-01", "to": "2026-10-31", "kwh": 91, "total": 142.79}]},
 "notes": [{"id": "n1", "text": "Notă test\nrând 2", "createdAt": "2026-12-01T10:00:00Z", "updatedAt": "2026-12-01T10:00:00Z"}],
 "suppliers": [{"id": "sup-perpetuum", "name": "Perpetuum", "what": "Borcane", "note": "", "url": "", "aromaIds": []}],
 "calc": {"aroma": "white-christmas", "frag": 8, "jar": "borcan-314-ml-elena-to-70-deep", "loss": 5, "mode": "vol", "qty": 2, "rec": "", "vol": 280, "wax": "c3"},
 "settings": {"brand": "The Funky Holders", "contact": "@thefunkyholders", "cureDays": 14, "logo": "png-gradient", "rate": 55},
 "plan": [{"src": "r:rec-1", "n": 10}],
 "shopping": []
}
json.dump(st, open('/tmp/claude-0/-home-user/5a984100-ba3d-5abd-93c9-d8b8ffb6074c/scratchpad/audit/fixture.json', 'w'), ensure_ascii=False)
print('ok')
