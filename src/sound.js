const audio=(()=>{
let ac,master,wind,water,noise,enabled=true,last=-1,nextBird=3,nextDrop=0;
function volume(node,v,time=.07){if(node)node.gain.setTargetAtTime(v,ac.currentTime,time)}
function stream(f,q,type,level,duration,delay=0){
 let src=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain(),now=ac.currentTime+delay;
 src.buffer=noise;src.loop=true;flt.type=type;flt.frequency.value=f;flt.Q.value=q;
 src.connect(flt).connect(g).connect(master);
 if(duration){g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.007);g.gain.exponentialRampToValueAtTime(.0001,now+duration)}
 else g.gain.value=level;
 src.start(now,Math.random()*2);if(duration)src.stop(now+duration+.01);return g;
}
function init(){
 if(!enabled)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.66;master.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let a=noise.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 wind=stream(335,.3,'lowpass',.075);water=stream(1550,.8,'bandpass',.024)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch(e){enabled=false}
}
function tone(a,b,d,v=.08,delay=0,wave='sine'){
 if(!ac||!enabled)return;
 let osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+delay;
 osc.type=wave;osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+d);
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(v,now+Math.min(.02,d*.24));gain.gain.exponentialRampToValueAtTime(.0001,now+d);
 osc.connect(gain).connect(master);osc.start(now);osc.stop(now+d+.02)
}
function play(id){
 if(!ac||!enabled)return;
 if(id==='tick'){if(ac.currentTime-last<.042)return;last=ac.currentTime;stream(2800,1,'highpass',.11,.032);tone(1010,500,.038,.075,0,'triangle')}
 else if(id==='splash'||id==='strike'){stream(1150,.7,'bandpass',.34,.5);stream(3700,.75,'bandpass',.14,.65,.07);for(let j=0;j<6;j++)tone(270+Math.random()*530,1280,.1,.075,j*.052);if(id==='strike')tone(450,1450,.29,.15)}
 else if(id==='strain'){tone(260,415,.35,.085,0,'triangle');tone(405,570,.23,.055,.12,'triangle');stream(2350,.65,'bandpass',.06,.32)}
 else if(id==='eddy'){stream(650,.58,'bandpass',.23,.46);tone(395,168,.25,.065)}
 else if(id==='bite'){tone(1160,450,.16,.18);tone(780,1350,.21,.15,.1);stream(1100,.9,'bandpass',.19,.19)}
 else if(id==='land'){[523,659,784,1046].forEach((v,i)=>tone(v,v,.55,.11,.095*i,'triangle'))}
 else if(id==='pickup'){stream(510,.6,'bandpass',.17,.14);tone(305,210,.08,.045,0,'triangle')}
 else if(id==='dip'){stream(1200,.78,'bandpass',.095,.14);tone(340,670,.092,.062)}
 else if(id==='plop'){stream(1850,.7,'bandpass',.23,.34);tone(305,640,.115,.11);tone(470,880,.1,.045,.064)}
 else if(id==='cast'){stream(670,.5,'bandpass',.32,.5);tone(490,150,.24,.05)}
 else if(id==='snap'){tone(420,84,.33,.13,0,'triangle');stream(1800,.5,'highpass',.19,.14)}
 else tone(540,780,.095,.055)
}
function update(t,rain){
 if(!ac||!enabled||ac.state!=='running')return;
 if(t>=nextBird){nextBird=t+5+Math.random()*11;if(rain<.55){let f=1800+Math.random()*1000;for(let j=0;j<3;j++){tone(f*.89,f*1.33,.12,.029,.24*j);tone(f*1.33,f,.13,.02,.24*j+.095)}}}
 if(t>=nextDrop){nextDrop=t+.18+Math.random()*.45;volume(wind,.08+.03*Math.sin(t*.53)+rain*.07,.6);volume(water,.02+rain*.06+Math.random()*.01,.3);let hz=250+Math.random()*560;tone(hz,hz*1.5,.1,.006);stream(650+Math.random()*1300,.7,'bandpass',.02,.28)}
}
return {init,play,update,get on(){return enabled},set(on){enabled=on;if(on)init();if(master)volume(master,on?.66:0)},sleep(){if(ac)ac.suspend().catch(()=>{})}};
})();
