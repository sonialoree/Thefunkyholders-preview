import json, sys, re, importlib.util
H = '/tmp/claude-0/-home-user/5a984100-ba3d-5abd-93c9-d8b8ffb6074c/scratchpad/i18n/'
def load(n):
    sp = importlib.util.spec_from_file_location(n, H + n + '.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
D = {}
for n in ('dict1', 'dict2', 'dict3', 'dict4'):
    try: D.update(load(n).D)
    except FileNotFoundError: pass
R = load('rules').R
dic = [[k, v[0], v[1]] for k, v in D.items()]
rules = [[p, e, i] for p, e, i in R]
for r in rules: re.compile(r[0])
rt = open(H + 'runtime.js').read().replace('__DICT__', json.dumps(dic, ensure_ascii=False)).replace('__RULES__', json.dumps(rules, ensure_ascii=False)).replace('__FRAGS__', json.dumps(load('rules').F, ensure_ascii=False))
s = open(H + 'base.html').read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a[:80], c); s = s.replace(a, b)
# locale follows language
cnt = s.count("'ro-RO'"); s = s.replace("'ro-RO'", "LOC"); print('ro-RO replaced', cnt)
# runtime goes first in the main script
i = s.index('<script>\n(function(){') if '<script>\n(function(){' in s else s.index('<script>')
j = s.index('\n', i) + 1
s = s[:j] + rt + '\n' + s[j:]
# language selector in header (left column) + css
rep('<header class="top"><img class="brandlogo"', '<header class="top"><div id="langsel" class="langsel" role="group" aria-label="Limba"><button type="button" data-l="ro">RO</button><button type="button" data-l="en">EN</button><button type="button" data-l="it">IT</button></div><img class="brandlogo"')
css = ("#langsel{grid-column:1;grid-row:1;justify-self:start;display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(255,255,255,.08)}\n"
       "#langsel button{border:0;background:transparent;color:#CDBBE6;font:700 11.5px/1 var(--body);padding:7px 8px;border-radius:999px;cursor:pointer;min-width:30px}\n"
       "#langsel button[aria-pressed=true]{background:var(--grad);color:#fff}\n</style>")
assert s.count('</style>') == 1; s = s.replace('</style>', css)
# start observer once the app has booted
rep('render();boot();', 'render();boot();i18nStart();')
# assistant answers in the chosen language
rep("function ctx(tools){return 'Ești asistentul brandului '", "function ctx(tools){return (LANG==='en'?'IMPORTANT: always reply in English.\\n\\n':LANG==='it'?'IMPORTANTE: rispondi sempre in italiano.\\n\\n':'')+'Ești asistentul brandului '")
# relative day words
rep("if(loc===t)return 'Azi';if(loc===addDays(t,-1))return 'Ieri';", "if(loc===t)return tr('Azi');if(loc===addDays(t,-1))return tr('Ieri');")
open(H + 'out.html', 'w').write(s)
print('dict', len(dic), 'rules', len(rules), 'size', len(s))
