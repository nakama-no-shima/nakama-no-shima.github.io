// 「報告が来た」の通知を受け取る係。中身は届かないので、ことばはここで決める
addEventListener('install',()=>skipWaiting());
addEventListener('push',e=>e.waitUntil(registration.showNotification('なかまの島：報告',{body:'「へん？」の報告が とどいています。押すと見られます。',tag:'houkoku',icon:'../icon-192.png'})));
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const w=l.find(w=>/\/houkoku\/(index\.html)?$/.test(new URL(w.url).pathname));if(!w)return clients.openWindow('./');try{await w.navigate(w.url)}catch{}return w.focus()}))});
