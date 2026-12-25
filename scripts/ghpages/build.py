from pathlib import Path
p=Path('scripts/ghpages')
s=Path('app/room.ts').read_text()
s="import Peer from 'peerjs'\n"+s[:s.index('if(!/^')]+"const roomId=/^#[a-f0-9-]{36}$/.test(location.hash)?location.hash.slice(1):crypto.randomUUID()\n"+s[s.index('const key='):]
s=s.replace('key=location.hash.slice(1)','key=roomId').replace('value=location.href',"value=location.href.split('#')[0]+'#'+key").replace("location.replace(location.pathname+'#'+crypto.randomUUID());location.reload()","location.replace(location.pathname);location.reload()").replace('/test.webm','./public/test.webm')
s=s.replace('function send(m:any){if(peer)queue.push({...m,to:peer})}', 'let transmit=(m:any)=>{};function send(m:any){if(peer)transmit(m)}')
s=s[:s.index('async function poll()')]+(p/'link.txt').read_text()+s[s.index("$('me').srcObject=local"):]
(p/'generated.ts').write_text(s)
(p/'entry.tsx').write_text("import {createRoot} from 'react-dom/client'\n"+Path('app/page.tsx').read_text().replace('./room','./generated').replace('Ему также нужен доступ к сайту.','Оставьте вкладку открытой. Подключение через PeerJS Cloud.')+"\ncreateRoot(document.getElementById('root')!).render(<Page/>)")
Path('watch.css').write_text(Path('app/globals.css').read_text().replace('/sky.svg','./public/sky.svg'))
