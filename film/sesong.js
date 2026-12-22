/* Hvilken filmside som gjelder en dato. Brukes av knappen i Familieteamet og av siden selv.
   Ferier: 2027–2028 etter skoleruta (uke 8, påske, uke 41). Ellers fredag og lørdag, ikke midt på sommeren. */
var FILMNAVN={jul:'Julefilmer og serier',vinter:'Filmer til vinterferien',paske:'Påskefilmer og krim',host:'Filmer til høstferien',fredag:'Fredagsserien'};
function filmSesong(d){
  var y=d.getFullYear(),m=d.getMonth()+1,s=y+'-'+('0'+m).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(m===12||(m===1&&d.getDate()<=3)) return 'jul';
  var F=[['2027-02-19','2027-02-28','vinter'],['2027-03-19','2027-03-29','paske'],['2027-10-08','2027-10-17','host'],['2028-02-18','2028-02-27','vinter'],['2028-04-07','2028-04-17','paske'],['2028-10-06','2028-10-15','host']];
  for(var i=0;i<F.length;i++) if(s>=F[i][0]&&s<=F[i][1]) return F[i][2];
  var sommer=s.slice(5)>='06-15'&&s.slice(5)<='08-15';
  return !sommer&&s>='2027-01-08'&&(d.getDay()===5||d.getDay()===6)?'fredag':null;
}
