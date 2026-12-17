(function(){
const $=id=>document.getElementById(id);
const esc=v=>String(v??'-').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const map=L.map('map',{zoomControl:false,maxZoom:22});
const city=L.geoJSON(json_BatasKecamatan_1).getBounds();
map.fitBounds(city);
const pane=(n,z)=>{map.createPane(n).style.zIndex=z;return n};
const base=pane('base',400);
const T=(u,a)=>L.tileLayer(u,{pane:base,maxZoom:22,maxNativeZoom:19,attribution:a});
const tiles={
 esri:T('https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','Tiles &copy; Esri'),
 topo:T('https://services.arcgisonline.com/arcgis/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}','Tiles &copy; Esri'),
 osm:T('https://tile.openstreetmap.org/{z}/{x}/{y}.png','&copy; OpenStreetMap contributors')};
tiles.esri.addTo(map);

/* Layer polygon dan garis: simbologi sama dengan QGIS, ditambah highlight saat hover */
const pB=pane('batas',401),pJ=pane('jalan',402),pZ=pane('zona',403),pBuf=pane('buf',404),pC=pane('cagar',405);
const rows=r=>'<table class="pu">'+r.filter(x=>x[1]!=null).map(x=>'<tr><th>'+x[0]+'</th><td>'+esc(x[1])+'</td></tr>').join('')+'</table>';
function mk(data,style,hover,title,pp,pn){
 const g=L.geoJSON(data,{pane:pn,style,onEachFeature:(f,l)=>{
  l.bindPopup('<p class="pu-t">'+esc(title(f.properties))+'</p>'+rows(pp(f.properties)),{maxHeight:260});
  l.on('mouseover',()=>l.setStyle(hover));l.on('mouseout',()=>g.resetStyle(l))}});
 return g.addTo(map)}
const batas=mk(json_BatasKecamatan_1,{pane:pB,color:'rgba(83,102,91,0.7)',weight:2,opacity:1,fillColor:'rgba(245,245,240,0.7)',fillOpacity:1},{fillColor:'rgba(214,168,75,0.45)'},
 p=>'Kecamatan '+p.namobj.replace('Magelang ',''),p=>[['Kota',p.wadmkk],['Provinsi',p.wadmpr]],pB);
const road={'Jalan Kolektor':['rgb(169,107,60)',3],'Jalan Lokal':['rgb(119,119,119)',2],'Jalan Lain':['rgb(176,167,157)',2],'Jalan Setapak':['rgb(139,146,122)',1]};
const jalan=mk(json_JaringanJalan_2,f=>{const r=road[f.properties.remark]||['#999',1];return{pane:pJ,color:r[0],weight:r[1],opacity:1,fillOpacity:0,lineCap:'square',lineJoin:'bevel'}},{color:'#D6A84B',weight:4},
 p=>p.remark,p=>[['Tipe jalan',p['tipe jalan']]],pJ);
const zona=mk(json_ZonaCagarBudaya_3,{pane:pZ,color:'rgba(46,125,50,0.4)',weight:6,opacity:1,fillColor:'rgba(167,201,87,0.4)',fillOpacity:1},{fillColor:'rgba(214,168,75,0.7)'},
 p=>p.odcb,p=>[['Keterangan',p.keterangan]],pZ);

/* Cagar budaya */
const icon={Bangunan:'Bangunan0',Kawasan:'Kawasan1',Situs:'Situs2',Struktur:'Struktur3'};
const src=k=>'legend/CagarBudaya_4_'+icon[k]+'.png';
const fields=[['Nama Cagar Budaya','nama_cagar'],['Kategori Cagar Budaya','jenis objek'],['Kecamatan','kecamatan'],['Periode Sejarah','periode'],['Fungsi Saat Ini','fungsi sekarang'],['Akses Kunjungan','status kunjungan'],['Status Pelestarian','status pelestarian'],['Sumber Data','sumber']];
const show=p=>{$('detail').innerHTML='<h2>Informasi objek</h2><dl>'+fields.map(f=>'<dt>'+f[0]+'</dt><dd>'+esc(p[f[1]])+'</dd>').join('')+'</dl>'};
const items=[];
const plain=L.layerGroup();
const cl=L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:45,disableClusteringAtZoom:18,
 iconCreateFunction:c=>L.divIcon({html:c.getChildCount(),className:'kl',iconSize:[38,38]})});
L.geoJSON(json_CagarBudaya_4,{pointToLayer:(f,ll)=>{
 const p=f.properties,i=items.length;
 const m=L.marker(ll,{pane:pC,riseOnHover:true,icon:L.icon({iconUrl:src(p['jenis objek']),iconSize:[24,24],popupAnchor:[0,-12],tooltipAnchor:[12,0]})});
 m.bindPopup('<p class="pu-t">'+esc(p.nama_cagar)+'</p>'+rows(fields.slice(1).map(x=>[x[0],p[x[1]]])),{maxHeight:260,minWidth:240});
 m.bindTooltip(p.nama_cagar,{permanent:true,direction:'right',className:'lbl'});
 m.on('click',()=>{show(p);$('bsel').value=i});
 m.on('mouseover',()=>m._icon&&m._icon.classList.add('hv'));
 m.on('mouseout',()=>m._icon&&m._icon.classList.remove('hv'));
 items.push({p,m});return m}});

let kategori='',cagarOn=true,klaster=false;
const grp=()=>klaster?cl:plain;
function filter(){
 const q=$('cari').value.trim().toLowerCase(),k=$('kec').value,f=$('fld').value;
 const hit=items.filter(({p})=>(!kategori||p['jenis objek']===kategori)&&(!k||p.kecamatan===k)&&String(p[f]).toLowerCase().includes(q));
 plain.clearLayers();cl.clearLayers();$('daftar').innerHTML='';
 hit.forEach(({p,m})=>{grp().addLayer(m);
  const li=document.createElement('li'),b=document.createElement('button');b.textContent=p.nama_cagar;
  b.onclick=()=>{show(p);$('bsel').value=items.findIndex(x=>x.m===m);
   if(klaster)cl.zoomToShowLayer(m,()=>m.openPopup());else{map.setView(m.getLatLng(),18);m.openPopup()}};
  li.appendChild(b);$('daftar').appendChild(li)});
 map.removeLayer(klaster?plain:cl);
 cagarOn?grp().addTo(map):map.removeLayer(grp());
 $('hasil').textContent=hit.length?hit.length+' dari '+items.length+' objek ditampilkan':'Tidak ada objek yang cocok. Ubah kata kunci atau filter.';
}
Object.keys(icon).forEach(k=>{
 const b=document.createElement('button');b.setAttribute('aria-pressed','false');
 b.innerHTML='<img src="'+src(k)+'" alt="">'+k+'<b>'+items.filter(i=>i.p['jenis objek']===k).length+'</b>';
 b.onclick=()=>{kategori=kategori===k?'':k;[...$('kat').children].forEach(x=>x.setAttribute('aria-pressed',x===b&&kategori===k));filter()};
 $('kat').appendChild(b)});
const kecs=[...new Set(items.map(i=>i.p.kecamatan))].sort();
kecs.forEach(k=>$('kec').add(new Option(k,k)));
[['nama_cagar','Cari: nama'],['periode','Cari: periode'],['fungsi sekarang','Cari: fungsi'],['status kunjungan','Cari: akses']].forEach(o=>$('fld').add(new Option(o[1],o[0])));
items.forEach((x,i)=>$('bsel').add(new Option(x.p.nama_cagar,i)));
$('total').textContent=items.length;$('nkec').textContent=kecs.length;
$('nzona').textContent=json_ZonaCagarBudaya_3.features.length;
const nk=Object.keys(icon).length;
$('abstrak').textContent='WebGIS ini memetakan '+items.length+' objek cagar budaya di Kota Magelang, Jawa Tengah, yang tersebar di '+kecs.length+' kecamatan dan dibagi menjadi '+nk+' kategori: bangunan, kawasan, situs, dan struktur. Peta dilengkapi zona cagar budaya, jaringan jalan, dan batas kecamatan. Data atribut bersumber dari '+items[0].p.smber_data+' ('+items[0].p.thn_data+').';
$('cari').oninput=$('kec').onchange=$('fld').onchange=filter;
$('reset').onclick=()=>{$('cari').value='';$('kec').value='';kategori='';[...$('kat').children].forEach(x=>x.setAttribute('aria-pressed','false'));map.closePopup();map.fitBounds(city);filter()};

/* Layer dan legenda */
const line=(c,h)=>'<i style="height:'+h+'px;background:'+c+'"></i>';
const lays=[[null,'Cagar Budaya',Object.keys(icon).map(k=>'<img src="'+src(k)+'" alt="" width="18">'+k)],
 [zona,'Zona Cagar Budaya',[line('rgba(167,201,87,.6)',14)+'Zona']],
 [jalan,'Jaringan Jalan',Object.entries(road).map(([k,v])=>line(v[0],v[1])+k)],
 [batas,'Batas Kecamatan',[line('rgba(83,102,91,.7)',2)+'Batas kecamatan']]];
lays.forEach(([layer,name,leg])=>{
 const d=document.createElement('div');
 d.innerHTML='<label><input type="checkbox" checked> <b>'+name+'</b></label>'+leg.map(x=>'<div class="sub">'+x+'</div>').join('');
 d.querySelector('input').onchange=e=>{
  if(!layer){cagarOn=e.target.checked;filter()}else e.target.checked?layer.addTo(map):map.removeLayer(layer)};
 $('layers').appendChild(d)});
$('lbl').onchange=e=>$('map').classList.toggle('nolabel',!e.target.checked);
$('clu').onchange=e=>{klaster=e.target.checked;filter()};
document.querySelectorAll('[name=bm]').forEach(r=>r.onchange=()=>{Object.values(tiles).forEach(t=>map.removeLayer(t));tiles[r.value].addTo(map)});

/* Buffer dan query spasial */
let buf;
function clearBuf(){if(buf)map.removeLayer(buf);buf=null;$('bhasil').textContent='';$('blist').innerHTML=''}
$('bgo').onclick=()=>{
 clearBuf();const c=items[+$('bsel').value],r=+$('brad').value,ll=c.m.getLatLng();
 buf=L.circle(ll,{pane:pBuf,radius:r,interactive:false,color:'#D6A84B',weight:2,fillColor:'#D6A84B',fillOpacity:.15}).addTo(map);
 map.fitBounds(buf.getBounds());
 const hit=items.filter(x=>x!==c).map(x=>({x,d:map.distance(ll,x.m.getLatLng())})).filter(o=>o.d<=r).sort((a,b)=>a.d-b.d);
 $('bhasil').textContent=hit.length+' objek cagar budaya lain dalam radius '+(r>=1000?r/1000+' km':r+' m')+' dari '+c.p.nama_cagar+'.';
 hit.forEach(o=>{const li=document.createElement('li');li.innerHTML='<div><span>'+esc(o.x.p.nama_cagar)+'</span><b>'+Math.round(o.d)+' m</b></div>';$('blist').appendChild(li)})};
$('bclr').onclick=clearBuf;

/* Tab panel */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',x===b));
 document.querySelectorAll('.tab').forEach(t=>t.hidden=t.dataset.p!==b.dataset.t)});

/* Kontrol peta */
L.control.zoom({position:'topleft'}).addTo(map);
L.control.locate({locateOptions:{maxZoom:18}}).addTo(map);
new L.Control.Measure({position:'topleft',primaryLengthUnit:'meters',secondaryLengthUnit:'kilometers',primaryAreaUnit:'sqmeters',secondaryAreaUnit:'hectares'}).addTo(map);
const t=document.querySelector('.leaflet-control-measure-toggle');t.textContent='';t.classList.add('fas','fa-ruler');
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
filter();
})();
