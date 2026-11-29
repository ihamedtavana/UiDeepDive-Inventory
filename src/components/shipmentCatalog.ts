import design from './shipmentDesign.json'
export type ShipmentStatus = 'In Transit' | 'Loading' | 'Delivered'
export type ShipmentRecord = { id: string; status: ShipmentStatus; vehicle: string; image: string; destination: string; departure: string; eta: string; units: number; progress: number; distance: number; corridor: string; driver?: string; design: typeof design[number] }
export const shipmentAsset = (name: string) => new URL(`../assets/shipments/${name}`, import.meta.url).href
const records = [
  ['SHP-2043','In Transit','Mercedes-Benz Atego 818','0-imgWhiteAtegoBoxTruckProfile1.png','WH-01 · Budapest','01 Nov','06 Nov',700,51,980,'A3 · A1 · M1',''],
  ['SHP-2042','In Transit','Mercedes-Benz Atego 1530','0-imgWhiteAtegoBoxTruckProfile1.png','WH-03 · Munich','02 Nov','03 Nov',320,55,390,'A3 · A9','Lena Fischer'],
  ['SHP-2046','In Transit','Mercedes-Benz Atego 818','0-imgWhiteAtegoBoxTruckProfile1.png','Center-03 · Paris','03 Nov','05 Nov',540,46,570,'A6 · A4','Mehdi Laurent'],
  ['SHP-2041','Loading','Mercedes-Benz Sprinter 516','0-imgWhiteMercedesStyleSprinterVanSideProfile2.png','Center-02 · Berlin','01 Nov','04 Nov',410,0,550,'A5 · A4 · A9','Tobias Klein'],
  ['SHP-2044','Delivered','Mercedes-Benz Actros 1845','0-imgMercedesBenzActrosSideProfile1.png','WH-02 · Venice','01 Nov','06 Nov',1200,100,940,'A9 · A13 · A22','Marco Ricci'],
] as const
export const shipmentCatalog: ShipmentRecord[] = records.map((s,index) => ({id:s[0],status:s[1],vehicle:s[2],image:shipmentAsset(s[3]),destination:s[4],departure:s[5],eta:s[6],units:s[7],progress:s[8],distance:s[9],corridor:s[10],driver:s[11],design:design[index]}))
export const shipmentTone = (status: ShipmentStatus) => status === 'Delivered' ? 'success' : status === 'Loading' ? 'brand' : 'warning'
