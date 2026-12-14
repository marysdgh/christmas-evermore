import type { GridPoint } from './isometric';

export type Landmark = {
  id: string;
  title: string;
  subtitle: string;
  tile: GridPoint;
  color: number;
  interactable: boolean;
};

export const landmarks: Landmark[] = [
  { id: 'hearth', title: 'THE HEARTH', subtitle: 'A warm welcome waits inside.', tile: { x: 11, y: 4 }, color: 0xa9574c, interactable: true },
  { id: 'bakery', title: 'CHRISTMAS BAKERY', subtitle: 'The scent of cinnamon drifts through the square.', tile: { x: 4, y: 4 }, color: 0x9b7653, interactable: true },
  { id: 'gifts', title: 'GIFT EMPORIUM', subtitle: 'Little treasures, wrapped with care.', tile: { x: 12, y: 9 }, color: 0x416b55, interactable: true },
  { id: 'workshop', title: 'TOY WORKSHOP', subtitle: 'Something is being made for someone special.', tile: { x: 3, y: 9 }, color: 0x657a83, interactable: true },
];

export const blockedTiles = new Set([
  '11,4', '10,4', '12,4', '11,3', '11,5',
  '4,4', '3,4', '5,4', '4,3', '4,5',
  '12,9', '11,9', '13,9', '12,8', '12,10',
  '3,9', '2,9', '4,9', '3,8', '3,10',
  '0,0', '1,0', '0,1', '15,0', '15,1', '14,0',
]);
