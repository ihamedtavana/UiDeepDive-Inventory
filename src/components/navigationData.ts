import alert from '../assets/nav-popover-stock-alert.svg'
import truck from '../assets/nav-popover-shipment.svg'
import capacityAlert from '../assets/nav-popover-capacity-alert.svg'
import download from '../assets/nav-popover-export-ready.svg'
import receipt from '../assets/nav-popover-receipt.svg'
import movement from '../assets/nav-popover-transfer.svg'

export const demoNotifications = [
  { id: 'stock', title: 'GPU-0107 is out of stock', description: 'GeForce RTX 4070 Super · A1-L2-S3 · 8 min ago', icon: alert, tone: 'error', group: 'Today', isUnread: true, action: 'Add stock' },
  { id: 'delivery', title: 'SHP-2044 delivered to WH-01', description: '1,200 units · Mercedes-Benz Actros 1845 · 42 min ago', icon: truck, tone: 'success', group: 'Today', isUnread: true },
  { id: 'capacity', title: 'Shelf B3 is 88% full', description: 'Power Supplies · 1,450 units · 1 h ago', icon: capacityAlert, tone: 'warning', group: 'Today', isUnread: true, action: 'View shelf' },
  { id: 'export', title: 'Your export is ready', description: 'inventory_new-york-central_oct-2026.csv · 2 h ago', icon: download, tone: 'info', group: 'Today', isUnread: true, action: 'Download' },
  { id: 'po', title: 'Atlas Components confirmed PO-2026-0418', description: '40 × GeForce RTX 4070 Super · Yesterday', icon: receipt, tone: 'neutral', group: 'Earlier', isUnread: false },
  { id: 'transfer', title: 'Marco moved 12 units to A2-L3-S1', description: 'Intel Core i7 14700K · Yesterday', icon: movement, tone: 'neutral', group: 'Earlier', isUnread: false, isMention: true },
] as const

export const demoMessages = [
  { id: 'sara', initials: 'SK', tone: 'brand', title: 'Sara Kim', group: 'Receiving · New York Central', time: '4 min', description: 'Pallet from Atlas is at dock 3 — 2 boxes damaged, photos attached.', isUnread: true },
  { id: 'marco', initials: 'MR', tone: 'info', title: 'Marco Rossi', group: 'Frankfurt Hub', time: '26 min', description: 'Can you send 20 × RM850e on Thursday’s transfer?', isUnread: true },
  { id: 'atlas', initials: 'AC', tone: 'success', title: 'Atlas Components', group: 'Supplier', time: '1 h', description: 'PO-2026-0418 ships tomorrow. Tracking: SHP-2047.', isUnread: true },
  { id: 'liam', initials: 'LC', tone: 'neutral', title: 'Liam Chen', group: 'Picking', time: 'Yesterday', description: 'Order #10482 is packed and waiting for pickup.', isUnread: false },
  { id: 'nordic', initials: 'NH', tone: 'neutral', title: 'Nordic Hardware Supply', group: 'Supplier', time: 'Mon', description: 'Updated price list for Q1 2027 attached.', isUnread: false },
] as const

export type NavigationPanel = 'messages' | 'notifications' | 'profile'

export function readNavigationReadState() {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem('ui-deep-core.read-inbox.v1') ?? '[]')
    return Array.isArray(saved) ? new Set<string>(saved.filter(item => typeof item === 'string')) : new Set<string>()
  } catch { return new Set<string>() }
}

export function markNavigationRead(ids: string[], read: Set<string>) {
  const next = new Set([...readNavigationReadState(), ...read, ...ids])
  try { window.localStorage.setItem('ui-deep-core.read-inbox.v1', JSON.stringify([...next])) } catch { /* Keep the current preview usable without storage. */ }
  return next
}
