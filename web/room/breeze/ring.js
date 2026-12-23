// A struck glass shell has slightly inharmonic overtones. Nothing plays
// before a gesture and each partial releases its node at the end of the decay.
let audio,last=-100;
export function ring(post=false){
 if(performance.now()-last<550||!window.AudioContext)return false;
 last=performance.now();
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const a=audio,at=a.currentTime+.024;
  const notes=post?[[.04,784],[.321,988],[.643,1175],[1.153,1568]]:[[0,1318.51],[.229,1760],[.667,1174.66],[1.368,1568],[1.554,1975.53]];
  for(const [i,[wait,n]] of notes.entries())for(const [multiple,force,duration] of [[1,.032,2.92],[2.29,.008,.952],[3.614,.005,.342],[4.27,.0021,.195]]){
    const o=a.createOscillator(),g=a.createGain(),attack=at+wait,end=attack+duration;
    o.type='sine';o.frequency.setValueAtTime(n*multiple,attack);o.frequency.exponentialRampToValueAtTime(n*multiple*.998,end);
    g.gain.setValueAtTime(0,attack);g.gain.linearRampToValueAtTime(force*(1-i*.109),attack+.005);
    g.gain.exponentialRampToValueAtTime(.000019,end);
    o.connect(g).connect(a.destination);o.onended=()=>{o.disconnect();g.disconnect()};
    o.start(attack);o.stop(end+.032);
  }
  return true;
 }catch{return false}
}
