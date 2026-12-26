'use strict';
/* Dev tool: drives the real UI and saves screenshots into docs/. Run with: npm run shots */
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const out = process.env.KODO_SHOTS ? path.resolve(process.env.KODO_SHOTS) : path.join(__dirname, '..', 'docs');
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'kodo-shots-')));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

ipcMain.handle('kodo:version', () => app.getVersion());

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: Number(process.env.KODO_W) || 1280, height: Number(process.env.KODO_H) || 860, show: false, backgroundColor: '#ffffff',
    webPreferences: { preload: path.join(__dirname, '..', 'preload.js'), contextIsolation: true, sandbox: true, offscreen: true, backgroundThrottling: false }
  });
  let problems = 0;
  win.webContents.on('console-message', (e) => {
    if (e.level === 'error') { problems++; console.log('[page error] ' + e.message + ' (' + path.basename(e.sourceId || '') + ':' + e.lineNumber + ')'); }
  });
  const js = (code) => win.webContents.executeJavaScript(code, true);
  const shot = async (name) => {
    await wait(350);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(out, name + '.png'), img.toPNG());
    console.log('saved ' + name + '.png');
    /* nothing may be wider than the window: report any box that scrolls sideways, with the element that sticks out */
    const wide = await js(`(function(){var out=[];var W=window.innerWidth;
      [document.scrollingElement,document.getElementById('app'),document.getElementById('main'),document.querySelector('.modal-card'),document.querySelector('.l-body'),document.querySelector('.lesson')].forEach(function(b){
        if(!b||b.scrollWidth<=b.clientWidth+1)return;var worst=null,wr=0;
        b.querySelectorAll('*').forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&r.right>wr&&!e.closest('pre,.code,.demo')){wr=r.right;worst=e;}});
        out.push((b.id||b.className||b.tagName)+' scrolls '+b.scrollWidth+'>'+b.clientWidth+(worst?' because of '+worst.tagName+'.'+String(worst.className).split(' ').join('.')+' right='+Math.round(wr):''));
      });
      document.querySelectorAll('.unit,.card,.modal-card').forEach(function(b){var br=b.getBoundingClientRect();b.querySelectorAll('.ctl-tag,.btn,button').forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&(r.right>Math.min(W,br.right)+1||r.left<Math.max(0,br.left)-1))out.push('clipped '+e.tagName+'.'+String(e.className).split(' ').join('.')+' in '+String(b.className).split(' ')[0]);});});
      return out;})()`);
    wide.forEach((w) => { problems++; console.log('[overflow] ' + name + ': ' + w); });
  };
  const click = (sel) => js('(function(){var e=document.querySelector(' + JSON.stringify(sel) + ');if(!e)throw new Error("no element: "+' + JSON.stringify(sel) + ');e.click();})()');
  const load = async () => { await win.loadFile(path.join(__dirname, '..', 'src', 'index.html')); await wait(400); };

  try {
    fs.mkdirSync(out, { recursive: true });
    await load();
    await js('document.documentElement.classList.add("no-motion")');
    await shot('01-welcome');
    await click('[data-act="ob-next"]');
    await js('document.getElementById("ob-name").value="Ada"');
    await click('[data-act="ob-name"]');
    await click('[data-act="ob-course"][data-id="python"]');
    await shot('02-pick-language');
    await click('[data-act="ob-next"]');
    await click('[data-act="ob-done"]');
    await shot('02b-placement');

    /* seed some believable progress */
    await js(`(function(){
      var S=K.S, t=K.today();
      S.settings.motion=false; S.settings.sound=false;
      if (${JSON.stringify(process.env.KODO_THEME || '')}) S.settings.theme=${JSON.stringify(process.env.KODO_THEME || '')};
      var st=K.cs('python'); ['0:0','0:1','0:2','0:3','0:4','1:0','1:1'].forEach(function(k){st.done[k]=1;}); st.legend['0:0']=1; st.placed=1; st.xp=240;
      K.place('javascript',1); S.courses.javascript.xp=45; K.cs('rust').done['0:0']=1; S.courses.rust.xp=30;
      S.xp=315; S.streak=6; S.best=9; S.lastDay=K.addDays(t,-1); S.gems=1240; S.hearts=4; S.heartsAt=K.now();
      for(var i=1;i<6;i++){S.dayXp[K.addDays(t,-i)]=[0,20,48,15,30,22][i];}
      S.league.xp=188; S.stats={lessons:23,perfect:9,correct:214,wrong:31,ms:5400000,bestCombo:11,legend:1,quests:7,spent:300,chests:0};
      S.outfits=['none','cap']; S.outfit='cap'; K.ensureQuests(); S.quests.list[0].p=S.quests.list[0].n; S.quests.list[1].p=S.quests.list[1].n/2;
      K.checkAch(); K.save();
    })()`);
    await load();
    await shot('03-learn');
    await click('[data-act="guide"][data-u="1"]');
    await shot('04-guidebook');
    await click('[data-act="close-modal"]');

    /* friends for the streak screen at the end of the lesson: one who has played today, one who has not, one with no streak */
    await js(`(function(){ window.__c={on:K.cloud.on,user:K.cloud.user,ref:K.cloud.refreshSocial,social:K.cloud.social}; K.cloud.on=true; K.cloud.user=function(){return {email:'ada@example.test'}}; K.cloud.refreshSocial=function(){return Promise.resolve({ok:true})};
      var f=function(n,t,d){return {name:n,handle:n.toLowerCase(),outfit:'none',today:d,together:t,togetherToday:false,streak:5}}; K.cloud.social={profile:{handle:'ada'},at:K.now(),friends:[f('Mia',12,true),f('Leo',4,false),f('Pia',0,false)],requests:[],sent:[]}; })()`);
    /* play through a real lesson, capturing each exercise type once */
    const before = await js('(function(){var p=K.position(K.S.course);return p.u+":"+p.l;})()');
    await click('.node.current');
    await click('[data-act="start"][data-mode="lesson"]');
    const seen = {}; let shots = 0;
    for (let i = 0; i < 40; i++) {
      const state = await js(`(function(){
        if(!K.inLesson()) return 'closed';
        if(document.querySelector('.fire')) return document.querySelector('.fs')?'friends':'flame';
        if(document.querySelector('[data-act="l-close"]')) return 'done';
        if(document.querySelector('.l-card.is-card')) return 'card';
        var k=document.getElementById('ex-kind'); return k?k.textContent.trim():'?';
      })()`);
      if (state === 'closed') break;
      /* your flame, then the friends' flames, then the numbers; and no way past a flame while it is being lit */
      if (state === 'flame' || state === 'friends') {
        await js(`(function(){ K.back(); K.lessonAct('l-after'); K.lessonAct('l-quit'); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); if(!document.querySelector('.fire:not(.lit)')||document.querySelector('.modal')) throw new Error('the lighting was skipped'); })()`);
        await wait(1100);
        if (state === 'flame') await js(`(function(){ if(document.querySelector('.roll .now').textContent!==String(K.S.streak)) throw new Error('the streak number is wrong'); })()`);
        else await js(`(function(){ var t=[].map.call(document.querySelectorAll('.fs li'),function(l){return l.querySelector('b').textContent+l.querySelector('strong').textContent+(l.classList.contains('lit')?' lit':'');}).join(); if(t!=='Mia13 lit,Leo4') throw new Error('friend streaks are wrong: '+t); })()`);
        if (state === 'friends' && !seen.flame) throw new Error('the friends came before the learner'); seen[state] = 1;
        /* the flame must stand in its own place, not on the words under it */
        const under = await js(`(function(){ const cv=document.querySelector('.firecv'); const o=cv.getBoundingClientRect(); const r=document.querySelector('.hearth').getBoundingClientRect(); const k=cv.width/o.width; const at=(y)=>cv.getContext('2d').getImageData(Math.round((r.left+r.width/2-o.left)*k),Math.round((y-o.top)*k),1,1).data[3]; return [at(r.bottom-r.height*0.25)>200, [4,12,24].every((d)=>at(r.bottom+d)===0)]; })()`);
        if (!under[0] || !under[1]) throw new Error('the ' + state + ' flame is drawn in the wrong place');
        await shot(state === 'flame' ? '08-streak' : '08-streak-friends'); await click('[data-act="l-after"]'); continue;
      }
      if (state === 'done') { if (!seen.friends) throw new Error('the numbers came before the flames'); seen.streak = 1; await shot('07-lesson-complete'); await click('[data-act="l-close"]'); continue; }
      if (state === 'card') { if (!seen.card) { seen.card = 1; await shot('05-card'); } await wait(320); await click('[data-act="l-next"]'); continue; }
      const kind = state;
      if (!seen[kind] && kind !== 'Tap the matching pairs') { seen[kind] = 1; shots++; await shot('05-exercise-' + shots); }
      /* answer correctly, using the same clicks a player would make */
      await js(`(function(){
        var e=K.lessonPeek(); if(!e) return;
        var q=function(s){return [].slice.call(document.querySelectorAll(s));};
        var text=function(b){var k=b.querySelector('.key'); var t=b.textContent; return k?t.slice(k.textContent.length):t;};
        if(e.type==='match'){ e.pairs.forEach(function(_,i){ document.querySelector('[data-m="L'+i+'"]').click(); document.querySelector('[data-m="R'+i+'"]').click(); }); return; }
        if(e.type==='bug'){ document.querySelector('[data-opt="'+e.answer+'"]').click(); }
        else if(e.type==='arrange'){ K.tokens(e.code).forEach(function(t){ var b=q('.l-card [data-pick]').filter(function(x){return !x.disabled && x.textContent===t;})[0]; if(!b) throw new Error('token not in bank: '+t); b.click(); }); }
        else if(e.type==='type'){ var ta=document.getElementById('type-in'); ta.value=e.code; ta.dispatchEvent(new Event('input',{bubbles:true})); }
        else { var b=q('.l-card [data-opt]').filter(function(x){return text(x)===e.answer;})[0]; if(!b) throw new Error('answer not offered: '+e.answer); b.click(); }
        document.getElementById('l-check').click();
        if(!document.querySelector('.l-foot.good')) throw new Error('correct answer was marked wrong for '+e.id);
      })()`);
      if (!seen.feedback) { seen.feedback = 1; await shot('06-feedback'); }
      await wait(320);
      await js('(function(){var n=document.querySelector(\'[data-act="l-next"]\'); if(n) n.click();})()');
      await wait(60);
    }
    if (!seen.streak) throw new Error('the streak screen did not show');
    await js('(function(){var c=window.__c;K.cloud.on=c.on;K.cloud.user=c.user;K.cloud.refreshSocial=c.ref;K.cloud.social=c.social;K.render();})()');
    /* finishing the lesson must be recorded under its own key, saved, and move the course on */
    const after = await js(`(function(){ var c=K.S.course; var saved=JSON.parse(localStorage.getItem('kodo.save.v1')).courses[c]; var p=K.position(c); var was=${JSON.stringify(before)};
      var bad=Object.keys(saved.done).concat(Object.keys(saved.part||{})).filter(function(k){return !/^\\d+:\\d+$/.test(k);});
      return { bad:bad.join(','), got:!!(saved.done[was]||(saved.part||{})[was]), moved:!!saved.done[was]&&(p.u+':'+p.l)!==was, whole:!!saved.done[was], at:p.u+':'+p.l }; })()`);
    if (after.bad) throw new Error('progress was saved under a bad key: ' + after.bad);
    if (!after.got) throw new Error('lesson ' + before + ' was not recorded');
    if (after.whole && !after.moved) throw new Error('the course did not move on from ' + before);
    console.log('lesson ' + before + ' recorded, course now at ' + after.at);
    /* the language switcher and the score page, then a change of language and back: the map must open at that language's next lesson */
    await click('.switch');
    await shot('09-languages');
    await click('[data-act="score-open"]');
    await shot('09-score');
    await click('[data-act="close-modal"]');
    for (const id of ['javascript', 'python']) {
      await click('.switch'); await click('.ltile[data-id="' + id + '"]');
      await js(`(function(){ if(K.S.course!=='${id}') throw new Error('did not switch to ${id}'); if(document.querySelector('.modal')) throw new Error('the switcher stayed open'); var n=document.querySelector('.node.current').getBoundingClientRect(); if(n.top<0||n.bottom>innerHeight) throw new Error('${id}: the next lesson is off the screen after switching'); })()`);
    }
    for (const r of ['practice', 'leagues', 'quests', 'shop', 'profile', 'settings']) {
      await js('document.querySelector(\'[data-act="go"][data-to="' + r + '"]\').click()');
      await shot('09-' + r);
    }
    await click('[data-act="theme"][data-t="dark"]');
    await click('[data-act="go"][data-to="learn"]');
    await shot('10-dark-theme');

    /* friends screens, drawn from sample data (no network is used) */
    await js(`(function(){ K.S.settings.theme=${JSON.stringify(process.env.KODO_THEME || 'light')}; K.save(); K.cloud.on = true; document.querySelector('[data-act="go"][data-to="leagues"]').click(); document.querySelector('.pages [data-to="friends"]').click(); })()`);
    await wait(300);
    await shot('13-friends-signed-out');
    await js(`(function(){ K.cloud.user = function(){ return { email: 'ada@example.test', uid: 'x' }; }; K.render(); })()`);
    await wait(300);
    await shot('13-friends-new-profile');
    await js(`(function(){
      var f = function(h, n, o, s, t, d, tt){ return { handle: h, name: n, outfit: o, xp: 900, streak: s, today: d, together: t, togetherToday: tt, badges: 14, joined: '2026-11', pins: ['first', 'python:1'], special: h === 'grace_h' ? ['tester'] : [], courses: [{ id: 'python', p: 42 }, { id: 'sql', p: 100 }] }; };
      K.cloud.social = { profile: { handle: 'ada_codes', name: 'Ada', pins: [], special: ['founder', 'setter', 'one', 'keeper', 'shipit'], public: true }, giftsLeft: 4, at: K.now(), off: false,
        friends: [f('grace_h', 'Grace', 'cap', 21, 12, true, true), f('linus', 'Linus', 'headphones', 4, 3, false, false), f('margaret', 'Margaret', 'none', 0, 0, false, false)],
        requests: [f('dennis_r', 'Dennis', 'wizard', 0, 0, false, false)], sent: [f('barbara', 'Barbara', 'none', 0, 0, false, false)] };
      K.cloud.news = [{ name: 'Grace', handle: 'grace_h', gems: 25, at: K.now() - 120000 }];
      K.render();
    })()`);
    await wait(300);
    await shot('13-friends');
    await js(`(function(){ document.querySelector('[data-act="soc-gift-open"]').click(); if(!document.querySelector('.gift-row')) throw new Error('gift dialog did not open'); })()`);
    await wait(300);
    await shot('14-gift');
    await js(`(function(){ document.querySelector('[data-act="close-modal"]').click(); document.querySelector('[data-act="soc-view"]').click(); if(!document.querySelector('.modal .pinrow')) throw new Error('friend profile did not open with badges'); })()`);
    await wait(300);
    await shot('15-friend-profile');
    await js(`(function(){ document.querySelector('[data-act="close-modal"]').click(); K.S.pins = []; ['s:founder','s:setter'].concat(Object.keys(K.S.badges).slice(0,3)).forEach(function(id){ K.togglePin(id); }); K.save(); document.querySelector('[data-act="go"][data-to="profile"]').click(); if(document.querySelectorAll('.card.pinned .btile').length < 3) throw new Error('pins not shown on the profile'); })()`);
    await wait(300);
    await shot('15-profile-pins');
    await js(`(function(){ document.querySelector('[data-act="pins-open"]').click(); var n = document.querySelectorAll('.pinpick.on').length; var off = document.querySelector('.pinpick:not(.on)'); off.click(); if(document.querySelectorAll('.pinpick.on').length !== n + 1) throw new Error('pin toggle did not work'); })()`);
    await wait(300);
    await shot('15-pin-picker');
    await js(`(function(){ document.querySelector('[data-act="pins-done"]').click(); document.querySelector('[data-act="go"][data-to="settings"]').click(); if(!document.getElementById('handle-in') || document.getElementById('handle-in').value !== 'ada_codes') throw new Error('username setting missing'); })()`);
    await wait(300);
    await shot('16-settings-username');
    await js(`(function(){ K.cloud.user = function(){ return null; }; })()`);

    /* cloud save screens, shown the way a configured build shows them (no network is used) */
    await js(`(function(){ K.S.settings.theme=${JSON.stringify(process.env.KODO_THEME || 'light')}; K.save(); K.cloud.on = true; document.querySelector('[data-act="go"][data-to="settings"]').click(); })()`);
    await wait(300);
    await shot('11-cloud-settings');
    await js(`document.querySelector('[data-act="acc-open"][data-mode="up"]').click()`);
    await wait(300);
    await shot('12-create-account');
    await js(`(function(){ if(!document.getElementById('acc-handle')) throw new Error('sign-up has no username field'); document.getElementById('acc-handle').value='ada_codes'; document.getElementById('acc-email').value='not-an-email'; document.querySelector('[data-act="acc-submit"]').click(); if(!/email/i.test(document.getElementById('acc-msg').textContent)) throw new Error('account form did not validate'); document.querySelector('[data-act="close-modal"]').click(); K.cloud.on = false; })()`);
  } catch (e) {
    problems++; console.log('[shot error] ' + (e && e.message));
  }
  console.log(problems ? 'FINISHED WITH ' + problems + ' PROBLEM(S)' : 'FINISHED CLEAN');
  app.exit(problems ? 1 : 0);
});
