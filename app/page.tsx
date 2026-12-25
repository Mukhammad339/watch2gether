'use client'
import {useEffect} from 'react'
import {Play,Plus,Users,VideoOff,MicOff,Settings,Link2,Maximize2,Volume2,Send,MessageCircle,Film,PhoneOff,MonitorPlay,FolderOpen} from 'lucide-react'
export default function Page(){
useEffect(()=>{let stop:any;let active=true;import('./room').then(m=>{if(active)stop=m.start()});return()=>{active=false;stop?.()}},[])
return <>
<header><strong><i><Play fill="currentColor"/></i>Watch<span>2</span>Gether</strong><button id="options" aria-label="Настройки"><Settings/></button></header>
<main><section><div className="row"><h1>Кинозал</h1><small id="status">Подключение…</small><button className="purple" id="invite"><Link2/>Пригласить</button></div>
<div id="screen"><video playsInline id="film"/><div id="empty"><div className="big"><Film size={34}/></div><h2>Что посмотрим?</h2><button className="purple" id="add"><Plus/>Добавить видео</button></div>
<div id="controls" hidden><input type="range" id="seek" min="0" max="1000" defaultValue="0"/><div className="row"><button id="play">▶</button><output id="time"/><Volume2/><input aria-label="Громкость" type="range" id="volume" max="1" step=".01" defaultValue="1"/><b id="res"/><button id="full"><Maximize2/></button></div></div></div>
<div className="row bottom"><MonitorPlay/><b id="title">Видео не выбрано</b><button id="change"><Plus/>Видео</button></div>
<div className="cams">{['Вы','Ожидаем гостя'].map((x,i)=><div className="cam" key={x}><VideoOff/><video autoPlay playsInline muted={!i} id={i?'other':'me'}/><label>{x}</label><em/></div>)}</div>
<div className="row tools"><button id="camera"><VideoOff/>Камера</button><button id="mic"><MicOff/>Микрофон</button><button id="exit" aria-label="Выйти"><PhoneOff/></button></div></section>
<aside><div className="row"><MessageCircle/>Чат <small><Users/><span id="count">1</span> / 2</small></div><article><div id="hint"><MessageCircle size={36}/><p>Здесь появятся сообщения</p></div></article><div id="emoji">{Array.from('❤️'.slice(0,1)+'😂🔥👏😮').map(x=><button key={x}>{x}</button>)}</div><form><input placeholder="Сообщение…" maxLength={500}/><button aria-label="Отправить"><Send/></button></form></aside></main>
<dialog id="source"><h2>Добавить видео</h2><p>Прямая HTTPS-ссылка на MP4 или WebM</p><input id="url" placeholder="https://…"/><button className="purple" id="load">Открыть</button><button id="demo">Проверить синхронизацию · 12 с</button><hr/><p>Для локального просмотра выберите один и тот же файл на обоих устройствах.</p><button id="pick"><FolderOpen/>Выбрать файл</button><input hidden type="file" accept="video/*" id="file"/><button className="close">×</button></dialog>
<dialog id="settings"><h2>Качество камеры</h2><select><option value="1080">Full HD · 1080p</option><option value="720">HD · 720p</option><option value="480">480p</option></select><p>Цель — 30 кадров/с. Разрешение зависит от устройства и скорости соединения.</p><button className="close">×</button></dialog>
<dialog id="share"><h2>Пригласить в кинозал</h2><p>Отправьте ссылку одному человеку. Ему также нужен доступ к сайту.</p><input readOnly id="address"/><button className="purple" id="copy">Скопировать ссылку</button><button className="close">×</button></dialog><div id="toast" hidden/></>}
