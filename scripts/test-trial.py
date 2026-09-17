"""Exercise the production reservation SQL against SQLite, without model calls."""
import sqlite3, re, uuid, tempfile, concurrent.futures
from pathlib import Path
sql=re.search(r'reserveSql\s*=\s*`(.*?)`',Path('lib/evolve/trial.ts').read_text(),re.S).group(1)
schema=Path('drizzle/0000_demonic_mentor.sql').read_text()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
 path=tmp+'/quota.db'
 db=sqlite3.connect(path); db.executescript(schema); db.close()
 def reserve(visitor,day='2026-09-17',cost=60,finish=True):
  with sqlite3.connect(path,timeout=20) as c:
   ident=str(uuid.uuid4()); now=1000000
   result=c.execute(sql,(ident,visitor,day,cost,now,28,cost,1500,day,cost,1000,visitor,day,9,visitor,now-300000)).fetchone()
   if result and finish: c.execute('UPDATE trial_calls SET finished=1 WHERE id=?',(ident,))
   return bool(result)
 with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
  assert sum(pool.map(lambda _:reserve('same-network'),range(40)))==9
 assert not reserve('same-network')
 assert reserve('other-network',finish=False)
 assert not reserve('other-network')
 with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
  list(pool.map(lambda i:reserve('visitor-'+str(i)),range(40)))
 with sqlite3.connect(path) as c:
  assert c.execute('SELECT SUM(reserved_cents) FROM trial_calls').fetchone()[0]<=1000
 assert reserve('same-network','2026-09-18')
 for i in range(50): reserve('new-'+str(i),'2026-09-18')
 with sqlite3.connect(path) as c:
  count,total=c.execute('SELECT COUNT(*),SUM(reserved_cents) FROM trial_calls').fetchone()
  assert total<=1500 and count<=28
 assert not reserve('extra','2026-09-19',1500)
 print('PASS concurrent network quota, global daily cap, lifetime cap, in-flight lock, UTC reset; no AI calls made')
