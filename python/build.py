"""Optional: convert an exported/edited data/site-data.json into data/site-data.js (with a fresh version stamp so it overrides old browser edits)."""
import json, os, time
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
d = json.load(open(os.path.join(R, 'site-data.json'), encoding='utf-8')); d['_v'] = int(time.time())
open(os.path.join(R, 'site-data.js'), 'w', encoding='utf-8').write('window.SITE_DEFAULT=' + json.dumps(d, indent=1, ensure_ascii=False) + ';')
print('data/site-data.js updated')
