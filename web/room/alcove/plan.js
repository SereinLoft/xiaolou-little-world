import {seatHeight} from '../materials.js';

// Furniture placement in the existing study. Coordinates for events and 2D stay put.
export const tableTop=.64,seat=seatHeight;
export function plan(spots){
  const [x,z]=spots.study.desk;
  return {deskX:x+.10,deskZ:z-.24,seatX:x-.563,seatZ:z-.151,yaw:Math.PI/2};
}
export const mainView=[[10.334,1.42,3.968],[9.44,1.104,1.65],48.3];
export const shelfView=[[10.478,1.465,4.104],[9.751,1.014,1.65],51];
export const pageView=[[8.941,1.618,2.154],[9.171,.681,1.954],39.5];
