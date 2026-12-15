const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp'+Math.round(n||0).toLocaleString('id-ID'),pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const T=iso(new Date()),MN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],uid=()=>Math.random().toString(36).slice(2,9);
const fd=s=>{if(!s)return'—';const[y,m,d]=s.split('-');return+d+' '+MN[m-1]+' '+y},per=p=>MN[p.slice(5)-1]+' '+p.slice(0,4);
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
const PAGES=[['dash','Dashboard'],['rooms','Data Kamar'],['tenants','Penghuni'],['bills','Tagihan'],['fin','Keuangan'],['maint','Maintenance'],['set','Pengaturan']];
const EC=['Listrik','Air','Internet','Perbaikan','Kebersihan','Pengeluaran lainnya'],IC=['Uang sewa','Biaya tambahan','Pemasukan lainnya'];
let D={cfg:{name:'',loc:'',owner:''},rooms:[],tenants:[],bills:[],tx:[],maint:[],log:[]},S={page:'dash',q:'',f:{rooms:'',tenants:'',bills:'',maint:'',from:'',to:'',cat:''}};

// ---- derived
const room=id=>D.rooms.find(r=>r.id===id),rno=id=>room(id)?.no||'—',ten=id=>D.tenants.find(t=>t.id===id);
const occ=id=>D.tenants.find(t=>t.roomId===id&&t.status==='Aktif'),isM=r=>r.manual||D.maint.some(m=>m.roomId===r.id&&m.flag&&m.status!=='Selesai');
const rst=r=>isM(r)?'Maintenance':occ(r.id)?'Terisi':'Kosong';
const paid=b=>b.pays.reduce((a,p)=>a+p.amount,0),bst=b=>{const p=paid(b);return p>=b.amount?'Lunas':b.due<T?'Terlambat':p>0?'Dibayar sebagian':'Belum dibayar'};
const sum=(ty,ym,l=D.tx)=>l.filter(t=>t.type===ty&&(!ym||t.date.startsWith(ym))).reduce((a,t)=>a+t.amount,0);
const bcls=s=>({Terisi:'ok',Lunas:'ok',Selesai:'ok',Aktif:'ok',Maintenance:'warn','Dibayar sebagian':'warn',Diproses:'warn',Terlambat:'red'}[s]||'mute'),badge=s=>`<span class="bd ${bcls(s)}">${s}</span>`;
const log=x=>{D.log.unshift({t:Date.now(),x});D.log=D.log.slice(0,30)},has=(s,q)=>s.toLowerCase().includes(q.toLowerCase());
function ago(t){const m=Math.round((Date.now()-t)/6e4);return m<1?'Baru saja':m<60?m+' menit lalu':m<1440?Math.round(m/60)+' jam lalu':Math.round(m/1440)+' hari lalu'}

// ---- ui helpers
let tt;function toast(m,err){const e=$('#toast');e.textContent=m;e.className='on'+(err?' err':'');clearTimeout(tt);tt=setTimeout(()=>e.className='',2800)}
const openM=h=>{$('#md').innerHTML=h;$('#ov').classList.add('on')},closeM=()=>$('#ov').classList.remove('on');
function field([k,l,t,o,c,opt],v){const val=v??'';let i;
 if(t==='select')i=`<select name="${k}">${(o||[]).map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}"${String(a)===String(val)?' selected':''}>${esc(b)}</option>`}).join('')}</select>`;
 else if(t==='textarea')i=`<textarea name="${k}" rows="3">${esc(val)}</textarea>`;
 else i=`<input name="${k}" type="${t}" value="${esc(val)}"${t==='number'?' min="0" step="any"':''}>`;
 return`<div class="fd ${c||''}"><label>${l}${opt?' (opsional)':''}</label>${i}</div>`}
function form(title,fields,vals,onSave,okLabel){
 openM(`<h3>${title}</h3><form novalidate><div class="fg">${fields.map(f=>field(f,vals[f[0]])).join('')}</div><div class="er" id="er"></div><div class="mf"><button type="button" class="btn" data-a="close">Batal</button><button class="btn pr">${okLabel||'Simpan'}</button></div></form>`);
 $('#md form').onsubmit=async e=>{e.preventDefault();const submit=e.submitter;submit.disabled=true;submit.textContent='Menyimpan...';const fdt=new FormData(e.target),v={};let err='';
  try{for(const[k,l,t,o,c,opt]of fields){let x=String(fdt.get(k)??'').trim();if(!x&&!opt){err=l+' wajib diisi.';break}if(t==='number'){x=x===''?0:Number(x);if(isNaN(x)||x<0){err=l+' harus berupa angka positif.';break}}v[k]=x}
   err=err||await onSave(v)||'';if(err){$('#er').textContent=err;toast(err,1);submit.disabled=false;submit.textContent=okLabel||'Simpan'}else{closeM();render()}
  }catch(error){console.error('Gagal menyimpan formulir:',error);$('#er').textContent='Terjadi kesalahan saat menyimpan ke database.';toast('Gagal menyimpan data ke database.',1);submit.disabled=false;submit.textContent=okLabel||'Simpan'}}}
function ask(msg,fn){openM(`<h3>Konfirmasi</h3><p>${msg}</p><div class="mf"><button class="btn" data-a="close">Batal</button><button class="btn pr" id="yes">Ya, lanjutkan</button></div>`);$('#yes').onclick=async()=>{const b=$('#yes');b.disabled=true;b.textContent='Memproses...';try{const result=await fn();if(result===false){b.disabled=false;b.textContent='Ya, lanjutkan';return}closeM();render()}catch(err){console.error('Operasi gagal:',err);toast('Operasi gagal. Silakan coba lagi.',1);b.disabled=false;b.textContent='Ya, lanjutkan'}}}
const head=(t,s,a)=>`<div class="hd"><div><h1>${t}</h1><p>${s}</p></div><div class="ac">${a||''}</div></div>`;
const tbl=(h,rows,em)=>rows.length?`<div class="card tw" style="padding:6px 8px"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:`<div class="card empty">${em}</div>`;
const btn=(a,id,l,c='')=>`<button class="btn sm ${c}" data-a="${a}" data-id="${id}">${l}</button>`;
const sel=(key,opts,all)=>`<select aria-label="Filter" onchange="S.f['${key}']=this.value;render()"><option value="">${all}</option>${opts.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return`<option value="${esc(a)}"${S.f[key]===a?' selected':''}>${esc(b)}</option>`}).join('')}</select>`;

// ---- charts
function months(){const a=[],n=new Date();for(let k=5;k>=0;k--){const d=new Date(n.getFullYear(),n.getMonth()-k,1);a.push(d.getFullYear()+'-'+pad(d.getMonth()+1))}return a}
function chart(){const ms=months(),I=ms.map(m=>sum('in',m)),O=ms.map(m=>sum('out',m)),mx=Math.max(1e6,...I,...O)*1.1;
 let s=`<div class="lg"><span><i style="background:#294235"></i>Pemasukan</span><span><i style="background:#C48A3C"></i>Pengeluaran</span></div><svg viewBox="0 0 600 230" width="100%" role="img" aria-label="Grafik pemasukan dan pengeluaran 6 bulan terakhir">`;
 [0,.5,1].forEach(g=>{const y=190-g*170;s+=`<line x1="44" x2="600" y1="${y}" y2="${y}" stroke="#E6EAE6"/><text x="38" y="${y+4}" text-anchor="end" font-size="10" fill="#78827B">${(mx*g/1e6).toFixed(1)} jt</text>`});
 ms.forEach((m,i)=>{const x=66+i*89,h1=I[i]/mx*170,h2=O[i]/mx*170;s+=`<rect x="${x}" y="${190-h1}" width="28" height="${h1}" rx="3" fill="#294235"><title>Pemasukan ${rp(I[i])}</title></rect><rect x="${x+32}" y="${190-h2}" width="28" height="${h2}" rx="3" fill="#C48A3C"><title>Pengeluaran ${rp(O[i])}</title></rect><text x="${x+30}" y="210" text-anchor="middle" font-size="11" fill="#78827B">${MN[m.slice(5)-1]}</text>`});
 return s+'</svg>'}
function donut(){const c={Terisi:0,Kosong:0,Maintenance:0},col={Terisi:'#294235',Kosong:'#DDE9DF',Maintenance:'#C48A3C'};D.rooms.forEach(r=>c[rst(r)]++);const n=D.rooms.length||1,C=2*Math.PI*48;let off=0,s='';
 for(const k in c){const l=c[k]/n*C;s+=`<circle r="48" cx="60" cy="60" fill="none" stroke="${col[k]}" stroke-width="16" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=l}
 return`<div class="dn-w"><svg viewBox="0 0 120 120" width="130" height="130" role="img" aria-label="Status kamar">${s}<text x="60" y="58" text-anchor="middle" font-size="20" font-weight="700" fill="#202923">${c.Terisi}/${D.rooms.length}</text><text x="60" y="73" text-anchor="middle" font-size="9" fill="#78827B">terisi</text></svg><ul>${Object.keys(c).map(k=>`<li><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${col[k]};margin-right:8px"></i>${k}</span><b>${c[k]}</b></li>`).join('')}</ul></div>`}

// ---- pages
const P={};
P.dash=()=>{const ym=T.slice(0,7),c={};D.rooms.forEach(r=>{const s=rst(r);c[s]=(c[s]||0)+1});
 const ub=D.bills.filter(b=>bst(b)!=='Lunas').sort((a,b)=>a.due.localeCompare(b.due)),st=(l,v,s)=>`<div class="card stat"><small>${l}</small><b>${v}</b><span class="sub">${s}</span></div>`;
 return head('Dashboard',esc(D.cfg.name)+' · '+esc(D.cfg.loc))+`<div class="grid g4">${st('Total kamar',D.rooms.length,D.rooms.length?'Di '+esc(D.cfg.name):'Belum ada kamar')}${st('Kamar terisi',c.Terisi||0,Math.round((c.Terisi||0)/(D.rooms.length||1)*100)+'% okupansi')}${st('Kamar kosong',c.Kosong||0,(c.Maintenance||0)+' dalam maintenance')}${st('Pemasukan bulan ini',rp(sum('in',ym)),'Pengeluaran '+rp(sum('out',ym)))}</div>
 <div class="grid g2"><div class="card"><h3>Pemasukan dan pengeluaran, 6 bulan terakhir</h3>${chart()}</div><div class="card"><h3>Status kamar</h3>${donut()}</div></div>
 <div class="grid g2"><div class="card tw"><h3>Tagihan belum lunas (${ub.length})</h3>${ub.length?`<table><tbody>${ub.slice(0,6).map(b=>`<tr><td><b>${esc(ten(b.tenantId)?.name)}</b><br><span class="sub">Kamar ${rno(ten(b.tenantId)?.roomId)} · ${per(b.period)} · jatuh tempo ${fd(b.due)}</span></td><td>${rp(b.amount-paid(b))}</td><td>${badge(bst(b))}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Semua tagihan sudah lunas.</div>'}</div>
 <div class="card"><h3>Aktivitas terbaru</h3>${D.log.slice(0,6).map(a=>`<div class="act"><i></i><div>${esc(a.x)}<br><span class="sub">${ago(a.t)}</span></div></div>`).join('')||'<div class="empty">Belum ada aktivitas.</div>'}</div></div>`};

P.rooms=()=>{const l=D.rooms.filter(r=>(!S.f.rooms||rst(r)===S.f.rooms)&&has(r.no,S.q)).sort((a,b)=>a.no.localeCompare(b.no,0,{numeric:1}));
 return head('Data Kamar',D.rooms.length+' kamar terdaftar','<button class="btn pr" data-a="addRoom">+ Tambah kamar</button>')+`<div class="bar">${sel('rooms',['Terisi','Kosong','Maintenance'],'Semua status')}</div>`+(l.length?`<div class="grid g3">${l.map(r=>{const o=occ(r.id);return`<div class="card room"><div class="rw"><b class="n">Kamar ${esc(r.no)}</b>${badge(rst(r))}</div><p>${esc(r.prop)} · Lantai ${esc(r.floor)}</p><b>${rp(r.price)}</b><span class="sub"> / bulan</span><p>${o?'Dihuni '+esc(o.name):rst(r)==='Kosong'?'Siap disewakan':'Sedang diperbaiki'}</p><div class="ac">${btn('viewRoom',r.id,'Detail')}${btn('editRoom',r.id,'Edit')}${btn('delRoom',r.id,'Hapus','dn')}</div></div>`}).join('')}</div>`:'<div class="card empty">Tidak ada kamar yang cocok dengan pencarian atau filter.</div>')};

P.tenants=()=>{const l=D.tenants.filter(t=>(!S.f.tenants||t.status===S.f.tenants)&&has(t.name+' '+rno(t.roomId)+' '+t.phone,S.q));
 return head('Penghuni',D.tenants.filter(t=>t.status==='Aktif').length+' penghuni aktif','<button class="btn pr" data-a="addTen">+ Tambah penghuni</button>')+`<div class="bar">${sel('tenants',['Aktif','Keluar'],'Semua status')}</div>`+tbl(['Nama','Kamar','Masuk','Keluar','Sewa','Status','Aksi'],l.map(t=>`<tr><td><b>${esc(t.name)}</b><br><span class="sub">${esc(t.phone)}</span></td><td>${rno(t.roomId)}</td><td>${fd(t.in)}</td><td>${fd(t.out)}</td><td>${rp(t.price)}</td><td>${badge(t.status)}</td><td><div class="ac">${btn('viewTen',t.id,'Detail')}${btn('editTen',t.id,'Edit')}${t.status==='Aktif'?btn('checkout',t.id,'Check-out'):btn('checkin',t.id,'Check-in')}${btn('delTen',t.id,'Hapus','dn')}</div></td></tr>`),'Belum ada penghuni yang cocok.')};

P.bills=()=>{const l=D.bills.filter(b=>(!S.f.bills||bst(b)===S.f.bills)&&has((ten(b.tenantId)?.name||'')+' '+rno(ten(b.tenantId)?.roomId),S.q)).sort((a,b)=>b.due.localeCompare(a.due));
 return head('Tagihan','Kelola tagihan sewa dan catat pembayaran','<button class="btn" data-a="genBills">Buat tagihan bulan ini</button><button class="btn pr" data-a="addBill">+ Tagihan baru</button>')+`<div class="bar">${sel('bills',['Belum dibayar','Dibayar sebagian','Lunas','Terlambat'],'Semua status')}</div>`+tbl(['Penghuni','Kamar','Periode','Jatuh tempo','Tagihan','Dibayar','Status','Aksi'],l.map(b=>{const t=ten(b.tenantId),s=bst(b);return`<tr><td><b>${esc(t?.name)}</b><br><span class="sub">Ditagih ${fd(b.date)}</span></td><td>${rno(t?.roomId)}</td><td>${per(b.period)}</td><td>${fd(b.due)}</td><td>${rp(b.amount)}</td><td>${rp(paid(b))}</td><td>${badge(s)}</td><td><div class="ac">${s!=='Lunas'?btn('pay',b.id,'Catat bayar','pr'):''}${btn('editBill',b.id,'Edit')}${btn('delBill',b.id,'Hapus','dn')}</div></td></tr>`}),'Belum ada tagihan. Klik “Buat tagihan bulan ini”.')};

P.fin=()=>{const f=S.f,l=D.tx.filter(t=>(!f.from||t.date>=f.from)&&(!f.to||t.date<=f.to)&&(!f.cat||t.cat===f.cat)&&has(t.desc+' '+t.cat,S.q)).sort((a,b)=>b.date.localeCompare(a.date)),i=sum('in',0,l),o=sum('out',0,l);
 const st=(a,b,c)=>`<div class="card stat"><small>${a}</small><b class="${c||''}">${b}</b></div>`;
 return head('Keuangan','Ringkasan mengikuti filter yang dipilih','<button class="btn" data-a="addOut">+ Pengeluaran</button><button class="btn pr" data-a="addIn">+ Pemasukan</button>')+`<div class="grid g4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${st('Total pemasukan',rp(i),'pos')}${st('Total pengeluaran',rp(o),'neg')}${st('Arus kas bersih',rp(i-o),i-o<0?'neg':'pos')}</div><div class="card" style="margin:14px 0"><h3>Perbandingan 6 bulan terakhir</h3>${chart()}</div>
 <div class="bar"><input type="date" value="${f.from}" aria-label="Dari tanggal" onchange="S.f.from=this.value;render()"><input type="date" value="${f.to}" aria-label="Sampai tanggal" onchange="S.f.to=this.value;render()">${sel('cat',[...IC,...EC],'Semua kategori')}<button class="btn" onclick="S.f.from=S.f.to=S.f.cat='';render()">Reset filter</button></div>`+
 tbl(['Tanggal','Kategori','Keterangan','Jumlah','Aksi'],l.map(t=>`<tr><td>${fd(t.date)}</td><td>${badge(t.cat).replace(/class="bd [a-z]+"/,'class="bd '+(t.type==='in'?'ok':'warn')+'"')}</td><td>${esc(t.desc)}</td><td class="${t.type==='in'?'pos':'neg'}"><b>${t.type==='in'?'+':'−'}${rp(t.amount)}</b></td><td>${t.pid||t.mid?'<span class="sub">Otomatis dari '+(t.pid?'tagihan':'maintenance')+'</span>':`<div class="ac">${btn('editTx',t.id,'Edit')}${btn('delTx',t.id,'Hapus','dn')}</div>`}</td></tr>`),'Tidak ada transaksi pada filter ini.')};

P.maint=()=>{const l=D.maint.filter(m=>(!S.f.maint||m.status===S.f.maint)&&has(m.title+' '+rno(m.roomId),S.q)).sort((a,b)=>b.date.localeCompare(a.date)),nx={Baru:'Proses',Diproses:'Selesaikan'};
 return head('Maintenance','Catat kerusakan dan biaya perbaikan','<button class="btn pr" data-a="addMt">+ Laporan kerusakan</button>')+`<div class="bar">${sel('maint',['Baru','Diproses','Selesai'],'Semua status')}</div>`+tbl(['Kerusakan','Kamar','Tanggal','Biaya','Status','Aksi'],l.map(m=>`<tr><td><b>${esc(m.title)}</b><br><span class="sub">${esc(m.desc)}</span></td><td>${rno(m.roomId)}</td><td>${fd(m.date)}</td><td>${m.cost?rp(m.cost):'—'}</td><td>${badge(m.status)}</td><td><div class="ac">${nx[m.status]?btn('nextMt',m.id,nx[m.status],'pr'):''}${btn('editMt',m.id,'Edit')}${btn('delMt',m.id,'Hapus','dn')}</div></td></tr>`),'Belum ada laporan kerusakan.')};

P.set=()=>head('Pengaturan','Informasi profil pemilik dan properti')+`<div class="card" style="max-width:560px"><h3>Profil kos</h3><form id="cf" class="fg" novalidate>${[['name','Nama kos','text'],['loc','Lokasi','text'],['owner','Nama pemilik','text','','full']].map(f=>field(f,D.cfg[f[0]])).join('')}<div class="mf full" style="grid-column:1/-1"><button class="btn pr">Simpan pengaturan</button></div></form></div>`;

// ---- actions
const roomOpts=(cur)=>D.rooms.filter(r=>r.id===cur||(!occ(r.id)&&!isM(r))).map(r=>[r.id,r.no+' — '+rp(r.price)]),allRooms=()=>D.rooms.map(r=>[r.id,'Kamar '+r.no]);
const A={close:closeM,
 addRoom:()=>roomForm(),editRoom:id=>roomForm(room(id)),
 viewRoom(id){const r=room(id),o=occ(id);openM(`<h3>Kamar ${esc(r.no)}</h3><dl class="dl"><dt>Properti</dt><dd>${esc(r.prop)}</dd><dt>Lantai</dt><dd>${esc(r.floor)}</dd><dt>Harga sewa</dt><dd>${rp(r.price)} / bulan</dd><dt>Fasilitas</dt><dd>${esc(r.fac)}</dd><dt>Status</dt><dd>${badge(rst(r))}</dd><dt>Penghuni</dt><dd>${o?esc(o.name)+' (sejak '+fd(o.in)+')':'—'}</dd></dl><div class="mf"><button class="btn" data-a="close">Tutup</button></div>`)},

async delRoom(id){
  const r=room(id);

  if(occ(id)){
    return toast('Kamar masih dihuni. Lakukan check-out terlebih dahulu.',1);
  }

  if(D.tenants.some(t=>t.roomId===id)||D.maint.some(m=>m.roomId===id)){
    return toast('Kamar punya riwayat penghuni atau maintenance, sehingga tidak bisa dihapus.',1);
  }

  ask(`Hapus kamar ${esc(r.no)}?`,async()=>{
    const {error}=await authClient.from('rooms').delete().eq('id',id).eq('property_id',currentPropertyId);
    if(error){console.error('Gagal menghapus kamar:',error);toast('Gagal menghapus kamar dari database.',1);return false;}
    D.rooms=D.rooms.filter(x=>x.id!==id);log('Kamar '+r.no+' dihapus');toast('Kamar dihapus');
  });
},

 addTen:()=>tenForm(),editTen:id=>tenForm(ten(id)),
 viewTen(id){const t=ten(id),bs=D.bills.filter(b=>b.tenantId===id).sort((a,b)=>b.period.localeCompare(a.period));openM(`<h3>${esc(t.name)}</h3><dl class="dl"><dt>Kamar</dt><dd>${rno(t.roomId)}</dd><dt>Telepon</dt><dd>${esc(t.phone)}</dd><dt>Email</dt><dd>${esc(t.email||'—')}</dd><dt>Masuk / keluar</dt><dd>${fd(t.in)} / ${fd(t.out)}</dd><dt>Sewa</dt><dd>${rp(t.price)}</dd><dt>Deposit</dt><dd>${rp(t.deposit)}</dd><dt>Status</dt><dd>${badge(t.status)}</dd></dl><h3 style="margin:18px 0 8px;font-size:14px">Riwayat pembayaran</h3>${bs.length?`<div class="tw"><table style="min-width:0"><tbody>${bs.map(b=>`<tr><td>${per(b.period)}</td><td>${rp(paid(b))} / ${rp(b.amount)}</td><td>${badge(bst(b))}</td></tr>${b.pays.map(p=>`<tr><td class="sub" colspan="3">↳ ${fd(p.date)} · ${rp(p.amount)} · ${esc(p.method)}</td></tr>`).join('')}`).join('')}</tbody></table></div>`:'<p class="sub">Belum ada tagihan.</p>'}<div class="mf"><button class="btn" data-a="close">Tutup</button></div>`)},
 async checkout(id){const t=ten(id);ask(`Check-out ${esc(t.name)} dari kamar ${rno(t.roomId)}? Kamar akan kembali kosong.`,async()=>{const {error}=await authClient.from('tenants').update({status:'Keluar',check_out:T}).eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);toast('Gagal menyimpan check-out.',1);return false}t.status='Keluar';t.out=T;log(t.name+' check-out dari kamar '+rno(t.roomId));toast('Check-out berhasil')})},
 async checkin(id){const t=ten(id),r=room(t.roomId);if(!r)return toast('Kamar tidak ditemukan.',1);if(occ(r.id)||isM(r))return toast('Kamar '+r.no+' sedang tidak tersedia.',1);const {error}=await authClient.from('tenants').update({status:'Aktif',check_in:T,check_out:null}).eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);return toast('Gagal menyimpan check-in.',1)}t.status='Aktif';t.out='';t.in=T;log(t.name+' check-in ke kamar '+r.no);render();toast('Check-in berhasil')},
 delTen(id){const t=ten(id);ask(`Hapus ${esc(t.name)}? Semua tagihan dan pembayarannya ikut terhapus.`,async()=>{const bs=D.bills.filter(b=>b.tenantId===id),billIds=bs.map(b=>b.id),paymentIds=bs.flatMap(b=>b.pays.map(p=>p.id));if(paymentIds.length){const {error:txe}=await authClient.from('transactions').delete().eq('property_id',currentPropertyId).in('payment_id',paymentIds);if(txe){console.error(txe);toast('Gagal menghapus transaksi pembayaran.',1);return false}const {error:pe}=await authClient.from('bill_payments').delete().in('id',paymentIds);if(pe){console.error(pe);toast('Gagal menghapus riwayat pembayaran.',1);return false}}if(billIds.length){const {error:be}=await authClient.from('bills').delete().eq('property_id',currentPropertyId).in('id',billIds);if(be){console.error(be);toast('Gagal menghapus tagihan penghuni.',1);return false}}const {error}=await authClient.from('tenants').delete().eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);toast('Gagal menghapus penghuni.',1);return false}D.tx=D.tx.filter(x=>!paymentIds.includes(x.pid));D.bills=D.bills.filter(x=>x.tenantId!==id);D.tenants=D.tenants.filter(x=>x.id!==id);log('Penghuni '+t.name+' dihapus');toast('Penghuni dihapus')})},
 addBill:()=>billForm(),editBill:id=>billForm(D.bills.find(b=>b.id===id)),
 async genBills(){if(!currentPropertyId)return toast('Simpan profil kos terlebih dahulu.',1);const p=T.slice(0,7),active=D.tenants.filter(t=>t.status==='Aktif'&&!D.bills.some(b=>b.tenantId===t.id&&b.period===p));if(!active.length)return toast('Semua penghuni aktif sudah punya tagihan bulan ini',1);const rows=active.map(t=>({property_id:currentPropertyId,tenant_id:t.id,period:p+'-01',invoice_date:T,due_date:(p+'-10'<T?addDays(T,7):p+'-10'),amount:t.price}));const {data,error}=await authClient.from('bills').insert(rows).select('id,tenant_id,period,invoice_date,due_date,amount');if(error){console.error(error);return toast('Gagal membuat tagihan di Supabase.',1)}D.bills.push(...data.map(b=>({id:b.id,tenantId:b.tenant_id,period:String(b.period).slice(0,7),date:b.invoice_date,due:b.due_date,amount:Number(b.amount),pays:[]})));log(data.length+' tagihan '+per(p)+' dibuat');render();toast(data.length+' tagihan dibuat')},
 pay(id){const b=D.bills.find(x=>x.id===id),t=ten(b.tenantId),sisa=b.amount-paid(b);form(`Catat pembayaran — ${esc(t?.name)}`,[['amount','Jumlah dibayar','number',0,'full'],['date','Tanggal','date'],['method','Metode','select',['Transfer','Tunai','QRIS']]],{amount:sisa,date:T},async v=>{if(v.amount<=0)return'Jumlah harus lebih dari 0.';if(v.amount>sisa)return'Jumlah melebihi sisa tagihan ('+rp(sisa)+').';const {data:p,error}=await authClient.from('bill_payments').insert({bill_id:b.id,amount:v.amount,method:v.method,payment_date:v.date}).select('id,bill_id,amount,method,payment_date').single();if(error){console.error(error);return'Gagal menyimpan pembayaran.'}const description='Sewa '+t?.name+' (kamar '+rno(t?.roomId)+')';const {data:tx,error:txError}=await authClient.from('transactions').insert({property_id:currentPropertyId,type:'in',category:'Uang sewa',amount:v.amount,transaction_date:v.date,description,payment_id:p.id}).select('id,type,category,amount,transaction_date,description,payment_id,maintenance_id').single();if(txError){console.error(txError);await authClient.from('bill_payments').delete().eq('id',p.id);return'Pembayaran tersimpan tetapi transaksi keuangan gagal dibuat. Silakan coba lagi.'}b.pays.push({id:p.id,date:p.payment_date,amount:Number(p.amount),method:p.method});D.tx.push({id:tx.id,type:tx.type,cat:tx.category,amount:Number(tx.amount),date:tx.transaction_date,desc:tx.description,pid:tx.payment_id||'',mid:''});log('Pembayaran '+rp(v.amount)+' diterima dari '+t?.name);toast('Pembayaran dicatat')},'Catat pembayaran')},
 delBill(id){ask('Hapus tagihan ini beserta catatan pembayarannya?',async()=>{const b=D.bills.find(x=>x.id===id),ids=b.pays.map(p=>p.id);if(ids.length){const {error:te}=await authClient.from('transactions').delete().eq('property_id',currentPropertyId).in('payment_id',ids);if(te){console.error(te);toast('Gagal menghapus transaksi pembayaran.',1);return false}const {error:pe}=await authClient.from('bill_payments').delete().in('id',ids);if(pe){console.error(pe);toast('Gagal menghapus pembayaran.',1);return false}}const {error}=await authClient.from('bills').delete().eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);toast('Gagal menghapus tagihan.',1);return false}D.tx=D.tx.filter(x=>!ids.includes(x.pid));D.bills=D.bills.filter(x=>x.id!==id);toast('Tagihan dihapus')})},
 addIn:()=>txForm('in'),addOut:()=>txForm('out'),editTx:id=>{const t=D.tx.find(x=>x.id===id);if(t?.pid||t?.mid)return toast('Transaksi otomatis dari pembayaran atau maintenance tidak dapat diedit di sini.',1);txForm(t.type,t)},
 delTx(id){ask('Hapus transaksi ini?',async()=>{const t=D.tx.find(x=>x.id===id);if(t?.pid||t?.mid){toast('Transaksi otomatis harus dikelola dari modul asalnya.',1);return false}const {error}=await authClient.from('transactions').delete().eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);toast('Gagal menghapus transaksi.',1);return false}D.tx=D.tx.filter(x=>x.id!==id);toast('Transaksi dihapus')})},
 addMt:()=>mtForm(),editMt:id=>mtForm(D.maint.find(m=>m.id===id)),
 async nextMt(id){const m=D.maint.find(x=>x.id===id),next=m.status==='Baru'?'Diproses':'Selesai',done=next==='Selesai'?T:(m.done||null);const {error}=await authClient.from('maintenance').update({status:next,completion_date:done}).eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);return toast('Gagal mengubah status maintenance.',1)}m.status=next;m.done=done||'';try{await syncExp(m)}catch(error){console.error(error);render();return toast('Status tersimpan, tetapi transaksi biaya gagal disinkronkan.',1)}log('Maintenance "'+m.title+'" → '+m.status);render();toast('Status diubah menjadi '+m.status)},
 delMt(id){ask('Hapus laporan ini?',async()=>{const m=D.maint.find(x=>x.id===id),linked=D.tx.filter(x=>x.mid===id).map(x=>x.id);if(linked.length){const {error:te}=await authClient.from('transactions').delete().eq('property_id',currentPropertyId).in('id',linked);if(te){console.error(te);toast('Gagal menghapus transaksi maintenance.',1);return false}}const {error}=await authClient.from('maintenance').delete().eq('id',id).eq('property_id',currentPropertyId);if(error){console.error(error);toast('Gagal menghapus laporan maintenance.',1);return false}D.tx=D.tx.filter(x=>x.mid!==id);D.maint=D.maint.filter(x=>x.id!==id);toast('Laporan dihapus')})},
};
async function syncExp(m){const existing=D.tx.find(x=>x.mid===m.id);if(m.status==='Selesai'&&Number(m.cost)>0){const payload={property_id:currentPropertyId,type:'out',category:'Perbaikan',amount:Number(m.cost),transaction_date:m.done||m.date,description:m.title+' (kamar '+rno(m.roomId)+')',maintenance_id:m.id};let result;if(existing){result=await authClient.from('transactions').update(payload).eq('id',existing.id).eq('property_id',currentPropertyId).select('id,type,category,amount,transaction_date,description,payment_id,maintenance_id').single()}else{result=await authClient.from('transactions').insert(payload).select('id,type,category,amount,transaction_date,description,payment_id,maintenance_id').single()}if(result.error)throw result.error;const t=result.data,o={id:t.id,type:t.type,cat:t.category,amount:Number(t.amount),date:t.transaction_date,desc:t.description,pid:'',mid:t.maintenance_id};if(existing)Object.assign(existing,o);else D.tx.push(o)}else if(existing){const {error}=await authClient.from('transactions').delete().eq('id',existing.id).eq('property_id',currentPropertyId);if(error)throw error;D.tx=D.tx.filter(x=>x.id!==existing.id)}}

async function roomForm(r){
  const e=!!r;

  if(!currentPropertyId){
    return toast('Simpan profil kos terlebih dahulu.',1);
  }

  form(
    e?'Edit kamar':'Tambah kamar',
    [
      ['no','Nomor kamar','text'],
      ['prop','Nama properti','text'],
      ['floor','Lantai','number'],
      ['price','Harga sewa / bulan','number'],
      ['fac','Fasilitas','text',0,'full'],
      ['st','Status kamar','select',
        [['auto','Otomatis (Terisi / Kosong)'],['Maintenance','Maintenance']],
        'full']
    ],
    e?{...r,st:r.manual?'Maintenance':'auto'}:
      {prop:D.cfg.name,floor:1,st:'auto'},
    async v=>{
      if(v.price<=0)return'Harga sewa harus lebih dari 0.';

      if(D.rooms.some(x=>
        x.no.toLowerCase()===v.no.toLowerCase()&&x.id!==r?.id
      )){
        return'Nomor kamar '+v.no+' sudah dipakai.';
      }

      if(v.st==='Maintenance'&&e&&occ(r.id)){
        return'Kamar masih dihuni. Lakukan check-out sebelum mengubah ke Maintenance.';
      }

      const payload={
        property_id:currentPropertyId,
        room_number:v.no.trim(),
        floor_number:Number(v.floor),
        monthly_price:Number(v.price),
        facilities:v.fac.split(',').map(x=>x.trim()).filter(Boolean),
        manual_maintenance:v.st==='Maintenance'
      };

      let result;

      if(e){
        result=await authClient
          .from('rooms')
          .update(payload)
          .eq('id',r.id)
          .eq('property_id',currentPropertyId)
          .select()
          .single();
      }else{
        result=await authClient
          .from('rooms')
          .insert(payload)
          .select()
          .single();
      }

      if(result.error){
        console.error('Gagal menyimpan kamar:',result.error);
        return'Gagal menyimpan kamar ke database. Periksa koneksi dan pengaturan Supabase.';
      }

      const d=result.data;

      const o={
        id:d.id,
        no:d.room_number,
        prop:D.cfg.name,
        floor:d.floor_number,
        price:Number(d.monthly_price),
        fac:(d.facilities||[]).join(', '),
        manual:d.manual_maintenance
      };

      if(e){
        Object.assign(r,o);
      }else{
        D.rooms.push(o);
      }

      log('Kamar '+v.no+(e?' diperbarui':' ditambahkan'));
      toast(e?'Kamar diperbarui':'Kamar ditambahkan');
    }
  );
}


function tenForm(t){
  const e=!!t;

  if(!currentPropertyId){
    return toast('Simpan profil kos terlebih dahulu.',1);
  }

  form(
    e?'Edit penghuni':'Tambah penghuni (check-in)',
    [
      ['name','Nama lengkap','text',0,'full'],
      ['phone','Nomor telepon','tel'],
      ['email','Email','email',0,0,1],
      ['roomId','Kamar','select',roomOpts(t?.roomId)],
      ['price','Harga sewa','number'],
      ['in','Tanggal masuk','date'],
      ['out','Tanggal keluar','date',0,0,1],
      ['deposit','Uang deposit','number']
    ],
    t||{in:T,out:''},
    async v=>{
      if(v.price<=0)return'Harga sewa harus lebih dari 0.';

      if(v.out&&v.out<v.in)
        return'Tanggal keluar tidak boleh sebelum tanggal masuk.';

      if(!/^[0-9+\- ]{8,16}$/.test(v.phone))
        return'Nomor telepon tidak valid.';

      if(v.email&&!/^\S+@\S+\.\S+$/.test(v.email))
        return'Format email tidak valid.';

      const active=!e||t.status==='Aktif';
      const selectedRoom=room(v.roomId);

      if(!selectedRoom)
        return'Kamar yang dipilih tidak ditemukan.';

      if(active){
        const o=occ(v.roomId);

        if(o&&o.id!==t?.id)
          return'Kamar '+selectedRoom.no+' sudah dihuni '+o.name+'.';

        if(isM(selectedRoom))
          return'Kamar '+selectedRoom.no+' sedang maintenance.';
      }

      const payload={
        property_id:currentPropertyId,
        room_id:v.roomId,
        full_name:v.name.trim(),
        phone:v.phone.trim(),
        email:v.email||null,
        check_in:v.in,
        check_out:v.out||null,
        monthly_price:Number(v.price),
        deposit:Number(v.deposit||0),
        status:e?t.status:'Aktif'
      };

      let result;

      if(e){
        result=await authClient
          .from('tenants')
          .update(payload)
          .eq('id',t.id)
          .eq('property_id',currentPropertyId)
          .select()
          .single();
      }else{
        result=await authClient
          .from('tenants')
          .insert(payload)
          .select()
          .single();
      }

      if(result.error){
        console.error('Gagal menyimpan penghuni:',result.error);
        return'Gagal menyimpan data penghuni ke database.';
      }

      const d=result.data;

      const o={
        id:d.id,
        name:d.full_name,
        phone:d.phone,
        email:d.email||'',
        roomId:d.room_id,
        price:Number(d.monthly_price),
        in:d.check_in,
        out:d.check_out||'',
        deposit:Number(d.deposit||0),
        status:d.status
      };

      if(e){
        Object.assign(t,o);
      }else{
        D.tenants.push(o);
        log(v.name+' check-in ke kamar '+selectedRoom.no);
      }

      toast(e?'Data penghuni diperbarui':'Penghuni ditambahkan');
    }
  );
}

function billForm(b){
 const e=!!b,ts=D.tenants.filter(t=>t.status==='Aktif'||t.id===b?.tenantId);
 if(!currentPropertyId)return toast('Simpan profil kos terlebih dahulu.',1);
 if(!ts.length)return toast('Belum ada penghuni aktif.',1);
 form(e?'Edit tagihan':'Tagihan baru',[
  ['tenantId','Penghuni','select',ts.map(t=>[t.id,t.name+' — kamar '+rno(t.roomId)]),'full'],
  ['period','Periode','month'],['amount','Jumlah tagihan','number'],['date','Tanggal tagihan','date'],['due','Jatuh tempo','date']
 ],b||{tenantId:ts[0].id,period:T.slice(0,7),amount:ts[0].price,date:T,due:addDays(T,7)},async v=>{
  if(v.amount<=0)return'Jumlah tagihan harus lebih dari 0.';
  if(v.due<v.date)return'Jatuh tempo tidak boleh sebelum tanggal tagihan.';
  if(D.bills.some(x=>x.tenantId===v.tenantId&&x.period===v.period&&x.id!==b?.id))return'Penghuni ini sudah punya tagihan untuk '+per(v.period)+'.';
  if(e&&v.amount<paid(b))return'Jumlah tagihan tidak boleh di bawah pembayaran yang sudah diterima ('+rp(paid(b))+').';
  const payload={property_id:currentPropertyId,tenant_id:v.tenantId,period:v.period+'-01',invoice_date:v.date,due_date:v.due,amount:Number(v.amount)};
  const result=e?await authClient.from('bills').update(payload).eq('id',b.id).eq('property_id',currentPropertyId).select('id,tenant_id,period,invoice_date,due_date,amount').single():await authClient.from('bills').insert(payload).select('id,tenant_id,period,invoice_date,due_date,amount').single();
  if(result.error){console.error(result.error);return'Gagal menyimpan tagihan ke Supabase.'}
  const d=result.data,o={id:d.id,tenantId:d.tenant_id,period:String(d.period).slice(0,7),date:d.invoice_date,due:d.due_date,amount:Number(d.amount),pays:e?b.pays:[]};
  if(e)Object.assign(b,o);else{D.bills.push(o);log('Tagihan '+per(v.period)+' dibuat untuk '+ten(v.tenantId).name)}
  toast(e?'Tagihan diperbarui':'Tagihan dibuat');
 });
}

function txForm(ty,t){
 const e=!!t;
 form((e?'Edit ':'Catat ')+(ty==='in'?'pemasukan':'pengeluaran'),[
  ['cat','Kategori','select',ty==='in'?IC:EC],['date','Tanggal','date'],['amount','Jumlah','number'],['desc','Keterangan','text',0,'full']
 ],t||{date:T},async v=>{
  if(v.amount<=0)return'Jumlah harus lebih dari 0.';
  const payload={property_id:currentPropertyId,type:ty,category:v.cat,amount:Number(v.amount),transaction_date:v.date,description:v.desc||null};
  const result=e?await authClient.from('transactions').update(payload).eq('id',t.id).eq('property_id',currentPropertyId).select('id,type,category,amount,transaction_date,description,payment_id,maintenance_id').single():await authClient.from('transactions').insert(payload).select('id,type,category,amount,transaction_date,description,payment_id,maintenance_id').single();
  if(result.error){console.error(result.error);return'Gagal menyimpan transaksi ke Supabase.'}
  const d=result.data,o={id:d.id,type:d.type,cat:d.category,date:d.transaction_date,amount:Number(d.amount),desc:d.description||'',pid:d.payment_id||'',mid:d.maintenance_id||''};
  if(e)Object.assign(t,o);else D.tx.push(o);
  log((ty==='in'?'Pemasukan ':'Pengeluaran ')+rp(v.amount)+' dicatat ('+v.cat+')');toast('Transaksi disimpan');
 });
}

function mtForm(m){
 const e=!!m;
 if(!currentPropertyId)return toast('Simpan profil kos terlebih dahulu.',1);
 form(e?'Edit laporan':'Laporan kerusakan',[
  ['title','Nama kerusakan','text',0,'full'],['roomId','Kamar','select',allRooms()],['date','Tanggal laporan','date'],
  ['desc','Deskripsi','textarea',0,'full'],['cost','Biaya perbaikan','number',0,0,1],
  ['status','Status','select',['Baru','Diproses','Selesai']],
  ['flag','Status kamar','select',[['0','Tidak diubah'],['1','Ubah ke Maintenance selama belum selesai']],'full']
 ],m?{...m,flag:m.flag?'1':'0'}:{date:T,status:'Baru',flag:'0'},async v=>{
  const fl=v.flag==='1';
  if(fl&&v.status!=='Selesai'&&occ(v.roomId))return'Kamar masih dihuni. Lakukan check-out sebelum mengubah ke Maintenance.';
  if(!room(v.roomId))return'Kamar yang dipilih tidak ditemukan.';
  const done=v.status==='Selesai'?(m?.done||T):null;
  const payload={property_id:currentPropertyId,room_id:v.roomId,title:v.title.trim(),description:v.desc||null,report_date:v.date,completion_date:done,cost:Number(v.cost||0),status:v.status,affects_room_status:fl};
  const result=e?await authClient.from('maintenance').update(payload).eq('id',m.id).eq('property_id',currentPropertyId).select('id,room_id,title,description,report_date,completion_date,cost,status,affects_room_status').single():await authClient.from('maintenance').insert(payload).select('id,room_id,title,description,report_date,completion_date,cost,status,affects_room_status').single();
  if(result.error){console.error(result.error);return'Gagal menyimpan laporan maintenance ke Supabase.'}
  const d=result.data,o={id:d.id,roomId:d.room_id,title:d.title,desc:d.description||'',date:d.report_date,done:d.completion_date||'',cost:Number(d.cost||0),status:d.status,flag:!!d.affects_room_status};
  if(e)Object.assign(m,o);else D.maint.push(o);
  try{await syncExp(o)}catch(error){console.error('Gagal menyinkronkan biaya maintenance:',error);return'Maintenance tersimpan, tetapi transaksi biayanya gagal disinkronkan. Muat ulang halaman dan periksa data keuangan.'}
  log('Laporan "'+v.title+'" '+(e?'diperbarui':'dibuat'));toast(e?'Laporan diperbarui':'Laporan ditambahkan');
 });
}

// ---- shell
function render(){const p=S.page,pn=PAGES.find(x=>x[0]===p)[1];
 $('#nav').innerHTML=PAGES.map(([k,l])=>`<button class="${k===p?'on':''}" data-a="go" data-id="${k}">${l}</button>`).join('');
 $('#pt').textContent=pn;$('#view').innerHTML=P[p]();$('#sk').textContent=D.cfg.name;$('#sl').textContent=D.cfg.loc;$('#ua').textContent=(D.cfg.owner||'U').slice(0,2).toUpperCase();document.title=pn+' — KOSPACE';
 $('#q').placeholder={rooms:'Cari nomor kamar…',tenants:'Cari nama atau kamar…',bills:'Cari penghuni…',fin:'Cari transaksi…',maint:'Cari kerusakan…'}[p]||'Cari…';$('#q').disabled=!['rooms','tenants','bills','fin','maint'].includes(p);
 const od=D.bills.filter(b=>bst(b)==='Terlambat').length,nm=D.maint.filter(m=>m.status==='Baru').length;$('#bc').textContent=od+nm;$('#bc').style.display=od+nm?'grid':'none';
 $('#np').innerHTML=`<p><b>Notifikasi</b></p><p>${od?od+' tagihan terlambat dibayar':'Tidak ada tagihan terlambat'}</p><p>${nm?nm+' laporan kerusakan baru':'Tidak ada laporan baru'}</p>`;
 
const cf = $('#cf');

if (cf) {
  cf.onsubmit = async e => {
    e.preventDefault();

    const f = new FormData(cf);
    const n = String(f.get('name')).trim();
    const l = String(f.get('loc')).trim();
    const o = String(f.get('owner')).trim();

    if (!n || !l || !o) {
      return toast('Semua kolom wajib diisi.', 1);
    }

    // Memastikan akun yang sedang login
    const { data: { user }, error: userError } =
      await authClient.auth.getUser();

    if (userError || !user) {
      console.error('Gagal memeriksa akun:', userError);
      return toast('Sesi login tidak ditemukan.', 1);
    }

    // Memperbarui nama pemilik pada profil akun.
    const { error: profileError } = await authClient
      .from('profiles').update({ full_name: o }).eq('id', user.id);
    if (profileError) {
      console.error('Gagal menyimpan profil pemilik:', profileError);
      return toast('Gagal menyimpan nama pemilik ke Supabase.', 1);
    }

    // Menyimpan properti ke Supabase
    const { data, error } = await authClient
      .from('properties')
      .upsert(
        {
          owner_id: user.id,
          name: n,
          location: l
        },
        { onConflict: 'owner_id' }
      )
      .select('id, name, location')
      .single();

    if (error) {
      console.error('Gagal menyimpan properti:', error);
      return toast('Gagal menyimpan properti ke Supabase.', 1);
    }

    currentPropertyId = data.id;

    D.cfg = {
      name: data.name,
      loc: data.location,
      owner: o
    };

    render();
    toast('Properti berhasil disimpan ke Supabase!');
  };
}
}

A.go=id=>{S.page=id;S.q='';$('#q').value='';location.hash=id;$('#sb').classList.remove('on');$('#sc').classList.remove('on');render();scrollTo(0,0)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.id);if(e.target.id==='ov')closeM();if(!e.target.closest('#np,#bell'))$('#np').classList.remove('on')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeM()});
$('#q').addEventListener('input',e=>{S.q=e.target.value;render()});
$('#bell').onclick=()=>$('#np').classList.toggle('on');
$('#mn').onclick=()=>{$('#sb').classList.add('on');$('#sc').classList.add('on')};$('#sc').onclick=()=>{$('#sb').classList.remove('on');$('#sc').classList.remove('on')};
const h=location.hash.slice(1);if(PAGES.some(x=>x[0]===h))S.page=h;
// Search re-render keeps focus: restore after render
const _r=render;render=function(){const f=document.activeElement&&document.activeElement.id==='q';_r();if(f){const q=$('#q');q.focus();q.setSelectionRange(q.value.length,q.value.length)}};

// ========================================
// KOSSPACE - SUPABASE AUTHENTICATION
// ========================================

const authClient = window.supabaseClient;
// ID properti dan status pemuatan akun aktif.
let currentPropertyId = null, loadingUserId = null, loadedUserId = null;

// Memuat seluruh data operasional milik properti aktif.
async function loadProperty(session) {
  const userName = session.user.user_metadata?.full_name || session.user.email || 'Pengguna';
  const { data, error } = await authClient
    .from('properties')
    .select('id, name, location')
    .eq('owner_id', session.user.id)
    .maybeSingle();

  if (error) {
    console.error('Gagal memuat properti:', error);
    toast('Gagal memuat data properti.', true);
    return;
  }

  currentPropertyId = data?.id || null;
  const { data: profile, error: profileError } = await authClient
    .from('profiles').select('full_name').eq('id', session.user.id).maybeSingle();
  if (profileError) console.warn('Nama profil tidak dapat dimuat:', profileError);
  D.cfg.name = data?.name || '';
  D.cfg.loc = data?.location || '';
  D.cfg.owner = profile?.full_name || userName;

  if (!currentPropertyId) {
    D.rooms = [];
    D.tenants = [];
    D.bills = [];
    D.maint = [];
    D.tx = [];
    render();
    return;
  }

  await loadRooms();
  await loadTenants();
  await loadBillsAndPayments();
  await loadMaintenance();
  await loadTransactions();
  render();
  console.log('Seluruh data properti berhasil dimuat:', data);
}

async function loadRooms() {
  if (!currentPropertyId) { D.rooms = []; return; }
  const { data, error } = await authClient
    .from('rooms')
    .select('id, room_number, floor_number, monthly_price, facilities, manual_maintenance')
    .eq('property_id', currentPropertyId);
  if (error) {
    console.error('Gagal memuat kamar:', error);
    toast('Gagal memuat data kamar.', true);
    throw error;
  }
  D.rooms = (data || []).map(r => ({
    id: r.id, no: r.room_number, prop: D.cfg.name, floor: r.floor_number,
    price: Number(r.monthly_price), fac: (r.facilities || []).join(', '),
    manual: !!r.manual_maintenance
  }));
}

async function loadTenants() {
  if (!currentPropertyId) { D.tenants = []; return; }
  const { data, error } = await authClient
    .from('tenants')
    .select('id, room_id, full_name, phone, email, check_in, check_out, monthly_price, deposit, status')
    .eq('property_id', currentPropertyId);
  if (error) {
    console.error('Gagal memuat penghuni:', error);
    toast('Gagal memuat data penghuni.', true);
    throw error;
  }
  D.tenants = (data || []).map(t => ({
    id: t.id, name: t.full_name, phone: t.phone, email: t.email || '',
    roomId: t.room_id, price: Number(t.monthly_price), in: t.check_in,
    out: t.check_out || '', deposit: Number(t.deposit || 0), status: t.status
  }));
}

async function loadBillsAndPayments() {
  if (!currentPropertyId) { D.bills = []; return; }
  const { data: bills, error: billError } = await authClient
    .from('bills')
    .select('id, tenant_id, period, invoice_date, due_date, amount')
    .eq('property_id', currentPropertyId)
    .order('period', { ascending: false });
  if (billError) {
    console.error('Gagal memuat tagihan:', billError);
    toast('Gagal memuat data tagihan.', true);
    throw billError;
  }

  const billIds = (bills || []).map(b => b.id);
  let payments = [];
  if (billIds.length) {
    const { data, error } = await authClient
      .from('bill_payments')
      .select('id, bill_id, amount, method, payment_date')
      .in('bill_id', billIds)
      .order('payment_date', { ascending: true });
    if (error) {
      console.error('Gagal memuat pembayaran:', error);
      toast('Gagal memuat riwayat pembayaran.', true);
      throw error;
    }
    payments = data || [];
  }

  const paymentsByBill = new Map();
  payments.forEach(p => {
    if (!paymentsByBill.has(p.bill_id)) paymentsByBill.set(p.bill_id, []);
    paymentsByBill.get(p.bill_id).push({
      id: p.id, date: p.payment_date, amount: Number(p.amount), method: p.method
    });
  });

  D.bills = (bills || []).map(b => ({
    id: b.id, tenantId: b.tenant_id,
    period: String(b.period).slice(0, 7),
    date: b.invoice_date, due: b.due_date,
    amount: Number(b.amount), pays: paymentsByBill.get(b.id) || []
  }));
}

async function loadMaintenance() {
  if (!currentPropertyId) { D.maint = []; return; }
  const { data, error } = await authClient
    .from('maintenance')
    .select('id, room_id, title, description, report_date, completion_date, cost, status, affects_room_status')
    .eq('property_id', currentPropertyId)
    .order('report_date', { ascending: false });
  if (error) {
    console.error('Gagal memuat maintenance:', error);
    toast('Gagal memuat data maintenance.', true);
    throw error;
  }
  D.maint = (data || []).map(m => ({
    id: m.id, roomId: m.room_id, title: m.title,
    desc: m.description || '', date: m.report_date,
    done: m.completion_date || '', cost: Number(m.cost || 0),
    status: m.status, flag: !!m.affects_room_status
  }));
}

async function loadTransactions() {
  if (!currentPropertyId) { D.tx = []; return; }
  const { data, error } = await authClient
    .from('transactions')
    .select('id, type, category, amount, transaction_date, description, payment_id, maintenance_id')
    .eq('property_id', currentPropertyId)
    .order('transaction_date', { ascending: false });
  if (error) {
    console.error('Gagal memuat transaksi:', error);
    toast('Gagal memuat data transaksi.', true);
    throw error;
  }
  D.tx = (data || []).map(t => ({
    id: t.id, type: t.type, cat: t.category, amount: Number(t.amount),
    date: t.transaction_date, desc: t.description || '',
    pid: t.payment_id || '', mid: t.maintenance_id || ''
  }));
}

// Menampilkan pesan autentikasi
function showAuthMessage(message, isError = false) {
  const el = $('#auth-message');
  el.textContent = message;
  el.style.color = isError ? '#dc2626' : '#15803d';
}

// Berpindah antara Login dan Registrasi
function switchAuthView(view) {
  $('#login-panel').hidden = view !== 'login';
  $('#signup-panel').hidden = view !== 'signup';
  $('#auth-message').textContent = '';
}

// Menampilkan halaman berdasarkan status login
function updateAuthUI(session) {
  const authenticated = !!session;

  $('#auth-screen').hidden = authenticated;

  ['#sb', '#sc', 'main', '#ov', '#toast'].forEach(selector => {
    const el = $(selector);
    if (el) {
      el.style.display = authenticated ? '' : 'none';
    }
  });

  if (authenticated) {
    const userName =
      session.user.user_metadata?.full_name ||
      session.user.email ||
      'Pengguna';

    if (!D.cfg.owner || D.cfg.owner === 'Lia') {
      D.cfg.owner = userName;
    }

    render();
    const userId = session.user.id;
    if (loadedUserId !== userId && loadingUserId !== userId) {
      loadingUserId = userId;
      loadProperty(session).then(()=>{loadedUserId=userId}).catch(error=>{console.error('Pemuatan data properti gagal:',error);toast('Sebagian data gagal dimuat. Muat ulang halaman.',1)}).finally(()=>{if(loadingUserId===userId)loadingUserId=null});
    }
  } else {
    currentPropertyId = null; loadingUserId = null; loadedUserId = null;
    D.cfg = { name: '', loc: '', owner: '' };
    D.rooms = []; D.tenants = []; D.bills = []; D.maint = []; D.tx = []; D.log = [];
    switchAuthView('login');
    document.title = 'Login — KOSSPACE';
  }
}

// Tombol berpindah halaman Login / Registrasi
document.addEventListener('click', event => {
  const button = event.target.closest('[data-auth-view]');

  if (button) {
    switchAuthView(button.dataset.authView);
  }
});

// Registrasi akun
$('#signup-form').addEventListener('submit', async event => {
  event.preventDefault();

  const name = $('#signup-name').value.trim();
  const email = $('#signup-email').value.trim();
  const password = $('#signup-password').value;
  const confirmPassword = $('#signup-confirm').value;
  const button = event.submitter;

  if (password !== confirmPassword) {
    return showAuthMessage('Konfirmasi password tidak cocok.', true);
  }

  button.disabled = true;
  button.textContent = 'Memproses...';

  try {
    const { data, error } = await authClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        },
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });

    if (error) throw error;

    if (data.session) {
      showAuthMessage('Registrasi berhasil. Selamat datang!');
      updateAuthUI(data.session);
    } else {
      showAuthMessage(
        'Registrasi berhasil! Silakan periksa email Anda untuk melakukan verifikasi sebelum login.'
      );

      $('#signup-form').reset();
    }

  } catch (error) {
    showAuthMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = 'Daftar';
  }
});

// Login akun
$('#login-form').addEventListener('submit', async event => {
  event.preventDefault();

  const email = $('#login-email').value.trim();
  const password = $('#login-password').value;
  const button = event.submitter;

  button.disabled = true;
  button.textContent = 'Memproses...';

  try {
    const { data, error } =
      await authClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    updateAuthUI(data.session);

  } catch (error) {
    showAuthMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = 'Masuk';
  }
});

// Memantau perubahan status autentikasi
authClient.auth.onAuthStateChange((event, session) => {
  updateAuthUI(session);
});
// ========================================
// LOGOUT KOSSPACE
// ========================================

$('#logout-btn').addEventListener('click', async () => {
  const button = $('#logout-btn');

  button.disabled = true;
  button.textContent = 'Keluar...';

  try {
    const { error } = await authClient.auth.signOut();

    if (error) throw error;

  } catch (error) {
    console.error('Logout gagal:', error);
    alert('Gagal keluar: ' + error.message);

  } finally {
    button.disabled = false;
    button.textContent = 'Keluar';
  }
});

// Memeriksa sesi saat aplikasi pertama kali dibuka
async function initializeAuth() {
  try {
    const { data, error } = await authClient.auth.getSession();

    if (error) throw error;

    updateAuthUI(data.session);

  } catch (error) {
    console.error('Gagal memeriksa sesi:', error);
    updateAuthUI(null);
    showAuthMessage(
      'Tidak dapat memeriksa sesi. Silakan muat ulang halaman.',
      true
    );
  }
}

// Mulai aplikasi
if (authClient) {
  initializeAuth();
} else {
  console.error('Supabase Client tidak ditemukan.');
  updateAuthUI(null);
  showAuthMessage('Koneksi Supabase tidak tersedia.', true);
}

