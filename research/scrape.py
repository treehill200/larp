import sys,subprocess,concurrent.futures as cf,trafilatura,pathlib
def go(l):
    k,u=l.split(); p=pathlib.Path('raw')/k
    r=subprocess.run(['curl','-sL','--max-time','40','--retry','2','-A','Mozilla/5.0 (compatible; course-research/1.0)','-o',str(p),'-w','%{http_code} %{content_type}',u],capture_output=True,text=True)
    n=0
    if r.stdout.startswith('200') and 'pdf' not in r.stdout:
        t=trafilatura.extract(p.read_text(errors='ignore'),include_tables=True,include_comments=False) or ''
        (pathlib.Path('txt')/(k+'.txt')).write_text(t); n=len(t)
    return f'{k:14}{r.stdout[:30]:32}{n}'
for d in ('raw','txt'): pathlib.Path(d).mkdir(exist_ok=True)
with cf.ThreadPoolExecutor(5) as ex: print('\n'.join(ex.map(go,[l for l in open(sys.argv[1]).read().split('\n') if l.strip()])))
