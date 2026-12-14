import type { GridPoint } from './isometric';

export type LandmarkKind = 'building' | 'lake' | 'forest' | 'npc';
export type Landmark = {
  id: string;
  title: string;
  subtitle: string;
  tile: GridPoint;
  color: number;
  kind: LandmarkKind;
  interactable: boolean;
};

export const landmarks: Landmark[] = [
  { id: 'hearth', title: 'THE HEARTH', subtitle: 'A warm welcome waits inside.', tile: { x: 14, y: 7 }, color: 0xa9574c, kind: 'building', interactable: true },
  { id: 'bakery', title: 'CHRISTMAS BAKERY', subtitle: 'The scent of cinnamon drifts through the square.', tile: { x: 7, y: 8 }, color: 0x9b7653, kind: 'building', interactable: true },
  { id: 'gifts', title: 'GIFT EMPORIUM', subtitle: 'Little treasures, wrapped with care.', tile: { x: 16, y: 10 }, color: 0x416b55, kind: 'building', interactable: true },
  { id: 'workshop', title: 'SANTA\'S WORKSHOP', subtitle: 'Toymakers are busy preparing for Christmas.', tile: { x: 7, y: 13 }, color: 0x657a83, kind: 'building', interactable: true },
  { id: 'station', title: 'EVERMORE STATION', subtitle: 'The next train is on its way.', tile: { x: 11, y: 3 }, color: 0x8a6c4f, kind: 'building', interactable: true },
  { id: 'frozen-lake', title: 'FROZEN LAKE', subtitle: 'The ice glimmers beneath the winter sky.', tile: { x: 18, y: 14 }, color: 0x83b8c5, kind: 'lake', interactable: true },
  { id: 'enchanted-forest', title: 'ENCHANTED FOREST', subtitle: 'Tiny lights flicker between the old trees.', tile: { x: 19, y: 5 }, color: 0x416b55, kind: 'forest', interactable: true },
  { id: 'santa-residence', title: 'SANTA\'S RESIDENCE', subtitle: 'A little warmth glows behind the frosted windows.', tile: { x: 19, y: 10 }, color: 0x9d4c43, kind: 'building', interactable: true },
  { id: 'my-home', title: 'MY HOME', subtitle: 'A little place to make your own.', tile: { x: 4, y: 12 }, color: 0x647d86, kind: 'building', interactable: true },
  { id: 'santa', title: 'SANTA CLAUS', subtitle: 'Ho ho ho! Welcome to Evermore, friend.', tile: { x: 20, y: 8 }, color: 0xa9574c, kind: 'npc', interactable: true },
];

export const blockedTiles = new Set([
  '14,7','13,7','15,7','14,6','14,8',
  '7,8','6,8','8,8','7,7','7,9',
  '16,10','15,10','17,10','16,9','16,11',
  '7,13','6,13','8,13','7,12','7,14',
  '11,3','10,3','12,3','11,2','11,4',
  '19,10','18,10','20,10','19,9','19,11',
  '4,12','3,12','5,12','4,13',
  '18,13','17,13','19,13','18,12','18,14','18,15','17,14','19,14',
  '18,4','20,4','18,5','20,5','19,6','20,6',
  '3,10','4,10','3,11','4,11','3,14','4,14','5,14','8,15','9,15','8,16','7,16','9,16',
]);
