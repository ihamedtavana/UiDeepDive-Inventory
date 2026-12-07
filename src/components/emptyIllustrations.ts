import allGoodCheckcircle from '../assets/empty-illustrations/all-good-checkcircle.svg'
import allGoodLayersthree01 from '../assets/empty-illustrations/all-good-layersthree01.svg'
import allGoodPackagecheck from '../assets/empty-illustrations/all-good-packagecheck.svg'
import allGoodTrendup01 from '../assets/empty-illustrations/all-good-trendup01.svg'
import binsPlus from '../assets/empty-illustrations/bins-plus.svg'
import errorAlertcircle from '../assets/empty-illustrations/error-alertcircle.svg'
import errorCloudoff from '../assets/empty-illustrations/error-cloudoff.svg'
import errorRefreshcw01 from '../assets/empty-illustrations/error-refreshcw01.svg'
import errorWifioff from '../assets/empty-illustrations/error-wifioff.svg'
import messagesAtsign from '../assets/empty-illustrations/messages-atsign.svg'
import messagesMessagechatcircle from '../assets/empty-illustrations/messages-messagechatcircle.svg'
import messagesMessagesquare01 from '../assets/empty-illustrations/messages-messagesquare01.svg'
import messagesSend01 from '../assets/empty-illustrations/messages-send01.svg'
import movementsSwitchvertical02 from '../assets/empty-illustrations/movements-switchvertical02.svg'
import notificationsAlerttriangle from '../assets/empty-illustrations/notifications-alerttriangle.svg'
import notificationsBell01 from '../assets/empty-illustrations/notifications-bell01.svg'
import notificationsCheckcircle from '../assets/empty-illustrations/notifications-checkcircle.svg'
import notificationsPackagecheck from '../assets/empty-illustrations/notifications-packagecheck.svg'
import ordersReceipt from '../assets/empty-illustrations/orders-receipt.svg'
import reportsBarchart10 from '../assets/empty-illustrations/reports-barchart10.svg'
import searchDot from '../assets/empty-search-dot.svg'
import searchFile04 from '../assets/empty-search-file04.svg'
import searchGrid01 from '../assets/empty-search-grid01.svg'
import searchPackage from '../assets/empty-search-package.svg'
import searchRing from '../assets/empty-search-ring.svg'
import searchRing1 from '../assets/empty-search-ring1.png'
import searchSearchmd from '../assets/empty-search-searchmd.svg'
import searchTag01 from '../assets/empty-search-tag01.svg'
import searchTruck01 from '../assets/empty-search-truck01.svg'
import searchUsers01 from '../assets/empty-search-users01.svg'
import shelvesHome02 from '../assets/empty-illustrations/shelves-home02.svg'
import shelvesLayersthree01 from '../assets/empty-illustrations/shelves-layersthree01.svg'
import shipmentsClock from '../assets/empty-illustrations/shipments-clock.svg'
import shipmentsMap01 from '../assets/empty-illustrations/shipments-map01.svg'
import shipmentsMarkerpin01 from '../assets/empty-illustrations/shipments-markerpin01.svg'
import shipmentsRoute from '../assets/empty-illustrations/shipments-route.svg'
import shipmentsTruck01 from '../assets/empty-illustrations/shipments-truck01.svg'
import suppliersBuilding07 from '../assets/empty-illustrations/suppliers-building07.svg'
import messagesIcon from '../assets/nav-popover-empty-messages.svg'
import notificationsIcon from '../assets/nav-popover-empty-notifications.svg'
import warehouseIcon from '../assets/warehouse-switch/imgBuilding02.svg'

export const emptyStateIcons = {
  bins: searchGrid01,
  messages: messagesIcon,
  notifications: notificationsIcon,
  products: searchPackage,
  search: searchSearchmd,
  shelves: shelvesLayersthree01,
  shipments: shipmentsTruck01,
  suppliers: suppliersBuilding07,
  warehouses: warehouseIcon,
}

export type EmptyStateIcon = keyof typeof emptyStateIcons

type Satellite = [icon: string, x: number, y: number, opacity: number]
type Illustration =
  | { kind: 'rows'; icon: string; highlight?: string }
  | { kind: 'orbit'; icon: string; satellites: Satellite[] }
  | { kind: 'bins' | 'reports'; icon: string }
  | { kind: 'chart' }

export const orbitAssets = { ring: searchRing, dashedRing: searchRing1, dot: searchDot }

export const emptyIllustrations = {
  products: { kind: 'rows', icon: searchPackage },
  movements: { kind: 'rows', icon: movementsSwitchvertical02 },
  orders: { kind: 'rows', icon: ordersReceipt },
  suppliers: { kind: 'rows', icon: suppliersBuilding07 },
  shipments: { kind: 'orbit', icon: shipmentsTruck01, satellites: [
    [searchPackage, 42, -16, 0.55],
    [shipmentsMap01, 97.16, 24.08, 0.8],
    [shipmentsRoute, 76.09, 88.92, 0.9],
    [shipmentsMarkerpin01, 7.91, 88.92, 0.6],
    [shipmentsClock, -13.16, 24.08, 0.4],
  ] },
  search: { kind: 'orbit', icon: searchSearchmd, satellites: [
    [searchPackage, 42, -16, 0.55],
    [searchGrid01, 92.23, 13, 0.8],
    [searchTruck01, 92.23, 71, 0.9],
    [searchFile04, 42, 100, 0.6],
    [searchTag01, -8.23, 71, 0.4],
    [searchUsers01, -8.23, 13, 0.35],
  ] },
  notifications: { kind: 'orbit', icon: notificationsBell01, satellites: [
    [notificationsPackagecheck, 42, -16, 0.55],
    [searchTruck01, 100, 42, 0.8],
    [notificationsAlerttriangle, 42, 100, 0.9],
    [notificationsCheckcircle, -16, 42, 0.6],
  ] },
  messages: { kind: 'orbit', icon: messagesMessagesquare01, satellites: [
    [searchUsers01, 42, -16, 0.55],
    [messagesMessagechatcircle, 100, 42, 0.8],
    [messagesAtsign, 42, 100, 0.9],
    [messagesSend01, -16, 42, 0.6],
  ] },
  'all-good': { kind: 'orbit', icon: allGoodPackagecheck, satellites: [
    [searchPackage, 42, -16, 0.55],
    [allGoodTrendup01, 100, 42, 0.8],
    [allGoodCheckcircle, 42, 100, 0.9],
    [allGoodLayersthree01, -16, 42, 0.6],
  ] },
  shelves: { kind: 'orbit', icon: shelvesLayersthree01, satellites: [
    [searchPackage, 42, -16, 0.55],
    [searchGrid01, 100, 42, 0.8],
    [shelvesHome02, 42, 100, 0.9],
    [binsPlus, -16, 42, 0.6],
  ] },
  bins: { kind: 'bins', icon: binsPlus },
  chart: { kind: 'chart' },
  reports: { kind: 'reports', icon: reportsBarchart10 },
  error: { kind: 'orbit', icon: errorAlertcircle, satellites: [
    [errorCloudoff, 42, -16, 0.55],
    [errorRefreshcw01, 100, 42, 0.8],
    [errorWifioff, 42, 100, 0.9],
    [searchFile04, -16, 42, 0.6],
  ] },
} satisfies Record<string, Illustration>

export type EmptyIllustrationType = keyof typeof emptyIllustrations
export type EmptyIllustrationDesign = Illustration
