import subprocess,time,sys,pathlib,concurrent.futures
P=pathlib.Path
dest=P('../QA')
prefix=sys.argv[1]
def check(s):
 cmd='node -r ../../events.cjs '+s if '.cjs' in s else 'node '+s
 start=time.time()
 with (dest/(prefix+s.replace(' ','-')+'.txt')).open('w') as f:
  try:code=subprocess.run(['rtk','proxy',*cmd.split()],stdout=f,stderr=subprocess.STDOUT,timeout=350).returncode
  except subprocess.TimeoutExpired:code=124
 with (dest/'tests.tsv').open('a') as f:print(prefix,s,code,round(time.time()-start,2),sep='\t',file=f)
 return code
if len(sys.argv)>2:tasks=sys.argv[2:]
else:tasks=['test.js','decision.test.js','physical.test.js','replay-model.test.js','service.test.js','v10.test.js','browser.test.cjs demo','delivery.cjs','regression.cjs verify','graphics.test.cjs settings','replay.test.cjs replay','controls10.cjs audit','graphics.test.cjs disasters','service.browser.cjs servicesBrowser','sky.test.cjs sky','v9.verify.cjs v9verify','city.test.cjs cityFinal','review.cjs','browser.test.cjs controls','browser.test.cjs incident','movie.test.cjs movie','accept.cjs','inspect.cjs inspect','measure.cjs after','verify.cjs load','verify.cjs quality','baseline.cjs original','gallery.test.cjs']
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(check,[s for s in tasks if s!='gallery.test.cjs']))
if 'gallery.test.cjs' in tasks:check('gallery.test.cjs')
