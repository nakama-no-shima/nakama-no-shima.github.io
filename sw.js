// お知らせを受け取る係。中身は届かないので、ことばはここで決める。ページの読みこみには関わらない
const KOTOBA=['しまの なかまが まってるよ。きょうの べんきょうを しよう！','きょうの べんきょうは これからだね。しまで まってるよ！','なかまが 木を はこびたいって！ いっしょに べんきょうしよう！'];
// 同じ住所にある体験版や、ほかのページは数えない
const shima=w=>/^\/(index\.html)?$/.test(new URL(w.url).pathname);
addEventListener('install',()=>skipWaiting());
addEventListener('push',e=>e.waitUntil(registration.showNotification('なかまの島',{body:KOTOBA[new Date().getDate()%KOTOBA.length],tag:'shima',icon:'icon-192.png'})));
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(shima);return w?w.focus():clients.openWindow('./')}))});
