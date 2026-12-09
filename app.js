'use strict';
const $=id=>document.getElementById(id), view=$('view');
const N=['Dó','Ré','Mi','Fá','Sol','Lá','Si'], midi=[60,62,64,65,67,69,71], chrom=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
let data;try{data=JSON.parse(localStorage.getItem('med-v1'))}catch{};if(!Array.isArray(data)||data.length!==2)data=[{done:[],name:'Aluno 1'},{done:[],name:'Aluno 2'}];let p=0,ctx,timer=null,beat=0,volume=.7,master;
function save(){try{localStorage.setItem('med-v1',JSON.stringify(data))}catch{};update()}
function update(){ $('score').textContent=`${data[p].done.length*100} XP · ${data[p].done.length}/12 módulos`; $('progress').value=data[p].done.length;data.forEach((d,i)=>$('profile').options[i].textContent=d.name)}
function tone(n,d=.65){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume();if(!master){master=ctx.createGain();let limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=12;master.connect(limiter);limiter.connect(ctx.destination)}master.gain.value=volume;let t=ctx.currentTime;[1,2,3].forEach((h,i)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=440*2**((n-69)/12)*h;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime([.48,.14,.05][i],t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start();o.stop(t+d+.02)})}catch{}}
function stop(){clearInterval(timer);timer=null}function clear(){stop();view.replaceChildren()}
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
function tools(){clear();el('h2','Laboratório musical');let a=el('article','');el('h3','Teclado livre','',a);keyboard(a);el('h3','Metrônomo','',a);metro(a);el('h3','Laboratório de acordes','',a);let root=document.createElement('select'),kind=document.createElement('select');chrom.forEach((n,i)=>root.add(new Option(n,i)));kind.add(new Option('Maior','4'));kind.add(new Option('Menor','3'));root.setAttribute('aria-label','Fundamental');kind.setAttribute('aria-label','Tipo de acorde');a.append(root,kind);let display=el('div','','',a);function draw(){display.replaceChildren();let r=+root.value,t=+kind.value,notes=[r,r+t,r+7];el('p',`Fundamental + ${t} + ${7-t} semitons. Teclas destacadas por classe de altura.`,'',display);keyboard(display,()=>{},true,notes.map(n=>n%12));btn('Ouvir acorde',()=>notes.forEach(n=>tone(60+n,.9)),display,'primary')}root.onchange=kind.onchange=draw;draw()}
function passport(){clear();el('h2','Passaporte musical');let a=el('article','');let l=el('label','Apelido do aluno','',a),inp=document.createElement('input');inp.value=data[p].name;inp.maxLength=30;l.append(inp);btn('Salvar apelido',()=>{data[p].name=inp.value.trim()||`Aluno ${p+1}`;save()},a);modules.forEach((m,i)=>el('p',(data[p].done.includes(i)?'✓ ':'○ ')+m[0],'',a));el('p','O progresso fica neste navegador, sem conta online.','',a)}
$('profile').onchange=()=>{p=+$('profile').value;update();list()};$('home').onclick=e=>{e.preventDefault();list()};$('lessons').onclick=list;$('tools').onclick=tools;$('passport').onclick=passport;const volumeInput=document.getElementById('volume');if(volumeInput){volumeInput.oninput=()=>{volume=Number(volumeInput.value)/100;if(master)master.gain.value=volume};document.getElementById('soundtest').onclick=()=>tone(69)}update();list();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
