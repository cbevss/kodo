'use strict';
/* Dev tool: measures start-up, drawing and frame rate in the real app. Run with: npx electron scripts/perf.js */
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'kodo-perf-')));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
ipcMain.handle('kodo:version', () => app.getVersion());
ipcMain.handle('kodo:update-state', () => null);

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: Number(process.env.KODO_W) || 1280, height: Number(process.env.KODO_H) || 860, show: true, backgroundColor: '#ffffff',
    webPreferences: { preload: path.join(__dirname, '..', 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  const js = (code) => win.webContents.executeJavaScript(code, true);
  const file = path.join(__dirname, '..', 'src', 'index.html');
  const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const cpu = () => app.getAppMetrics().filter((m) => m.type === 'Tab' || m.type === 'GPU').reduce((n, m) => n + m.cpu.percentCPUUsage, 0);
  /* frames over two seconds: average rate, the slowest frame, and how many took over 25 ms */
  const frames = () => js(`new Promise(function(done){var t=[],last=performance.now(),end=last+2000;
    requestAnimationFrame(function f(now){t.push(now-last);last=now;if(now<end)requestAnimationFrame(f);else{t.shift();
      done({fps:Math.round(1000*t.length/t.reduce(function(a,b){return a+b},0)),worst:Math.round(Math.max.apply(null,t)),slow:t.filter(function(x){return x>25}).length,n:t.length});}});})`);
  const scrollRun = () => js(`new Promise(function(done){var m=document.getElementById('main'),t=[],last=performance.now(),y=0,dir=1;
    requestAnimationFrame(function f(now){t.push(now-last);last=now;y+=dir*40;if(y>m.scrollHeight-m.clientHeight||y<0)dir=-dir;m.scrollTop=y;
      if(t.length<150)requestAnimationFrame(f);else{t.shift();done({fps:Math.round(1000*t.length/t.reduce(function(a,b){return a+b},0)),worst:Math.round(Math.max.apply(null,t)),slow:t.filter(function(x){return x>25}).length});}});})`);
  try {
    /* a learner part way through a course, so every screen has something on it */
    await win.loadFile(file); await wait(500);
    await js(`(function(){var S=K.S;S.onboarded=true;S.name='Ada';S.course='python';S.settings.sound=false;
      var st=K.cs('python');st.placed=1;for(var u=0;u<12;u++)for(var l=0;l<K.unitLen('python',u);l++)st.done[u+':'+l]=1;
      S.xp=900;S.streak=6;S.lastDay=K.today();K.save();})()`);

    const loads = [];
    for (let i = 0; i < 5; i++) {
      const t0 = Date.now(); await win.loadFile(file);
      const t = await js(`(function(){var n=performance.getEntriesByType('navigation')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),scripts:performance.getEntriesByType('resource').filter(function(r){return r.initiatorType==='script'}).length};})()`);
      t.wall = Date.now() - t0; loads.push(t); await wait(300);
    }
    console.log('start-up (5 runs): scripts ' + loads[0].scripts + ', page ready median ' + med(loads.map((l) => l.load)) + ' ms, slowest ' + Math.max.apply(null, loads.map((l) => l.load)) + ' ms');

    const draw = await js(`(function(){var out={};['learn','practice','leagues','quests','shop','profile','courses','settings'].forEach(function(r){
      var b=document.querySelector('[data-act="go"][data-to="'+r+'"]');if(!b)return;var t=[];b.dispatchEvent(new MouseEvent('click',{bubbles:true}));for(var i=0;i<7;i++){var a=performance.now();K.render();document.body.offsetHeight;t.push(performance.now()-a);}if(document.getElementById('app').dataset.route!==r)out[r+'!']='not shown';
      t.sort(function(x,y){return x-y});out[r]=Math.round(t[3]*10)/10;});return out;})()`);
    console.log('draw a screen, median ms: ' + JSON.stringify(draw));

    const first = await js(`(function(){var ids=Object.keys(K.courses),t=[];ids.forEach(function(id){var a=performance.now();K.unitPool(id,0);K.lessonParts(id,0,0);t.push(performance.now()-a);});return {worst:Math.round(Math.max.apply(null,t)*10)/10};})()`);
    console.log('open a unit for the first time, worst course: ' + first.worst + ' ms');

    const lesson = await js(`(function(){var a=performance.now();K.startLesson({course:'python',unit:12,lesson:0,mode:'lesson'});document.body.offsetHeight;var t=performance.now()-a;return Math.round(t*10)/10;})()`);
    console.log('start a lesson: ' + lesson + ' ms');
    await win.loadFile(file); await wait(500);

    for (const mode of [['festive, snow falling', true, true], ['festive, animations off', true, false], ['plain look', false, true]]) {
      await js(`(function(){K.S.settings.festive=${mode[1]};K.S.settings.motion=${mode[2]};K.save();K.render();document.querySelector('[data-act="go"][data-to="learn"]').click();})()`);
      await wait(800); cpu(); await wait(200);
      const idle = await frames(); const c = cpu();
      const sc = await scrollRun();
      console.log(mode[0] + ': idle ' + idle.fps + ' fps, slowest frame ' + idle.worst + ' ms, slow frames ' + idle.slow + '/' + idle.n + ', CPU ' + c.toFixed(1) + '% | scrolling ' + sc.fps + ' fps, slowest ' + sc.worst + ' ms, slow frames ' + sc.slow);
    }
    const mem = await win.webContents.executeJavaScript('performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : -1');
    const rss = app.getAppMetrics().reduce((n, m) => n + m.memory.workingSetSize, 0);
    console.log('memory: script heap ' + mem + ' MB, whole app ' + Math.round(rss / 1024) + ' MB');
    console.log('DONE');
  } catch (e) { console.log('FAILED ' + (e && e.stack || e)); }
  app.exit(0);
});
