#!/usr/bin/env python3
"""Go-live switch for kylehenrydental.com.

Run from the repo root:  python3 tools/go-live.py          (makes the changes)
                         python3 tools/go-live.py --check  (only reports what would change)

What it does (safe to run more than once):
  1. Takes the preview "noindex, nofollow" tag off every real page so Google can index them.
     The forwarding pages left at the old flat addresses keep their "noindex,follow" tag on purpose,
     and so does /follow-us/ ("noindex, follow") until the social profiles exist.
  2. Points the 404 page at the domain root instead of /preview-bold/.
  3. Writes the CNAME file so GitHub Pages serves this repo at kylehenrydental.com.
     Also removes the test copies (CC) from the contact form in site.js.
  4. Updates the README launch note.
The holding page repo (dyadmarketects/holding-page) must give up the domain first:
delete its CNAME file and push, then run this and push. See CLAUDE.md.
"""
import glob, os, re, sys

CHECK = '--check' in sys.argv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
PREVIEW_TAG = re.compile(r'[ \t]*<meta name="robots" content="noindex(?:, ?nofollow)?">\n?')
changed = []

for f in sorted(glob.glob('**/*.html', recursive=True)):
    s = open(f, encoding='utf-8').read()
    if 'http-equiv="refresh"' in s:          # forwarding page: keep it out of Google
        continue
    n = PREVIEW_TAG.sub('', s)
    if f == '404.html':
        n = n.replace('/preview-bold/', '/')
    if n != s:
        changed.append(f)
        if not CHECK:
            open(f, 'w', encoding='utf-8').write(n)

# the contact form copied test addresses until launch: take that block out
sj = open('site.js', encoding='utf-8').read()
sj2 = re.sub(r'  /\* TEST-CC-START.*?TEST-CC-END \*/\n', '', sj, flags=re.S)
if sj2 != sj:
    changed.append('site.js')
    if not CHECK:
        open('site.js', 'w', encoding='utf-8').write(sj2)

cname = 'kylehenrydental.com\n'
if not os.path.exists('CNAME') or open('CNAME').read() != cname:
    changed.append('CNAME')
    if not CHECK:
        open('CNAME', 'w').write(cname)

readme = '# Kyle Henry Dental & Wellness\n\nLive at https://kylehenrydental.com\n\nThis repo is the live site. Pages are indexable. The forwarding pages at the old flat addresses stay noindex.\n'
if open('README.md').read() != readme:
    changed.append('README.md')
    if not CHECK:
        open('README.md', 'w').write(readme)

left = [f for f in glob.glob('**/*.html', recursive=True)
        if 'http-equiv="refresh"' not in open(f, encoding='utf-8').read()
        and PREVIEW_TAG.search(open(f, encoding='utf-8').read())]
# every page in the sitemap must name its own production address as canonical
nocanon = []
for u in re.findall(r'<loc>https://kylehenrydental.com/([^<]*)</loc>', open('sitemap.xml').read()):
    s = open((u or '') + 'index.html', encoding='utf-8').read()
    m = re.search(r'<link rel="canonical" href="([^"]+)"', s)
    if not m or m.group(1) != 'https://kylehenrydental.com/' + u:
        nocanon.append(u or '/')
print(('Would change' if CHECK else 'Changed'), len(changed), 'files')
if nocanon:
    print('Pages missing a correct canonical tag:', len(nocanon), nocanon[:5])
for f in changed: print('  ', f)
if not CHECK:
    print('Pages still carrying the preview noindex tag:', len(left))
