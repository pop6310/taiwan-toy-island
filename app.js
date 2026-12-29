'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const cities=['台北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣','澎湖縣','金門縣','連江縣'];
const cats=['玩具商場／商圈','電玩遊戲','收藏玩具','玩具批發／量販','角色周邊','綜合玩具','模型／鋼彈','動漫公仔','潮玩／盲盒','扭蛋','積木','兒童／益智','卡牌／桌遊','二手／寄賣','藝術／設計師','遙控／車模'];
const countries=['台灣','日本','中國','美國','丹麥','英國','法國','香港','多國品牌','未確認'];
const icons={'玩具商場／商圈':'▦','電玩遊戲':'🎮','收藏玩具':'🏆','玩具批發／量販':'📦','角色周邊':'✿','綜合玩具':'🧸','模型／鋼彈':'🤖','動漫公仔':'♟','潮玩／盲盒':'🎁','扭蛋':'◉','積木':'▧','兒童／益智':'★','卡牌／桌遊':'🎲','二手／寄賣':'↺','藝術／設計師':'✦','遙控／車模':'🏎'};
const colorMap=['#d8eee9','#e2e8ff','#f8e7cf','#e0eee2','#f9e1ed','#e2f2ec','#eee8fb','#ffebe6','#ffeedb','#deeff5','#e1edfa','#fff3db','#e5f1df','#e8eeee','#f6e6ed','#e8efdd'];
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{toast('此瀏覽器無法儲存變更');return false}};
let localStores=read('toy-island-stores-v1',[]);if(!Array.isArray(localStores))localStores=[];
let favorites=new Set(read('toy-island-favorites-v1',[]));let visited=new Set(read('toy-island-visited-v1',[]));
let stores=[...window.TOY_STORES,...localStores];let currentView='explore',savedMode='favorite',visibleLimit=16,zoom=1,dx=0,dy=0,selectedId=null,toastTimer;
let shown=[],kindMode='all',photoOnly=false,videoOnly=false,priceOnly=false;
let personal=read('toy-island-review-v1',{});if(!personal||typeof personal!=='object'||Array.isArray(personal))personal={};
const videoData=window.TOY_STORE_VIDEOS||{},priceData=window.TOY_PRICE_BY_ID||{},pricePrefixes=window.TOY_PRICE_BY_PREFIX||[];
const videoList=s=>videoData[s.id]||[];
const priceList=s=>[...(priceData[s.id]||[]),...pricePrefixes.filter(([prefix])=>s.name.includes(prefix)).flatMap(([,rows])=>rows)];
const myReview=s=>personal[s.id]||{};
const isScored=s=>!!(myReview(s).value||myReview(s).quality);
const score=(s,field)=>{const r=myReview(s);return field==='overall'?(r.value&&r.quality?(r.value+r.quality)/2:-1):(r[field]||-1)};
const savedSet=()=>savedMode==='favorite'?favorites:savedMode==='visited'?visited:new Set(stores.filter(s=>isScored(s)||myReview(s).item||myReview(s).note||myReview(s).paid!==undefined&&myReview(s).paid!=='').map(s=>s.id));
const ytSearch=s=>'https://www.youtube.com/results?search_query='+encodeURIComponent(s.name+' '+s.city+' '+s.address+' 探店 介紹');
const watch=id=>'https://www.youtube.com/watch?v='+encodeURIComponent(id);
function videoSection(s){
 const videos=videoList(s);
 return '<section id="storeVideoSection" class="video-section"><div class="media-heading"><h3><span class="youtube-mark">▶</span> YouTube 探店影片</h3><span>'+(videos.length?videos.length+' 部已整理':'尚未收錄專屬影片')+'</span></div>'+
 (videos.length?'<div class="video-grid">'+videos.map(v=>'<article class="video-card"><div class="video-player" id="player-'+esc(v.id)+'"><button type="button" class="video-play" data-video="'+esc(v.id)+'" aria-label="站內播放 '+esc(v.title)+'">'+art(s.cat[0])+'<span class="play-button">▶</span><span class="play-caption">點擊播放</span></button></div><div class="video-body"><span class="video-scope">'+esc(v.scope)+'</span><h4>'+esc(v.title)+'</h4><p>'+esc(v.channel)+' ・ '+esc(v.date)+'</p><a class="text-link" target="_blank" rel="noopener noreferrer" href="'+esc(watch(v.id))+'">在 YouTube 觀看 ↗</a></div></article>').join('')+'</div>':'<div class="photo-pending"><span class="youtube-mark">▶</span><div><strong>尚未收錄可核對的該店專屬影片</strong><p>以店名、縣市和地址搜尋 YouTube，請自行確認影片內容與門市。</p></div></div>')+
 '<a class="outline youtube-search" target="_blank" rel="noopener noreferrer" href="'+esc(ytSearch(s))+'">▶ 搜尋這間店的 YouTube 影片 ↗</a><p class="photo-note">影片封面為類型插畫示意，非影片截圖。影片內容及價格可能已變更；若站內播放器無法播放，請開啟 YouTube 原始影片。</p></section>';
}
function scoreOptions(value,labels){return '<option value="">尚未評比</option>'+labels.map((label,i)=>'<option value="'+(i+1)+'" '+(value===i+1?'selected':'')+'>'+(i+1)+'／5 · '+label+'</option>').join('')}
function reviewSection(s){
 const r=myReview(s),prices=priceList(s),overall=score(s,'overall');
 const publicRating=s.rating?'★ '+s.rating.toFixed(1)+'／5（'+s.reviews+' 則評論）':'未收錄公開綜合評分';
 return '<section id="storeReviewSection" class="review-section"><div class="media-heading"><h3>價格 &amp; 商品品質評比</h3><span>我的實際體驗</span></div><div class="rating-panels"><div><small>價格合理度</small><strong>'+(r.value?r.value+'／5':'未評')+'</strong><span>同款、同版本比較</span></div><div><small>貨品品質</small><strong>'+(r.quality?r.quality+'／5':'未評')+'</strong><span>完整度、保存狀況</span></div><div><small>我的綜合評比</small><strong>'+(overall>0?overall.toFixed(1)+'／5':'未評')+'</strong><span>兩項等權平均</span></div></div><div class="public-rating"><strong>公開店家綜合評分：</strong>'+esc(publicRating)+'<p>整理時的公開星等，並非商品品質或價格合理度的專項分數。</p></div><div class="price-reference"><h4>公開商品價格參考</h4>'+(prices.length?prices.map(p=>'<div class="price-example"><strong>'+esc(p.text)+'</strong><small>'+esc(p.scope)+'・'+esc(p.date)+'</small><a class="text-link" href="'+esc(safeUrl(p.url))+'" target="_blank" rel="noopener noreferrer">查看價格來源 ↗</a></div>').join(''):'<p>尚未取得可核對的公開商品價格，請向店家查詢，或記下你的實際報價。</p>')+'</div>'+
 '<form id="reviewForm" class="review-form"><h4>記錄我的消費評比</h4><div class="review-fields"><label>價格合理度<select name="value">'+scoreOptions(r.value,['很不划算','偏貴','合理','划算','非常划算'])+'</select></label><label>貨品品質<select name="quality">'+scoreOptions(r.quality,['很不滿意','不滿意','一般','良好','非常滿意'])+'</select></label><label>比較商品／版本<input name="item" maxlength="120" value="'+esc(r.item||'')+'" placeholder="例：同款模型／版本"></label><label>實際價格（NT$）<input name="paid" type="number" min="0" max="99999999" step="1" value="'+esc(r.paid??'')+'" placeholder="例：850"></label></div><label>評比筆記<textarea name="note" rows="3" maxlength="500" placeholder="正版資訊、外盒、缺件、售後服務等">'+esc(r.note||'')+'</textarea></label><div class="review-buttons"><button type="submit" class="primary">儲存我的評比</button><button type="button" class="outline" data-reviewclear>清除評比</button></div><p class="photo-note">評比為個人主觀記錄，非平台品質認證；未體驗可不評分。資料僅存目前瀏覽器，可在收藏／評比頁匯出。</p></form></section>';
}
const kindOf=s=>s.kind||(s.cat.includes('玩具商場／商圈')?'商場／商圈':'店家');
const breakdown=records=>{const venues=records.filter(s=>kindOf(s)==='商場／商圈').length;return {venues,shops:records.length-venues}};
const describe=records=>{let {shops,venues}=breakdown(records);return shops+' 門市 · '+venues+' 商場'};
const scopeRecords=()=>stores.filter(s=>kindMode==='all'||kindOf(s)===kindMode);
function setScope(k){kindMode=k;const cat=$('categoryFilter');if(k==='店家'&&cat.value==='玩具商場／商圈'||k==='商場／商圈'&&cat.value&&cat.value!=='玩具商場／商圈')cat.value='';filterChanged()}
function setCategory(c){$('categoryFilter').value=c;if(c==='玩具商場／商圈'&&kindMode==='店家')kindMode='商場／商圈';else if(c&&c!=='玩具商場／商圈'&&kindMode==='商場／商圈')kindMode='店家';filterChanged()}

function options(select,list,all){select.innerHTML=(all?'<option value="">'+esc(all)+'</option>':'')+list.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')}
options($('cityFilter'),cities,'全台縣市');options($('categoryFilter'),cats,'所有類型');options($('countryFilter'),countries,'所有來源');options($('addCity'),cities);options($('addCat'),cats);options($('addCountry'),countries);
$('addCountry').value='未確認';$('addCat').value='綜合玩具';
function nCount(records,field,val){return records.filter(s=>Array.isArray(s[field])?s[field].includes(val):s[field]===val).length}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function getStore(id){return stores.find(x=>x.id===id)}
function locationLink(s){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.name+' '+s.city+s.address)+(s.place?'&query_place_id='+encodeURIComponent(s.place):'')}
function dirLink(s){return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(s.name+' '+s.city+s.address)+(s.place?'&destination_place_id='+encodeURIComponent(s.place):'')}
const featureData=window.TOY_STORE_FEATURES||{},categoryGuide=window.TOY_CATEGORY_GUIDE||{},photoData=window.TOY_STORE_PHOTOS||{};
const photoList=s=>Array.isArray(photoData[s.id])?photoData[s.id]:[];
const guide=s=>categoryGuide[s.cat[0]]||categoryGuide['綜合玩具'];
function summary(s,compact=false){
 const g=guide(s);
 if(featureData[s.id])return featureData[s.id];
 const extra=s.cat.slice(1,3).map(x=>x.replace('／','、'));
 let base=g.short+(extra.length?'；另收錄'+extra.join('、')+'類型':'')+'。';
 if(compact)return base;
 let brand=(s.brands||'').trim();
 if(brand&&!/請確認|資料|不同|預約/.test(brand))base+='公開資料列有：'+brand+'。';
 return base;
}
function artStyle(cat){const i=Math.max(0,cats.indexOf(cat));return 'background-color:'+colorMap[i]+';background-position:'+((i%4)/3*100)+'% '+(Math.floor(i/4)/3*100)+'%'}
function art(cat){return '<div class="category-art" role="img" aria-label="'+esc(cat)+'類型示意插圖" style="'+artStyle(cat)+'"></div>'}
function imageSearchLink(s){return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(s.name+' '+s.city+' '+s.address+' 店面 店內')}
function storeCover(s){
 const photos=photoList(s),p=photos[0];
 return '<button type="button" class="store-cover" data-detail="'+esc(s.id)+'" aria-label="查看'+esc(s.name)+'照片及介紹">'+(p?'<img loading="lazy" decoding="async" src="'+esc(p.src)+'" alt="'+esc(p.caption)+'" onerror="this.hidden=true">':'')+art(s.cat[0])+'<span class="cover-label '+(p?'real-label':'')+'">'+(p?'實景參考':'類型示意')+'</span></button>'
}
function photoSection(s){
 const ps=photoList(s);
 let actual=ps.length?'<div class="photo-gallery">'+ps.map(p=>'<figure><a href="'+esc(safeUrl(p.source))+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(p.src)+'" loading="lazy" alt="'+esc(p.caption)+'" onerror="this.hidden=true"><figcaption><strong>'+esc(p.caption)+'</strong><span>來源：'+esc(p.credit)+'・開啟原始頁面</span></figcaption></a></figure>').join('')+'</div><p class="photo-note">公開來源的實景參考照片，可能為早期開幕或報導照片，現況以店家為準。</p>':'<div class="photo-pending"><span class="camera-icon">▣</span><div><strong>尚未收錄可確認這間門市的實景照片</strong><p>可透過以下連結查看店家公開相片。</p></div></div>';
 return '<section class="store-intro"><h3>店家簡介</h3><p>'+esc(summary(s))+'</p><div class="visit-tips"><strong>選購／造訪小提醒</strong><p>'+esc(guide(s).tip)+'</p></div></section><section class="photo-section"><div class="media-heading"><h3>店面相片</h3><span>'+ (ps.length?ps.length+' 張實景參考':'尚無實景縮圖')+'</span></div>'+actual+'<div class="photo-links"><a class="outline photo-link" href="'+esc(locationLink(s))+'" target="_blank" rel="noopener noreferrer">查看 Google 地圖相片</a><a class="outline photo-link" href="'+esc(imageSearchLink(s))+'" target="_blank" rel="noopener noreferrer">搜尋店家實景照片</a></div></section><section class="illustration-section"><div class="media-heading"><h3>玩具類型插畫</h3><span>AI 示意・非店家實景</span></div><div class="illustration-grid">'+s.cat.slice(0,4).map(c=>'<figure>'+art(c)+'<figcaption>'+esc(c)+'</figcaption></figure>').join('')+'</div><p class="photo-note">插畫僅供辨識店家類型，不代表實際陳列或現貨商品。</p></section>'
}
function toggleFavorite(id){const had=favorites.has(id);had?favorites.delete(id):favorites.add(id);write('toy-island-favorites-v1',[...favorites]);toast(had?'已移除收藏':'已加入收藏');refresh(false);if(selectedId===id && $('detailDialog').open)renderDetail(id)}
function toggleVisited(id){const had=visited.has(id);had?visited.delete(id):visited.add(id);write('toy-island-visited-v1',[...visited]);toast(had?'已取消造訪標記':'已標記為造訪');refresh(false);if(selectedId===id&&$('detailDialog').open)renderDetail(id)}
function card(s){let saved=favorites.has(s.id),v=visited.has(s.id),i=cats.indexOf(s.cat[0]),activeCat=$('categoryFilter').value,displayCats=[...new Set([...(activeCat&&s.cat.includes(activeCat)?[activeCat]:[]),...s.cat])].slice(0,2),rating=s.rating?'<span class="rating" title="公開店家綜合評分">★ '+s.rating.toFixed(1)+' <span style="font-weight:400;color:#829092">('+s.reviews+')</span></span>':'';
return '<article class="store-card">'+storeCover(s)+'<div class="store-main" role="button" tabindex="0" data-detail="'+esc(s.id)+'" aria-label="查看 '+esc(s.name)+'"><h4>'+esc(s.name)+'</h4><div class="store-address">'+esc(s.city+' '+s.address)+'</div><p class="store-summary">'+esc(summary(s,true))+'</p><div class="tag-row">'+displayCats.map(x=>'<span class="tag '+(x==='玩具商場／商圈'?'venue-tag':'')+'">'+esc(x)+'</span>').join('')+s.country.filter(x=>x!=='未確認').slice(0,2).map(x=>'<span class="tag country">'+esc(x)+'</span>').join('')+(v?'<span class="tag visited">✓ 已造訪</span>':'')+rating+(videoList(s).length?'<span class="tag video-tag">▶ '+videoList(s).length+' 部影片</span>':'<span class="tag neutral-tag">▶ 搜尋影片</span>')+(priceList(s).length?'<span class="tag price-tag">參考價</span>':'')+(isScored(s)?'<span class="tag score-tag">價格 '+(myReview(s).value||'—')+'／5 · 品質 '+(myReview(s).quality||'—')+'／5</span>':'')+'</div></div><div class="store-actions"><button class="heart '+(saved?'on':'')+'" data-favorite="'+esc(s.id)+'" aria-label="'+(saved?'取消收藏':'加入收藏')+' '+esc(s.name)+'" aria-pressed="'+saved+'">'+(saved?'♥':'♡')+'</button><button class="detail-btn" data-detail="'+esc(s.id)+'">圖文詳情</button></div></article>'}
function empty(title,desc,action=''){return '<div class="empty"><span class="empty-icon">⌖</span><strong>'+esc(title)+'</strong>'+esc(desc)+action+'</div>'}
function metrics(){
 $('totalMetric').textContent=stores.length;$('videoCount').textContent=stores.filter(s=>videoList(s).length).length;$('priceCount').textContent=stores.filter(s=>priceList(s).length).length;$('reviewNumber').textContent='('+stores.filter(s=>isScored(s)||!!myReview(s).item||!!myReview(s).note||myReview(s).paid!==undefined&&myReview(s).paid!=='').length+')';$('photoCount').textContent=stores.filter(s=>photoList(s).length).length;$('totalBreakdown').textContent=describe(stores);$('citiesMetric').textContent=new Set(stores.map(s=>s.city)).size;
 $('categoryMetric').textContent=new Set(stores.flatMap(s=>s.cat)).size;$('countryMetric').textContent=new Set(stores.flatMap(s=>s.country).filter(x=>!['多國品牌','未確認'].includes(x))).size;
 $('savedCount').textContent=favorites.size;$('favoriteNumber').textContent='('+favorites.size+')';$('visitedNumber').textContent='('+visited.size+')';
}
function matching(ignoreCity=false,ignoreCategory=false){
 let q=$('search').value.trim().replace(/臺/g,'台').toLocaleLowerCase(),city=$('cityFilter').value,cat=$('categoryFilter').value,country=$('countryFilter').value;
 return scopeRecords().filter(s=> (!photoOnly||photoList(s).length)&&(!videoOnly||videoList(s).length)&&(!priceOnly||priceList(s).length)&&(!city||ignoreCity||s.city===city)&&(!cat||ignoreCategory||s.cat.includes(cat))&&(!country||s.country.includes(country))&&(!q||q.split(/\s+/).every(part=>[s.name,s.city,s.address,s.brands,s.cat.join(' '),s.country.join(' '),s.note||'',summary(s,true)].join(' ').replace(/臺/g,'台').toLocaleLowerCase().includes(part))));
}
function renderList(resetScroll){shown=matching();const sort=$('sort').value;
 if(sort==='rating')shown.sort((a,b)=>(b.rating??-1)-(a.rating??-1)||(b.reviews??0)-(a.reviews??0));
 if(['value','quality','overall'].includes(sort))shown.sort((a,b)=>score(b,sort)-score(a,sort));
 if(sort==='name')shown.sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant'));
 if(sort==='city')shown.sort((a,b)=>cities.indexOf(a.city)-cities.indexOf(b.city));
 if(sort==='default')shown.sort((a,b)=>cities.indexOf(a.city)-cities.indexOf(b.city));
 const city=$('cityFilter').value;
 $('listTitle').textContent=(city||'全台')+(kindMode==='商場／商圈'?'商場／商圈':kindMode==='店家'?'店家':'探索據點');
 $('resultCount').textContent='找到 '+shown.length+' 筆 · '+describe(shown);
 $('storeList').innerHTML=shown.length?shown.slice(0,visibleLimit).map(card).join(''):empty('目前沒有符合的據點','試試其他縣市或篩選條件。','<button class="outline" data-reset>清除篩選</button>');
 $('moreBtn').hidden=shown.length<=visibleLimit;$('listPage').textContent=shown.length?'顯示 '+Math.min(shown.length,visibleLimit)+'／'+shown.length+' 筆':'0 筆';
 if(resetScroll)$('storeList').scrollTop=0;
}
const mapPoints=[
 ['基隆市',474,75,507,28],['台北市',448,85,507,65],['新北市',434,94,316,29],['桃園市',410,111,257,69],['新竹縣',382,140,230,110],['新竹市',365,153,201,150],['苗栗縣',339,195,169,191],['台中市',317,237,137,233],['彰化縣',292,266,116,276],['南投縣',337,300,465,302],['雲林縣',279,323,118,320],['嘉義市',280,367,103,363],['嘉義縣',260,370,92,406],['台南市',253,424,101,451],['高雄市',271,490,112,495],['屏東縣',291,481,405,530],['宜蘭縣',467,146,511,139],['花蓮縣',439,253,515,237],['台東縣',369,435,485,423],
 ['金門縣',68,109,16,130],['連江縣',87,48,17,12],['澎湖縣',114,233,11,203]
];
const outline='M 451 41 L 469 46 L 482 60 L 493 63 L 494 77 L 481 92 L 490 105 L 477 118 L 482 134 L 477 154 L 469 171 L 461 197 L 457 224 L 447 243 L 445 269 L 437 291 L 429 313 L 421 336 L 414 359 L 407 383 L 396 405 L 389 422 L 375 439 L 367 461 L 348 485 L 337 505 L 330 528 L 316 537 L 321 552 L 314 567 L 305 570 L 297 549 L 282 533 L 272 509 L 261 495 L 254 479 L 241 462 L 236 435 L 240 407 L 249 387 L 248 366 L 257 346 L 268 326 L 273 310 L 283 294 L 282 277 L 292 260 L 295 247 L 308 231 L 309 215 L 323 202 L 326 182 L 342 163 L 354 155 L 363 132 L 385 113 L 402 105 L 416 88 L 430 75 L 437 59 Z';
function map(){
 const filtered=matching(true),selected=$('cityFilter').value;
 $('mapCaption').textContent='目前條件：'+filtered.length+' 筆／'+new Set(filtered.map(s=>s.city)).size+' 縣市';
 let pins=mapPoints.map(([city,x,y,lx,ly])=>{const count=nCount(filtered,'city',city),fill=count===0?'#8291a8':count>=30?'#ff5363':count>=10?'#10a7a7':'#8ae1e8',stroke=count===0?'#a9bad2':count>=30?'#ffbd87':'#75dff2',active=selected===city;
 return '<g class="map-marker '+(active?'active':'')+'" role="button" tabindex="0" aria-label="'+city+' '+count+' 筆收錄據點" data-mapcity="'+city+'"><title>'+city+'：'+count+' 筆據點</title><path d="M'+x+' '+y+' L'+(lx+42)+' '+(ly+15)+'" stroke="'+(active?'#ffda60':'#3d8398')+'" stroke-width="'+(active?2.3:1.1)+'" opacity=".85" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="'+(count>0?6.3:4.3)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.8"/><rect x="'+lx+'" y="'+ly+'" width="96" height="30" rx="8" fill="'+(active?'#292e49':'#102d46')+'" stroke="'+(active?'#ffce55':'#3b839c')+'" stroke-width="1.1"/><text x="'+(lx+8)+'" y="'+(ly+19.5)+'" font-size="12.5" fill="#ebf8ff" font-weight="700">'+city+'</text><rect x="'+(lx+66)+'" y="'+(ly+5)+'" width="25" height="20" rx="7" fill="'+fill+'" stroke="none"/><text x="'+(lx+78.5)+'" y="'+(ly+18.9)+'" font-size="12" text-anchor="middle" font-weight="800" fill="'+(count>=10?'#fff':'#16243f')+'">'+count+'</text></g>'
 }).join('');
 $('taiwanMap').innerHTML='<defs><pattern id="mountain" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M0 13L6.5 2L13 13" fill="none" stroke="#89d5eb50" stroke-width="1"/></pattern><clipPath id="landClip"><path d="'+outline+'"/></clipPath></defs><g id="mapScene" transform="translate('+dx+' '+dy+') translate(320 310) scale('+zoom+') translate(-320 -310)"><text x="70" y="306" fill="#91cde2" font-size="16" letter-spacing="12" transform="rotate(-90 70 306)" text-anchor="middle">台灣海峽</text><text x="560" y="380" font-size="13" letter-spacing="3" fill="#91cde2" text-anchor="middle">太平洋</text><g transform="translate(590 80)" opacity=".78"><path d="M0 -16 L-7 6 L0 1 L7 6Z" fill="#b1e4ed"/><text x="0" y="-22" font-size="11" text-anchor="middle" fill="#b1e4ed">N</text></g><path d="'+outline+'" fill="#247b89" stroke="#67d9e3" stroke-width="1.6"/><g clip-path="url(#landClip)"><path d="M465 69L439 111 444 163 419 203 422 241 398 282 402 328 379 351 378 394 352 426 350 469 322 505 313 540 294 452 306 390 313 343 339 315 338 253 368 204 385 150Z" fill="#225e81" opacity=".78"/><rect x="290" y="50" width="205" height="520" fill="url(#mountain)" opacity=".8"/><path d="M428 83Q387 133 355 172T315 237T277 315T252 414T273 505" stroke="#fff" stroke-width="4.5" fill="none" opacity=".67"/><path d="M453 98Q469 161 447 244T419 330T392 413T326 523" stroke="#fff" stroke-width="2.8" stroke-dasharray="6 4" fill="none" opacity=".55"/></g><g fill="#247b89" stroke="#67d9e3" stroke-width="1.2"><path d="M60 102l7 -9 12 2 6 9 -7 9 -14 1z"/><path d="M80 44l6 -4 7 3 -1 6 -7 5 -6 -4z"/><path d="M107 223l6 -9 9 5 -1 10 -7 7  -8 -5zM126 238l7 -4 5 6 -3 8 -7 -1zM106 244l5 -3 4 7 -3 6 -6 -4z"/><path d="M434 461l5 -4 4 7 -3 7 -7 -2zM420 500l4 -6 6 5 -2 8 -6 2z"/></g>'+pins+'</g>';
}
function renderQuick(){
 const base=matching(false,true),all=stores.length,{shops,venues}=breakdown(stores);
 $('scopeAll').textContent=all;$('scopeShops').textContent=shops;$('scopeVenues').textContent=venues;
 document.querySelectorAll('[data-kind]').forEach(b=>{const active=b.dataset.kind===kindMode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});
 const quick=['','玩具商場／商圈','電玩遊戲','收藏玩具','潮玩／盲盒','玩具批發／量販','角色周邊',...cats.filter(c=>!['玩具商場／商圈','電玩遊戲','收藏玩具','潮玩／盲盒','玩具批發／量販','角色周邊'].includes(c))];
 $('quickCats').innerHTML=quick.map(c=>'<button class="chip '+(($('categoryFilter').value===c)?'active':'')+'" data-cat="'+esc(c)+'">'+(c?icons[c]+' '+esc(c):'全部類型')+'<span>'+ (c?nCount(base,'cat',c):base.length)+'</span></button>').join('');
}
function renderChart(id,field,labels,records=scopeRecords()){let rows=labels.map(label=>[label,field==='kind'?records.filter(s=>kindOf(s)===label).length:nCount(records,field,label)]).sort((a,b)=>b[1]-a[1]);let max=Math.max(...rows.map(x=>x[1]),1);$(id).innerHTML=rows.map(([label,count])=>'<button class="bar-item" data-chartfield="'+field+'" data-chartvalue="'+esc(label)+'"><span class="bar-label">'+esc(label)+'</span><span class="bar-track"><span class="bar-fill" style="display:block;width:'+(count/max*100)+'%"></span></span><span class="bar-number">'+count+'</span></button>').join('')}
function renderStats(){renderChart('kindChart','kind',['店家','商場／商圈'],stores);renderChart('cityChart','city',cities,stores);renderChart('catChart','cat',cats,stores);renderChart('countryChart','country',countries,stores)}
function renderSaved(){const set=savedSet();let list=stores.filter(s=>set.has(s.id));$('savedList').innerHTML=list.length?list.map(card).join(''):empty(savedMode==='favorite'?'還沒有收藏店家':savedMode==='visited'?'還沒有造訪紀錄':'還沒有個人評比',savedMode==='favorite'?'在店家旁按下愛心，即可建立你的口袋名單。':savedMode==='visited'?'從店家詳情標記已造訪。':'開啟店家詳情，記錄價格合理度與商品品質。','<button class="primary" data-view="explore">開始探索</button>');document.querySelectorAll('[data-saved]').forEach(b=>b.classList.toggle('active',b.dataset.saved===savedMode))}
function refresh(resetScroll=true){metrics();renderQuick();renderList(resetScroll);map();renderStats();renderSaved()}
function resetFilters(){kindMode='all';photoOnly=videoOnly=priceOnly=false;for(const f of ['photoOnly','videoOnly','priceOnly'])$(f).checked=false;for(let key of ['search','cityFilter','categoryFilter','countryFilter'])$(key).value='';visibleLimit=16;refresh()}
function setView(v){currentView=v;for(const key of ['explore','stats','saved'])$(key+'Section').hidden=key!==v;document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===v));if(v==='saved')renderSaved();if(v==='stats')renderStats()}
function filterChanged(){visibleLimit=16;refresh()}
function showDetail(id){selectedId=id;renderDetail(id);if(!$('detailDialog').open)$('detailDialog').showModal()}
function renderDetail(id){const s=getStore(id);if(!s)return;
 const fav=favorites.has(id),v=visited.has(id),src=safeUrl(s.url);
 const isVenue=kindOf(s)==='商場／商圈';
 const patterns=[[/台北地下街/,/市民大道一段100號|台北地下街/],[/三創/,/市民大道三段2號|三創/],[/萬年/,/西寧南路70號|萬年/],[/高雄駅一番街/,/建國二路320號|高雄車站/],[/夢時代/,/中華五路789號|夢時代/],[/信義新天地|A11/,/松壽路11號|A11/],[/LaLaport/i,/進德路600號|LaLaport/i],[/新光三越台中|台中中港/,/台灣大道三段301號|新光三越台中|台中中港/],[/宏匯/,/新北大道四段3號|宏匯/]];
 const pattern=isVenue?patterns.find(([name])=>name.test(s.name)):null;
 const related=pattern?stores.filter(r=>r.city===s.city&&kindOf(r)==='店家'&&pattern[1].test(r.address+' '+r.name)):[];
 let brands=s.brands||'尚未確認';let rating=s.rating?('★ '+s.rating.toFixed(1)+' ／ '+s.reviews+' 則評論（整理時資料）'):'未收錄評分';
 $('detailContent').innerHTML='<div class="detail"><div class="tag-row">'+s.cat.map(x=>'<span class="tag">'+esc(x)+'</span>').join('')+s.country.map(x=>'<span class="tag country">'+esc(x)+'</span>').join('')+'</div><h2 style="margin-top:12px">'+esc(s.name)+'</h2><div class="store-address">⌖ '+esc(s.city+s.address)+'</div><div class="detail-jumps"><button type="button" class="outline" data-jump="storeVideoSection">▶ 探店影片</button><button type="button" class="outline" data-jump="storeReviewSection">★ 價格／品質評比</button></div>'+photoSection(s)+videoSection(s)+reviewSection(s)+'<dl><dt>'+(isVenue?'代表店家／品牌':'代表品牌')+'</dt><dd>'+esc(brands)+'</dd><dt>品牌來源</dt><dd>'+esc(s.country.join('、'))+'</dd><dt>電話</dt><dd>'+(s.phone?'<a class="text-link" href="tel:'+esc(s.phone.replace(/[^+\d]/g,''))+'">'+esc(s.phone)+'</a>':'未收錄')+'</dd><dt>公開綜合評分</dt><dd>'+esc(rating)+'</dd><dt>資料來源</dt><dd>'+(src?'<a class="text-link" href="'+esc(src)+'" target="_blank" rel="noopener noreferrer">'+esc(s.source)+'</a>':esc(s.source))+'</dd>'+(s.note?'<dt>補充說明</dt><dd>'+esc(s.note)+'</dd>':'')+'</dl>'+(isVenue&&related.length?'<div class="related"><h3>本圖已收錄的商場內店家（'+related.length+'）</h3>'+related.map(r=>'<button class="related-item" data-detail="'+esc(r.id)+'">'+esc(r.name)+'<span>›</span></button>').join('')+'</div>':'')+'<div class="detail-actions"><a class="primary" href="'+esc(dirLink(s))+'" target="_blank" rel="noopener noreferrer">⌖ 開啟導航</a><a class="outline" href="'+esc(locationLink(s))+'" target="_blank" rel="noopener noreferrer">查看地圖</a><button class="outline" data-favorite="'+esc(id)+'">'+(fav?'♥ 已收藏':'♡ 加入收藏')+'</button><button class="outline" data-visited="'+esc(id)+'">'+(v?'✓ 已造訪':'標記已造訪')+'</button>'+(s.source==='自行新增'?'<button class="outline" data-remove="'+esc(id)+'">移除自建店家</button>':'')+'</div><p class="detail-note">此店家座標未逐一測量。品牌來源依公開資料編列，並非店主國籍或製造地；實際地址、開店及庫存狀況請向店家確認。</p></div>'
}
function exportCSV(records,name){const quote=s=>'"'+String(s??'').replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")+'"';let lines=[['名稱','據點型態','縣市','地址','玩具類型','品牌來源','代表品牌','電話','評分','評論數','資料來源','來源網址','地圖網址','收藏','已造訪','備註','店家簡介','實景照片來源','YouTube影片','YouTube搜尋','公開參考價','價格合理度（個人）','商品品質（個人）','比較商品','實際價格NT$','評比筆記'],...records.map(s=>[s.name,kindOf(s),s.city,s.address,s.cat.join('、'),s.country.join('、'),s.brands,s.phone,s.rating,s.reviews,s.source,s.url,locationLink(s),favorites.has(s.id)?'是':'否',visited.has(s.id)?'是':'否',s.note||'',summary(s),photoList(s).map(p=>p.source).join('；'),videoList(s).map(v=>watch(v.id)).join('；'),ytSearch(s),priceList(s).map(p=>p.text+'｜'+p.scope+'｜'+p.date+'｜'+p.url).join('；'),myReview(s).value||'',myReview(s).quality||'',myReview(s).item||'',myReview(s).paid??'',myReview(s).note||''])].map(row=>row.map(quote).join(',')).join('\r\n');let blob=new Blob(['\ufeff'+lines],{type:'text/csv;charset=utf-8'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);toast('已匯出 '+records.length+' 筆據點')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-detail],[data-mapcity]');if(!b)return;const d=b.dataset;
 if(d.video&&/^[A-Za-z0-9_-]{11}$/.test(d.video)){const player=$('player-'+d.video);if(player){const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+d.video+'?autoplay=1';iframe.title='YouTube 探店影片';iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';player.replaceChildren(iframe)}return}
 if(d.jump&&['storeVideoSection','storeReviewSection'].includes(d.jump)){$(d.jump)?.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(d.reviewclear!==undefined){const next={...personal};delete next[selectedId];if(write('toy-island-review-v1',next)){personal=next;refresh(false);renderDetail(selectedId);$('storeReviewSection')?.scrollIntoView({block:'start'});toast('已清除個人評比')}return}
 if(d.view){setView(d.view);return}
 if(d.kind){setScope(d.kind);return}
 if(d.cat!==undefined){setCategory(d.cat);return}
 if(d.mapcity){$('cityFilter').value=$('cityFilter').value===d.mapcity?'':d.mapcity;filterChanged();return}
 if(d.detail){showDetail(d.detail);return}
 if(d.favorite){toggleFavorite(d.favorite);return}
 if(d.visited){toggleVisited(d.visited);return}
 if(d.reset!==undefined){resetFilters();return}
 if(d.saved){savedMode=d.saved;renderSaved();return}
 if(d.close){$(d.close).close();return}
 if(d.chartfield){resetFilters();setView('explore');if(d.chartfield==='kind')setScope(d.chartvalue);else if(d.chartfield==='cat')setCategory(d.chartvalue);else{$({city:'cityFilter',country:'countryFilter'}[d.chartfield]).value=d.chartvalue;filterChanged()}return}
 if(d.remove){if(confirm('確定要移除此自行新增的店家嗎？')){stores=stores.filter(s=>s.id!==d.remove);localStores=localStores.filter(s=>s.id!==d.remove);favorites.delete(d.remove);visited.delete(d.remove);write('toy-island-stores-v1',localStores);write('toy-island-favorites-v1',[...favorites]);write('toy-island-visited-v1',[...visited]);$('detailDialog').close();refresh();toast('已移除店家')}return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-detail]:not(button),[data-mapcity]')){e.preventDefault();if(e.target.dataset.detail)showDetail(e.target.dataset.detail);else{const c=e.target.dataset.mapcity;$('cityFilter').value=$('cityFilter').value===c?'':c;filterChanged()}}});
$('search').addEventListener('input',filterChanged);for(const id of ['cityFilter','countryFilter','sort'])$(id).addEventListener('change',filterChanged);
$('photoOnly').addEventListener('change',()=>{photoOnly=$('photoOnly').checked;filterChanged()});
$('videoOnly').addEventListener('change',()=>{videoOnly=$('videoOnly').checked;filterChanged()});
$('priceOnly').addEventListener('change',()=>{priceOnly=$('priceOnly').checked;filterChanged()});
document.addEventListener('submit',e=>{if(e.target.id!=='reviewForm')return;e.preventDefault();if(!getStore(selectedId))return;const f=new FormData(e.target);const val=k=>{const n=Number(f.get(k));return Number.isInteger(n)&&n>=1&&n<=5?n:null};const paid=f.get('paid');const review={value:val('value'),quality:val('quality'),item:String(f.get('item')||'').trim(),paid:paid===''?'':Number(paid),note:String(f.get('note')||'').trim()};const next={...personal,[selectedId]:review};if(write('toy-island-review-v1',next)){personal=next;refresh(false);renderDetail(selectedId);$('storeReviewSection')?.scrollIntoView({block:'start'});toast('已儲存我的價格與品質評比')}});

$('categoryFilter').addEventListener('change',()=>setCategory($('categoryFilter').value));
$('resetBtn').onclick=resetFilters;$('allCities').onclick=()=>{$('cityFilter').value='';filterChanged()};
$('moreBtn').onclick=()=>{visibleLimit+=16;renderList(false)};
$('downloadBtn').onclick=()=>exportCSV(shown,'玩具島_篩選店家.csv');$('statsDownload').onclick=()=>exportCSV(stores,'玩具島_全台店家.csv');$('savedDownload').onclick=()=>exportCSV(stores.filter(s=>savedSet().has(s.id)),'玩具島_口袋名單.csv');
$('addBtn').onclick=()=>{$('addDialog').showModal()};
$('addForm').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);let s={id:'local-'+Date.now(),name:f.get('name').trim(),city:f.get('city'),address:f.get('address').trim(),cat:[f.get('cat')],kind:f.get('cat')==='玩具商場／商圈'?'商場／商圈':'店家',country:[f.get('country')],brands:f.get('brands').trim(),phone:f.get('phone').trim(),url:safeUrl(f.get('url')),source:'自行新增',rating:null,reviews:null};
 if(!s.name||!s.address){toast('請輸入有效店名和地址');return}
 if(stores.some(r=>r.name===s.name&&r.city===s.city&&r.address===s.address)){toast('這間店家已經收錄');return}
 localStores.push(s);stores.push(s);write('toy-island-stores-v1',localStores);$('addDialog').close();e.target.reset();$('addCountry').value='未確認';$('addCat').value='綜合玩具';resetFilters();$('cityFilter').value=s.city;setView('explore');filterChanged();toast('新增店家成功（僅本裝置）');
};
$('zoomIn').onclick=()=>{zoom=Math.min(2.5,zoom+.25);map()};
$('zoomOut').onclick=()=>{zoom=Math.max(1,zoom-.25);if(zoom===1){dx=dy=0}map()};
$('mapReset').onclick=()=>{zoom=1;dx=dy=0;map()};
let drag=null;
$('taiwanMap').addEventListener('pointerdown',e=>{if(zoom<=1||e.target.closest('[data-mapcity]'))return;drag={x:e.clientX,y:e.clientY,dx,dy};$('taiwanMap').setPointerCapture(e.pointerId)});
$('taiwanMap').addEventListener('pointermove',e=>{if(!drag)return;let r=$('taiwanMap').getBoundingClientRect(),k=640/r.width;dx=drag.dx+(e.clientX-drag.x)*k;dy=drag.dy+(e.clientY-drag.y)*k;$('mapScene').setAttribute('transform','translate('+dx+' '+dy+') translate(320 310) scale('+zoom+') translate(-320 -310)')});
$('taiwanMap').addEventListener('pointerup',()=>drag=null);$('taiwanMap').addEventListener('pointercancel',()=>drag=null);
for(let id of ['detailDialog','addDialog'])$(id).addEventListener('click',e=>{if(e.target===$(id))$(id).close()});
refresh();
