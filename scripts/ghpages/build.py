from pathlib import Path
p=Path('scripts/ghpages')
s=Path('app/room.ts').read_text()
s="import {parseCode} from './code'\nimport Peer from 'peerjs'\n"+s[:s.index('if(!/^')]+"const roomId=parseCode(location.hash)\n"+s[s.index('const key='):]
s=s.replace('key=location.hash.slice(1)','key=roomId').replace('value=location.href',"value=location.href.split('#')[0]+'#'+key").replace("location.replace(location.pathname+'#'+crypto.randomUUID());location.reload()","history.replaceState(null,\"\",location.pathname);location.reload()").replace('/test.webm','./public/test.webm')
s=s.replace('function send(m:any){if(peer)queue.push({...m,to:peer})}', 'let transmit=(m:any)=>{};function send(m:any){if(peer)transmit(m)}')
s=s[:s.index('async function poll()')]+(p/'link.txt').read_text().rstrip()[:-1]+(p/'direct.txt').read_text()+'}\n'+s[s.index("$('me').srcObject=local"):]
(p/'generated.ts').write_text(s)
page=Path('app/page.tsx').read_text().replace('./room','./generated')
page=page.replace('<button className="purple" id="invite">','<button id="direct">Напрямую</button><button id="retry" hidden>Повторить</button><button className="purple" id="invite" disabled>')
page=page.replace('<dialog id="share">',(p/'manual.html').read_text()+'<dialog id="share">')
page=page.replace('Ему также нужен доступ к сайту.</p>','Оставьте вкладку открытой.</p><div id="roomCode"></div>')
(p/'entry.tsx').write_text("import {createRoot} from 'react-dom/client'\nimport {parseCode} from './code'\n"+page+"\n"+(p/'lobby.txt').read_text())
Path('watch.css').write_text(Path('app/globals.css').read_text().replace('/sky.svg','./public/sky.svg')+(p/'lobby.css').read_text())
