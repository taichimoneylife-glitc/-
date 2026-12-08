# 遺族年金2028改正 — 画像指示書（2026-12-08）
妻は nisa_wife_worry と同じ人（コーラルのカーディガン・茶色のボブ）。この画像を添付して頼む。
1 iz_widower：30代の男性が、妻の写真立てを手に少しさみしそうな顔、上半身
2 iz_wife_30s_worry：添付の女性（30代）が、年金の書類を見て困った顔、上半身
3 iz_wife_photo：添付の女性（30代）が、夫の写真立てをそっと胸に抱く、上半身
4 iz_kid_suit：20代前半の男の子が、スーツで社会人1年目、笑顔、全身
5 iz_wife_50s_worry：添付の女性が50代になった姿（白髪まじり）、家計簿と電卓を前に困った顔、上半身
6 iz_wife_50s_relief：【5と同じ構図・同じ服】ほっとした笑顔
7 iz_wife_work：添付の女性が50代になった姿で、職場でパソコンに向かって働く、上半身
8 iz_umbrella_wife：添付の女性が50代になった姿で、大きな傘の下で1人で安心している、全身

## 12/8 図解の試作（src/IzokuReel.tsx）から決め直し：7枚
使う場所：iz_widower（得する人①）／iz_wife_30s_worry（損する人）／iz_kid_suit（時間の線：社会人）／iz_wife_50s_worry・iz_wife_work・iz_wife_50s_relief（【5】空白→働く→収入保障）／iz_umbrella_wife（締め：配偶者だけの生活の保障）
iz_wife_photo は使わないので頼まない。
