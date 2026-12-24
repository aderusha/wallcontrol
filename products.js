'use strict';

// SiteStripe links are copied from the selected Amazon.com product.
// Store the ASIN separately for review. Match exact filenames, including case.
const toolListings = [
  {model:"Channellock 926", asin:"B001B82G16", href:"https://link.amazon/B05WawXhc",
   parts:["1x2 ChannelLock 926 6in Snap Ring Pliers.stl"]},
  {model:"Felo Ergonic K 0715764539", asin:"B086WKQN9M", href:"https://link.amazon/B01ej98VW",
   parts:["1x2 Felo 64539 Ergonic K Handle Ratcheting Screwdriver.stl"]},
  {model:"NWS 138-69-200", asin:"B004GHZXAA", href:"https://link.amazon/B04JwijrS",
   parts:["1x2 NWS 138-69-200 Fantastico Plus Side Cutters.stl"]},
  {model:"PB Swiss 8510.R-100", asin:"B0030ZW5MI", href:"https://link.amazon/B01eZ5OjW",
   parts:["1x2 PB Swiss 8510.R-100.stl"]},
  {model:"Vampliers VT-001-8", asin:"B00LMOAYR2", href:"https://link.amazon/B04qF3S2e",
   parts:["1x2 Vampliers VT-001-8.stl"]},
  {model:"Williams WRS-1", asin:"B002NI1LZK", href:"https://link.amazon/B09gdNpyu",
   parts:["1x2 Williams WRS-1.stl"]},
  {model:"Knipex 86 05 150 · 150 mm", asin:"B005EXOK0Y", href:"https://link.amazon/B0i3u3V0S",
   parts:["1x3 Knipex 3x Pliers Wrench 86-05-[150+180+250].stl"]},
  {model:"Knipex 86 05 180 · 180 mm", asin:"B000X4PTZ4", href:"https://link.amazon/B0embCWuv",
   parts:["1x3 Knipex 3x Pliers Wrench 86-05-[150+180+250].stl"]},
  {model:"Knipex 86 05 250 · 250 mm", asin:"B000X4J2EI", href:"https://link.amazon/B0ffj03f2",
   parts:["1x3 Knipex 3x Pliers Wrench 86-05-[150+180+250].stl"]},
  {model:"Keysight U1242B", asin:"B00D3FDUUQ", href:"https://link.amazon/B0cWWSLfu",
   parts:["2x4 Agilent-Keysight U1242B.stl"]},
  {model:"UNI-T UT181A", asin:"B08X9WXJTL", href:"https://link.amazon/B0gR7tk9A",
   parts:["2x5 Uni-T UT181a.stl"]},
  {model:"OWON XDM1041", asin:"B0B5QBSJ2T", href:"https://link.amazon/B0709cCIN",
   parts:["3x9 OWON XDM1041.stl"]},
  {model:"Goldenrod 625", asin:"B000VA93MK", href:"https://link.amazon/B00VL3gnP",
   parts:["4x4 Goldenrod 625 Pistol Pump Oiler.stl"]},
  {model:"Mayhew 61020 · 20-piece set", asin:"B008M245AE", href:"https://link.amazon/B05gvrubu",
   parts:["3x3 Mayhew Tools 61020 Set - Chisels.stl","3x4 Mayhew Tools 61020 set Punches.stl"]},
  {model:"DeWalt DCB115", asin:"B01BQM1A2W", href:"https://link.amazon/B0e9F0c4B",
   parts:["2x6 DeWalt DCB115 Charger.stl"]},
  {model:"DeWalt DCB118", asin:"B01HD4E0LK", href:"https://link.amazon/B001OxvVz",
   parts:["2x7 DeWalt DCB118 Charger.stl"]},
  {model:"DeWalt DCF923B · tool only", asin:"B09MLM7BQJ", href:"https://link.amazon/B00clr4Jm",
   parts:["3x3 DeWalt DCF923 3-8 Impact Driver.stl"]},
  {model:"DeWalt DCS369B · tool only", asin:"B082BTT92H", href:"https://link.amazon/B031j4Z7p",
   parts:["3x3 DeWalt DCS369 Reciprocating Saw.stl"]},
  {model:"DeWalt DCG413FB · 5-inch flathead", asin:"B07DSVMC7G", href:"https://link.amazon/B08JZ68D0",
   parts:["3x4 DeWalt DCG413 5in Flathead Paddle Switch Angle Grinder.stl"]},
  {model:"DeWalt DCG414B · tool only", asin:"B01H9BLESO", href:"https://link.amazon/B0bqVcEtq",
   parts:["3x4 DeWalt DCG414 4.5in 60v Grinder.stl"]},
  {model:"DeWalt DCG440B · tool only", asin:"B09TB73JD8", href:"https://link.amazon/B09NTH0uT",
   parts:["3x4 DeWalt DCG440 7in 60v Grinder.stl"]},
  {model:"Wera 8002 C Koloss · set with extension and spike", asin:"B005MONJSE", href:"https://link.amazon/B0bascf5v",
   parts:["2x4 Wera 8002 Koloss Set with Spud.stl"]},
  {model:"Wera 454/7 HF · 05023450001 metric", asin:"B085CS8DNJ", href:"https://link.amazon/B095XbZ0o",
   parts:["2x6 Wera HexPlus T-Handle Metric.stl"]},
  {model:"Wera 454/10 HF · 05023451001 imperial", asin:"B085CT3WZW", href:"https://link.amazon/B06TdIL0B",
   parts:["2x4 Wera HexPlus T-Handle Imperial Small.stl","2x5 Wera HexPlus T-Handle Imperial Large.stl"]},
  {model:"Wera 8000 B Zyklop · 05003550001", asin:"B001V9XGKA", href:"https://link.amazon/B0hGvHWGZ",
   parts:["1x2 Wera 3-8 Zyklop Ratchet.stl"]},
  {model:"Wera Kraftform Kompakt 20 · 05051021001", asin:"B000BK7AOS", href:"https://link.amazon/B08vPjHBo",
   parts:["1x2 Wera Kraftform Kompakt 20.stl"]},
  {model:"Wera Kraftform Kompakt 27 RA 2", asin:"B0DYP7D26F", href:"https://link.amazon/B0g77HcN2",
   parts:["1x2 Wera Kraftform Kompakt 27 RA.stl"]},
  {model:"Milwaukee M12 · 48-59-2401", asin:"B000YQ9U2E", href:"https://link.amazon/B02nMD3mx",
   parts:["4x3 Milwaukee M12 Charger.stl"]},
  {model:"Milwaukee M12 and M18 · 48-59-1812", asin:"B007PDBHBG", href:"https://link.amazon/B0ikOcADy",
   parts:["4x3 Milwaukee M12+M18 Combo Charger.stl"]},
  {model:"Titan 16148 · 148-piece set", asin:"B0023QTESS", href:"https://link.amazon/B0fhhoglu",
   parts:["6x9 Titan 148-Piece Master Security Bit Set - Top.stl","6x9 Titan 148-Piece Master Security Bit Set - Bottom.stl"]},
  {model:"Wera 826 T Kraftform Turbo", asin:"B085CSKBH8", href:"https://link.amazon/B09LAgGb4",
   parts:["1x2 Wera Kraftform Turbo.stl"]},
  {model:"Wera Kraftform Plus 160i/6", asin:"B0085NTQJK", href:"https://link.amazon/B0eiDZIgI",
   parts:["2x5 Wera Kraftform Plus 160i-6.stl","2x7 Wera Kraftform Plus 160i-6 with labels.stl"]},
  {model:"Wera Big Pack 900 · 13-piece set", asin:"B00MUJ39AM", href:"https://link.amazon/B0fz0NSyJ",
   parts:["2x6 Wera 917+918.stl","2x5 Wera 932.stl"]},
  {model:"Milwaukee M12 FUEL 2557-20 · tool only", asin:"B07779CDGX", href:"https://link.amazon/B0h1pnabN",
   parts:["2x2 Milwaukee 3-8 Cordless Ratchet.stl"]},
  {model:"Wera 395 HO/7 · 05029510001", asin:"B00154Y0MY", href:"https://link.amazon/B0d9wBpNC",
   parts:["2x3 Wera 395 HO 6-5.5-5.stl","2x6 Wera 395 HO 7-8-10-13.stl"]},
  {model:"Craftsman SpeedDrive CMHT68129", asin:"B08WVBQ147", href:"https://link.amazon/B08T8FF6j",
   parts:["1x2 Craftsman SpeedDrive.stl"]},
  {model:"Wera 3368 · #1 square", asin:"B00359FB0C", href:"https://link.amazon/B0eGX9fmR",
   parts:["2x2 Wera 3368.stl"]},
  {model:"Wera 3368 · #2 square", asin:"B00359FB0M", href:"https://link.amazon/B0g5gSFbf",
   parts:["2x2 Wera 3368.stl"]},
  {model:"Wiha 33496 · 8-piece metric set", asin:"B002S0O9MK", href:"https://link.amazon/B0d0WiOgp",
   parts:["1x3 Wiha T-Handle M10 M8 M6 M5.stl","1x4 Wiha T-Handle M4 M3 M2.5 M2.stl"]},
  {model:"Estwing E15SM · 15 oz", asin:"B00DWYBDT8", href:"https://link.amazon/B0eKnW2wL",
   parts:["2x2 33mm Hammer Head Catch.stl"]},
  {model:"DeWalt DCV501HB · tool only with attachments", asin:"B09YXZ4L8T", href:"https://link.amazon/B08q2jRgL",
   parts:["1x3 Dewalt DCV501 Stick Vacuum.stl","1x2 Dewalt DCV501 32mm Vacuum Tool.stl","2x2 Dewalt DCV501 32mm Vacuum Hose Extention.stl","2x2 Dewalt DCV501 32mm Vacuum Tube Extention.stl","1x2 Dewalt 32mm Vacuum Tool.stl","2x2 Dewalt 32mm Vacuum Hose Extention.stl","2x2 Dewalt 32mm Vacuum Tube Extention.stl"]},
  {model:"Milwaukee M12 FUEL 2505-22 · installation drill kit", asin:"B07YKW2Z6K", href:"https://link.amazon/B07MSH4hX",
   parts:["2x4 Milwaukee M12 Installation Drill 2x Driver Heads.stl","4x2 Milwaukee M12 Installation Drill Lock.stl","4x2 Milwaukee M12 Installation Drill.stl"]},
  {model:"Wera 8009 Zyklop Pocket · Imperial Set 1", asin:"B0BFQTVJCG", href:"https://link.amazon/B05O4KqpV",
   parts:["1x2 Wera Zyklop Pocket.stl"]},
];

const productsByFile = new Map();
for(const listing of toolListings) {
  for(const name of listing.parts) {
    const path = 'Centerpieces/Tool_hooks/'+name;
    if(!productsByFile.has(path)) productsByFile.set(path,[]);
    productsByFile.get(path).push(listing);
  }
}
const productTerms = file => (productsByFile.get(file)||[]).map(p=>p.model).join(' ');

function toolPanel(files) {
  const products=[...new Set(files.flatMap(file=>productsByFile.get(file)||[]))];
  if(!products.length) return '';
  return `<aside class="tool-products">
    <strong>${products.length===1?'Matching tool':'Matching tools'}</strong>
    ${products.map(p=>`<a class="link" href="${p.href}" target="_blank" rel="sponsored nofollow noopener">${esc(p.model)} on Amazon ${icon('external',16)}</a>`).join('')}
    <p>${products.length===1?'Affiliate link.':'Affiliate links.'} As an Amazon Associate I earn from qualifying purchases.</p>
  </aside>`;
}
