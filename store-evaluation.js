'use strict';
(()=>{
const v=(id,title,channel,date,scope='門市探店')=>({id,title,channel,date,scope});
const pokemon=[v('U7lq-K7dG7Y','寶可夢中心台北店實地開箱','巴哈姆特電玩瘋','2023-12-07'),v('lOnMHbtQEVc','寶可夢中心開幕探店','彼得爸與蘇珊媽','2023-12-08')];
const gundam=[v('eyxu6nVkfaM','三創鋼彈基地走訪','小豬豬愛分享','2025-04-02'),v('wtJBLGgL9uo','鋼彈基地開幕導覽','Hungertoyman 餓模人','2024-02-08')];
const toyDream=[v('SCiXT8cZc4I','夢時代玩具反斗城新概念旗艦店','臺灣時報','2024-07-10')];
const wan=[v('foWlxwXANzs','萬年大樓模型店款式及價格','Fabi 法比','2023-11-23','商場／商圈導覽'),v('EnyGiuNB8eg','台北玩具店路線：萬年及東海模型','TOY PEOPLE NEWS','2019-04-30','商圈導覽')];
const gbo=[v('GY6icf1-i4Y','新北萬代扭蛋店探店','食尚玩家','2024-11-18'),v('Cc21G75b5sU','桃園、新北 GBO 走訪','法蘭克模型王國','2024-12-23','跨店導覽')];
const one=[v('ycCF40n0vbs','台中一中街扭蛋店路線','Shiroki TV','2020-07-20','商圈多店導覽')];
window.TOY_STORE_VIDEOS={
'v2-202':[v('X3mi_OlY3u4','台北地下街 Y 區玩具店導覽','法蘭克模型王國','2024-05-23','商圈導覽'),v('2kVEzF76KB4','台北地下街電玩店導覽','羅卡Rocca','2019-09-01','商圈導覽')],
's91':[v('JIyhD9k7RBY','信義 A11 泡泡瑪特旗艦店體驗','玩轉地球','2022-09-13')],
'v2-160':pokemon,'v2-206':pokemon.map(x=>({...x,scope:'商場內代表店家'})),
'v2-166':gundam,'v2-203':gundam.map(x=>({...x,scope:'商場內代表店家'})),
'v2-210':wan,'v2-211':[wan[1]],
's61':[v('N1pHumRApjo','玩具反斗城台北新生旗艦門市親子體驗','彼得爸與蘇珊媽','2023-01-16')],
's68':toyDream,'v2-205':toyDream.map(x=>({...x,scope:'商場內代表店家'})),
'v2-204':[v('HWA8J2OH5aI','高雄車站一番街動漫商場實景','Takao walker','2026-02-06','商場導覽')],
'v2-207':[v('xJhE5F0Fjgc','台中 LaLaport 南北館玩具店導覽','小夜Night','2025-07-24','商場導覽')],
'v2-140':gbo,'v2-209':gbo.map(x=>({...x,scope:'商場內代表店家'})),
'v2-027':[v('Wq7w8IRDHWk','台南扭蛋將軍民生旗艦店導覽','TOY PEOPLE NEWS','2024-02-06'),v('IaxAk93Fz84','扭蛋將軍收藏玩具實地走訪','冰凍郎','2025-01-25'),v('B5HAQ4fEH2o','台南扭蛋將軍探店體驗','瘋狂老爹','2024-08-22')],
's55':[v('t4oSvv9nbwo','桃園六信玩具工廠走訪','布哥哥.生活事','2020-06-25')],
'v2-018':[v('SCa1ieSrqBQ','台中六信玩具批發走訪','小美叮叮 旅遊看世界','2026-07-08')],
'v2-197':[v('Gl5qTRS6AP8','台北後站批發商圈及東東玩具城','愛無戒限','2022','商圈及店家導覽')],
'v2-013':[v('mkgFIMEd6Vk','Monster Taipei 門市導覽','Rookie Collectibles','2018-02-20')],
'v2-138':[v('7yuLbncM8AQ','好微笑三創旗艦店介紹','三創生活「未來生活提案」','2024-03-22'),v('nKVqVVs8BTg','好微笑旗艦店開箱','oneone玩玩','2024-02-17')],
's106':[v('xnWnV71ZYwA','台中大遠百樂高授權店開幕','喜事國際時尚集團','2021-04-01'),v('dcN1a3fFOmc','台中樂高授權店開幕探店','四構一','2021-03-27')],
's104':[v('nHHdHmuB2dA','台北信義 A13 樂高授權店','BoyMom Brick & Life','2023-08-09')],
's95':[v('AO1IzGKO5uU','高雄夢時代 POP MART 走訪','Jazz Pangilinan','2024-12-15'),v('BWGvT4V-jF4','夢時代泡泡瑪特探店','什麼都有什麼都不奇怪','2023-03-06')],
'v2-162':[v('WBtODDboyak','台中安利美特舊址 VR 店內導覽','3DBillyBob','2024-05-09','舊址歷史影片，非現址'),v('3Eldz-ApYYo','台中安利美特舊址商品價格','Orange Chang','2026-06-10','舊址歷史影片，非現址')],
'v2-171':[v('rmq6aJQjCh8','三創任天堂商品旗艦館開幕','蘋果新聞網','2021-11-15'),v('RQHNWeUXkfU','任天堂旗艦館實地走訪','賓漢玩玩具','2021-11-25')],
's0':[v('fUN_MZHbKxA','新竹時代玩具屋開箱','辣機製造所','2020-07-21'),v('mfjFXnB9C2U','時代玩具屋店面','Sammi Fang','2023-09-22')],
's24':[v('se7FMjAxzNc','玩具將軍文昌街店一番賞體驗','oneone玩玩','2021-12-25')],
's97':one,'v2-014':one
};
const p=(text,url,date,scope)=>({text,url,date,scope});
window.TOY_PRICE_BY_ID={
'v2-197':[p('角落小夥伴抓抓機 NT$699；TOMICA 變形高速道路組 NT$1,920','https://www.ddtoytown.com.tw/en/','2026-12-26','官網商品參考，非門市實際售價')],
'v2-160':[p('開幕時寶可夢悠遊卡 NT$100','https://news.tvbs.com.tw/life/2329207','2023-12-08','歷史開幕報導，非目前價格')],
'v2-146':[p('代幣一枚 NT$50；所需枚數依款式不同','https://memeon-music.com/2025/12/30/gbo/','2025-12-30','大立店歷史報導，非目前價格')]
};
window.TOY_PRICE_BY_PREFIX=[
['心痛扭蛋機',[p('愛心俱樂部單抽 NT$120／6入 NT$720','https://htbktoys.com/product/show.php?cid=5&cid2=&pid=3425','2026-12-26','品牌官網商品價，非該分店實價'),p('還珠格格盲盒 NT$340','https://htbktoys.com/product/show.php?cid=5&pid=2261','2026-12-26','品牌官網商品價，非該分店實價')]],
['德周遊戲',[p('Switch《少女射擊 隨意趣合集》中文版 NT$1,190／限定版 NT$2,590','https://www.texasgame.com.tw/product/store?main=&sub=CM','2026-12-26','品牌官網預購價，非該分店實價')]]
];
})();
