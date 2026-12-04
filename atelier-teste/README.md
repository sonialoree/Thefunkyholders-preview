# Teste pentru aplicația Atelier

1. Descarcă index.html al aplicației (și folderul logo/) într-un folder.
2. python3 fixture.py (creează fixture.json cu date de test).
3. node crawl.js <cale>/index.html shots  — toate paginile, telefon și ecran lat: erori, ieșiri din ecran, text prea mic.
4. node interact.js <cale>/index.html  — clicuri: rețete, preț, curent, documente, plan, turnare.
5. node cer.js <cale>/index.html  — salvarea unei rețete de ceramică.
