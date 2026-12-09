'use strict';
const $=id=>document.getElementById(id), view=$('view');
const N=['Dó','Ré','Mi','Fá','Sol','Lá','Si'], midi=[60,62,64,65,67,69,71], chrom=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
let data;try{data=JSON.parse(localStorage.getItem('med-v1'))}catch{};if(!Array.isArray(data)||data.length!==2)data=[{done:[],name:'Aluno 1'},{done:[],name:'Aluno 2'}];let p=0,ctx,timer=null,beat=0,volume=.7,master;
function save(){try{localStorage.setItem('med-v1',JSON.stringify(data))}catch{};update()}
function update(){ $('score').textContent=`${data[p].done.length*100} XP · ${data[p].done.length}/12 módulos`; $('progress').value=data[p].done.length;data.forEach((d,i)=>$('profile').options[i].textContent=d.name)}
function tone(n,d=.65){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume();if(!master){master=ctx.createGain();let limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=12;master.connect(limiter);limiter.connect(ctx.destination)}master.gain.value=volume;const oscillators = []; let t=ctx.currentTime;[1,2,3].forEach((h,i)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=440*2**((n-69)/12)*h;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime([.48,.14,.05][i],t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start();o.stop(t+d+.02);oscillators.push(o)});return () => oscillators.forEach(oscillator => oscillator.stop())}catch{}}
function stop(){clearInterval(timer);timer=null}function clear(){stop();if(typeof stopSong==='function')stopSong();view.replaceChildren()}
function el(tag,text,cls,parent=view){let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e}function btn(t,fn,parent=view,cls=''){let b=el('button',t,cls,parent);b.onclick=fn;return b}
function keyboard(parent,cb=()=>{},labels=true,highlight=[]){let k=el('div','','keyboard',parent);midi.forEach((n,i)=>{let b=btn(labels?N[i]:'',()=>{tone(n);cb(n)},k,'white'+(highlight.includes(n%12)?' active':''));b.setAttribute('aria-label',N[i])});[0,1,3,4,5].forEach(i=>{let n=midi[i]+1,b=btn(labels?chrom[n%12]:'',()=>{tone(n);cb(n)},k,'black'+(highlight.includes(n%12)?' active':''));b.style.left=((i+1)*100/7-4)+'%';b.setAttribute('aria-label',chrom[n%12])});return k}
const modules=[
['O universo dos sons','Altura é grave ou agudo; intensidade é forte ou fraco; duração é longo ou curto; timbre distingue fontes sonoras.','Ouça duas notas e compare.',[['Qual nota é mais aguda?', ['Primeira','Segunda'],1,[48,72]],['Qual propriedade distingue piano e violão?',['Timbre','Duração','Altura'],0],['Som longo ou curto indica…',['Intensidade','Duração'],1]]],
['Escada musical','Dó, Ré, Mi, Fá, Sol, Lá, Si; depois a sequência recomeça. Subir torna o som mais agudo.','Cante a sequência nos dois sentidos.',[['Dó, __, Mi',['Ré','Fá','Si'],0],['__, Sol, Lá',['Mi','Fá','Si'],1],['Si, Lá, __, Fá',['Sol','Ré','Dó'],0],['__, Dó, Ré (subindo)',['Si','Mi','Fá'],0]]],
['Explorando o teclado','O Dó fica à esquerda do grupo de duas teclas pretas. O Fá fica à esquerda do grupo de três.','Encontre as notas sem olhar os nomes.',[['Toque Dó',[],60],['Toque Sol',[],67],['Toque Mi',[],64],['Toque Si',[],71]]],
['Acidentes musicais','Sustenido eleva um semitom; bemol abaixa um semitom; bequadro cancela o acidente. Dó♯ e Ré♭ soam iguais no teclado temperado.','Explore as teclas vizinhas.',[['Toque Dó sustenido',[],61],['Toque Si bemol',[],70],['Qual símbolo cancela o acidente?',['♯','♭','♮'],2],['Toque Mi bemol',[],63]]],
['O código das cifras','C=Dó, D=Ré, E=Mi, F=Fá, G=Sol, A=Lá, B=Si. Sem m, a tríade básica é maior; m indica menor.','Leia C – G – Am – F em voz alta.',[['Am significa…',['Lá maior','Lá menor','Mi menor'],1],['Qual cifra é Sol maior?',['F','G','C'],1],['Bb significa…',['Si bemol maior','Si menor','Lá sustenido menor'],0]]],
['Pulso e BPM','Pulso é a batida regular. BPM significa batidas por minuto. Ritmo organiza durações e silêncios.','Use o metrônomo a 60 BPM e bata palmas.',[['60 BPM corresponde a…',['Uma batida por segundo','Duas por segundo'],0],['Qual andamento é mais rápido?',['60 BPM','120 BPM'],1],['O pulso deve ser…',['Regular','Sempre irregular'],0]]],
['Figuras musicais','Em 4/4, semibreve = 4 tempos, mínima = 2, semínima = 1, colcheia = 1/2, semicolcheia = 1/4.','Conte quatro pulsos e subdivida cada um.',[['♩ representa…',['Semínima','Mínima','Colcheia'],0],['Quantas colcheias cabem em uma semínima?',['1','2','4'],1],['Quantas semicolcheias cabem em um tempo?',['2','4','8'],1]]],
['Pausas musicais','Pausas indicam silêncio medido. Cada figura tem uma pausa de duração correspondente.','Conte 1, 2, 3, 4 e fique em silêncio no 3.',[['Uma pausa de semínima em 4/4 dura…',['1 tempo','2 tempos','4 tempos'],0],['Durante a pausa devemos…',['Parar a contagem','Continuar contando'],1],['Pausa de mínima dura…',['1','2','4'],1]]],
['Pentagrama e clave de Sol','O pentagrama tem cinco linhas e quatro espaços. Na clave de Sol, linhas: Mi Sol Si Ré Fá; espaços: Fá Lá Dó Mi, de baixo para cima.','Observe a posição da nota.',[['Qual nota aparece?',N,2,null,0],['Qual nota aparece?',N,4,null,2],['Qual nota aparece?',N,0,null,5],['Qual nota aparece?',N,6,null,4]]],
['Tons e semitons','Semitom é a distância entre teclas imediatamente vizinhas. Um tom equivale a dois semitons.','Toque Mi–Fá e Dó–Ré.',[['Mi a Fá tem…',['1 semitom','2 semitons'],0],['Dó a Ré tem…',['1 tom','1 semitom'],0],['Quantos semitons há em 2 tons?',['2','3','4'],2]]],
['Construindo acordes','Tríades têm fundamental, terça e quinta. Maior: 4 + 3 semitons; menor: 3 + 4 semitons, sucessivamente.','Experimente o laboratório de acordes.',[['C maior contém…',['Dó Mi Sol','Dó Mi♭ Sol','Dó Fá Sol'],0],['Am contém…',['Lá Dó Mi','Lá Dó♯ Mi'],0],['A terça menor fica a…',['3 semitons','4 semitons'],0]]],
['Primeiro acompanhamento','Uma sequência de acordes pode acompanhar uma melodia. Pratique C – G – Am – F, quatro pulsos por acorde.','Toque a fundamental de cada acorde com o metrônomo.',[['Primeira fundamental: C',[],60],['Segunda fundamental: G',[],67],['Terceira fundamental: Am',[],69],['Quarta fundamental: F',[],65]]]
];
function staff(parent,pos){let s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 320 110');s.setAttribute('class','staff');s.setAttribute('aria-label','Nota no pentagrama em clave de Sol');for(let i=0;i<5;i++)s.innerHTML+=`<line x1="10" x2="310" y1="${25+i*15}" y2="${25+i*15}" stroke="currentColor"/>`;s.innerHTML+='<text x="15" y="86" font-size="72" fill="currentColor">𝄞</text>';s.innerHTML+=`<ellipse cx="170" cy="${85-pos*7.5}" rx="9" ry="6" transform="rotate(-15 170 ${85-pos*7.5})" fill="#2867a4"/>`;parent.append(s)}
function metro(parent){let l=el('label','Andamento: ', '',parent),input=document.createElement('input');input.type='number';input.min=40;input.max=200;input.value=60;l.append(input);l.append(' BPM');let dots=el('div','','',parent);for(let i=0;i<4;i++)el('span','','beat',dots);btn('Iniciar',()=>{stop();beat=0;let bpm=Math.max(40,Math.min(200,Number(input.value)||60));input.value=bpm;let tick=()=>{[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===beat));tone(beat===0?88:81,.08);beat=(beat+1)%4};tick();timer=setInterval(tick,60000/bpm)},parent,'primary');btn('Parar',()=>{stop();[...dots.children].forEach(d=>d.classList.remove('on'))},parent)}
function list(){clear();el('h2','🗺️ Sua aventura musical');el('p','Escolha uma missão, pratique e conquiste estrelas!');let g=el('div','','grid');modules.forEach((m,i)=>{let b=btn('',()=>lesson(i),g,'tile');el('span',`DEGRAU ${String(i+1).padStart(2,'0')} ${data[p].done.includes(i)?'· Concluído':''}`,'tag',b);el('span',['🎧','🪜','🎹','✨','🔐','⏱️','🎵','🤫','🎼','📏','🧩','🏆'][i],'mission-icon',b);el('strong',m[0],'',b);el('span',data[p].done.includes(i)?'⭐ Jogar novamente':'Começar missão →','mission-action',b)})}
function celebrateCompletion(index, container) {
  stop();
  const completed = data[p].done;
  const firstCompletion = !completed.includes(index);
  if (firstCompletion) {
    completed.push(index);
    save();
  }

  const trailComplete = modules.every((_, moduleIndex) => completed.includes(moduleIndex));
  const justFinishedTrail = firstCompletion && trailComplete;
  const dialog = el('dialog', '', 'celebration', container);
  dialog.setAttribute('aria-labelledby', 'celebration-title');
  const panel = el('div', '', 'celebration-panel', dialog);
  const art = el('img', '', 'celebration-art', panel);
  art.src = './celebracao.gif';
  art.alt = '';
  art.width = 192;
  art.height = 120;
  const still = el('span', '⭐', 'celebration-still', panel);
  still.setAttribute('aria-hidden', 'true');

  const heading = el('h3', justFinishedTrail
    ? 'Parabéns! Você completou a trilha!'
    : 'Parabéns! Você subiu mais um degrau!', '', panel);
  heading.id = 'celebration-title';
  heading.tabIndex = -1;
  const message = justFinishedTrail
    ? 'Você passou por 12 missões e chegou aos seus primeiros acordes. Escolha uma música e experimente acompanhar com o que aprendeu!'
    : firstCompletion
      ? 'Você praticou, venceu o desafio e está um passo mais perto de tocar suas primeiras músicas!'
      : 'Cada vez que você pratica, fica mais fácil ouvir, reconhecer e tocar. Valeu por tentar de novo!';
  el('p', message, '', panel);
  if (firstCompletion) el('p', '+100 XP', 'celebration-xp', panel);

  let actionLabel = 'Ver minhas conquistas';
  let action = passport;
  if (!justFinishedTrail && index + 1 < modules.length) {
    actionLabel = 'Começar o próximo degrau →';
    action = () => lesson(index + 1);
    el('p', `Próxima missão: ${modules[index + 1][0]}`, '', panel);
  } else if (!trailComplete) {
    actionLabel = 'Voltar à trilha →';
    action = list;
    el('p', 'Ainda há missões para descobrir. Vamos continuar?', '', panel);
  }

  const actions = el('div', '', 'celebration-actions', panel);
  btn(actionLabel, () => {
    dialog.close();
    action();
  }, actions, 'primary');
  btn('Fechar celebração', () => dialog.close(), actions);
  const open = () => {
    dialog.showModal();
    heading.focus();
  };
  const replay = btn('⭐ Ver celebração', open, container);
  dialog.addEventListener('close', () => {
    if (replay.isConnected && !dialog.open) replay.focus();
  });
  open();
}
function lesson(i){clear();let m=modules[i],a=el('article','');btn('← Trilha',list,a);el('h2',m[0],'',a);el('p',m[1],'',a);el('h3','Missão prática','',a);el('p',m[2],'',a);if([5,6,7,11].includes(i))metro(a);if([2,3,9,10].includes(i))keyboard(a);let qbox=el('section','','',a),j=0;function question(){qbox.replaceChildren();if(j===m[3].length){celebrateCompletion(i,qbox);return}let q=m[3][j],solved=false;el('h3',`Desafio ${j+1}/${m[3].length}: ${q[0]}`,'',qbox);if(q[3])btn('Ouvir os dois sons',()=>{tone(q[3][0]);setTimeout(()=>tone(q[3][1]),650)},qbox);if(q[4]!=null)staff(qbox,q[4]);let opts=el('div','','options',qbox),f=el('p','','feedback',qbox),next=btn('Continuar',()=>{j++;question()},qbox,'primary');next.disabled=true;function answer(v){if(solved)return;solved=v===q[2];f.textContent=solved?'⭐ Muito bem! Você acertou!':'Tente novamente. Você consegue!';f.className='feedback '+(solved?'good':'bad');next.disabled=!solved;if(solved){f.animate([{transform:'scale(.95)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:300})}}if(q[1].length)q[1].forEach((x,k)=>btn(x,()=>answer(k),opts));else keyboard(opts,answer,false).style.width='100%'}question()}
function tools() {
  clear();
  el('h2', 'Laboratório musical');
  addMusicPractice(el('article', ''));
  const instruments = el('article', '');
  el('h3', 'Teclado livre', '', instruments);
  keyboard(instruments);
  el('h3', 'Metrônomo', '', instruments);
  metro(instruments);
}
function passport(){clear();el('h2','Passaporte musical');let a=el('article','');let l=el('label','Apelido do aluno','',a),inp=document.createElement('input');inp.value=data[p].name;inp.maxLength=30;l.append(inp);btn('Salvar apelido',()=>{data[p].name=inp.value.trim()||`Aluno ${p+1}`;save()},a);modules.forEach((m,i)=>el('p',(data[p].done.includes(i)?'✓ ':'○ ')+m[0],'',a));el('p','O progresso fica neste navegador, sem conta online.','',a)}
$('profile').onchange=()=>{p=+$('profile').value;update();list()};$('home').onclick=e=>{e.preventDefault();list()};$('lessons').onclick=list;$('tools').onclick=tools;$('passport').onclick=passport;const volumeInput=document.getElementById('volume');if(volumeInput){volumeInput.oninput=()=>{volume=Number(volumeInput.value)/100;if(master)master.gain.value=volume};document.getElementById('soundtest').onclick=()=>tone(69)}update();list();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});

function rhythmLab(){clear();el('h2','🎮 Mestre do ritmo');let a=el('article','');el('p','Siga a partitura rítmica: toque no início de cada figura e fique em silêncio nas pausas. Não importa a altura da nota.','',a);let bpm=document.createElement('input');bpm.type='number';bpm.min=40;bpm.max=140;bpm.value=60;bpm.setAttribute('aria-label','BPM');a.append(bpm);let level=document.createElement('select');['Iniciante','Explorador','Mestre'].forEach((x,i)=>level.add(new Option(x,i)));a.append(level);let patterns=[[['♩',1],['♩',1],['𝄽',1],['♩',1]],[['♪',.5],['♪',.5],['♩',1],['𝄽',1],['♩',1]],[['𝅘𝅥𝅯',.25],['𝅘𝅥𝅯',.25],['♪',.5],['𝄾',.5],['♪',.5],['𝅗𝅥',2]]];let sheet=el('div','','rhythm-sheet',a),status=el('p','Escolha a dificuldade e comece.','feedback',a),tap=btn('🥁 BATER PALMA',hit,a,'primary rhythm-tap');tap.disabled=true;let start=0,unit=1000,targets=[],used=new Set(),wrong=0,active=false,pattern=[],last=-1,prevBeat=-99;function draw(){sheet.replaceChildren();pattern=patterns[+level.value];pattern.forEach(([symbol,d])=>{let x=el('div',symbol,'rhythm-note',sheet);el('small',d+' t','',x)})}level.onchange=()=>{if(!active)draw()};draw();function hit(){if(!active)return;let now=(performance.now()-start)/unit;if(now<0)return;let best=-1,dist=Infinity;targets.forEach((t,i)=>{let delta=Math.abs(now-t);if(!used.has(i)&&delta<dist){dist=delta;best=i}});if(best>=0&&dist<=Math.min(.23,180/unit)){used.add(best);status.textContent='⭐ Acertou! '+used.size+'/'+targets.length;tone(76,.12)}else{wrong++;status.textContent='Continue seguindo a batida!'}}btn('Começar desafio',()=>{stop();draw();unit=60000/Math.max(40,Math.min(140,+bpm.value||60));targets=[];let pos=0;pattern.forEach(([symbol,d])=>{if(!['𝄽','𝄾'].includes(symbol))targets.push(pos);pos+=d});used=new Set();wrong=0;last=-1;prevBeat=-99;active=true;tap.disabled=false;start=performance.now()+4*unit;timer=setInterval(()=>{let t=(performance.now()-start)/unit,b=Math.floor(t);if(b!==prevBeat){prevBeat=b;tone(b<0?84:81,.08)}if(t<0){status.textContent='Prepare-se: '+Math.ceil(-t);return}let offset=0;let index=pattern.findIndex(([_,d])=>{offset+=d;return t<offset});if(index!==last){last=index;[...sheet.children].forEach((x,i)=>x.classList.toggle('current',i===index))}if(t>=pos+.25){stop();active=false;tap.disabled=true;let score=Math.max(0,Math.round(100*(used.size-wrong)/targets.length));status.textContent='Resultado: '+score+'% · '+used.size+' acertos de '+targets.length+' · '+wrong+' batidas extras. Tente novamente!'}},15)},a,'primary');btn('Parar',()=>{stop();active=false;tap.disabled=true;status.textContent='Desafio interrompido.'},a)}
function fractionsLab(){clear();el('h2','🍕 Matemática musical');let a=el('article','');el('p','Uma semibreve é a pizza inteira. Cada figura seguinte dura metade da anterior. As pausas têm as mesmas durações, mas representam silêncio.','',a);let mode=document.createElement('select');['Pizza','Tamanho','Dinheiro'].forEach((x,i)=>mode.add(new Option(x,i)));a.append(mode);let ref=document.createElement('select'),amount=document.createElement('input');let names=['Semibreve','Mínima','Semínima','Colcheia','Semicolcheia'],symbols=['𝅝','𝅗𝅥','♩','♪','𝅘𝅥𝅯'],rests=['𝄻','𝄼','𝄽','𝄾','𝄿'];names.forEach((x,i)=>ref.add(new Option(x,i)));ref.value=3;amount.type='number';amount.min=0;amount.step=.01;amount.value=1;let controls=el('div','','money-controls',a);el('label','Figura de referência', '',controls);controls.append(ref);el('label','Valor em reais','',controls);controls.append(amount);let output=el('div','','',a);function draw(){controls.hidden=mode.value!=='2';output.replaceChildren();names.forEach((name,i)=>{let row=el('div','','fraction-row',output),n=2**i;el('strong',symbols[i]+' / '+rests[i]+' · '+name,'',row);el('span',(4/n)+' tempos · 1/'+n,'',row);if(mode.value==='2'){el('strong',(Math.max(0,+amount.value||0)*2**(+ref.value-i)).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:4}),'',row)}else if(mode.value==='1'){let bar=el('div','','fraction-bar',row);bar.style.width=100/n+'%'}else{let pizza=el('div','','pizza',row);pizza.style.background='conic-gradient(#ffb648 0 '+360/n+'deg,#ffe9c5 '+360/n+'deg 360deg)';for(let j=0;j<n;j++){let line=el('i','','',pizza);line.style.transform='rotate('+360*j/n+'deg)'}}})}mode.onchange=ref.onchange=amount.oninput=draw;draw()}
function learnMore(){clear();el('h2','📚 Saiba mais');let a=el('article','');let topics=[['Notas musicais','Dó, Ré, Mi, Fá, Sol, Lá e Si indicam alturas. A sequência se repete em outras oitavas.'],['Figuras e pausas','Figuras indicam duração; pausas indicam silêncio. Com a semínima valendo um tempo: semibreve 4, mínima 2, semínima 1, colcheia 1/2 e semicolcheia 1/4.'],['Pulso e ritmo','O pulso é regular; o ritmo combina sons e silêncios. Em 4/4 há quatro pulsos de semínima por compasso.'],['Pentagrama','Cinco linhas e quatro espaços. Na clave de Sol, as linhas de baixo para cima são Mi, Sol, Si, Ré, Fá. Os espaços são Fá, Lá, Dó, Mi.'],['Acidentes','Sustenido sobe um semitom, bemol desce um semitom e bequadro cancela a alteração.']];topics.forEach(([title,body])=>{let d=el('details','','learn-topic',a);el('summary',title,'',d);el('p',body,'',d)});btn('Explorar figuras e pausas',fractionsLab,a,'primary');btn('Praticar ritmo',rhythmLab,a)}
function newTools(){tools();let panel=el('article','','',view);el('h2','Jogos e descobertas','',panel);btn('🎮 Mestre do ritmo',rhythmLab,panel,'primary');btn('🍕 Pizza e dinheiro',fractionsLab,panel);btn('📚 Saiba mais',learnMore,panel)}
$('tools').onclick=newTools;
let extraNav=document.querySelector('nav');btn('🎮 Ritmo',rhythmLab,extraNav);btn('🍕 Figuras',fractionsLab,extraNav);btn('📚 Saiba mais',learnMore,extraNav);
