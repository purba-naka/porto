export type Pose = "idle" | "wave" | "jump" | "walk";

export type DrawOpts = {
  pose: Pose;
  walkStep: number;
  blink: boolean;
  wf: number;
  breathe: boolean;
  flip: boolean;
};

export const SPRITE_W = 36;
export const SPRITE_H = 56;

const PAL: Record<string, string | null> = {".":null,"O":"#0b0d14","H":"#151822","h":"#2d3345","u":"#454e66","S":"#c98c5b","l":"#dfa574","s":"#a66c41","d":"#784928","G":"#232733","g":"#e2f1ff","W":"#ffffff","E":"#14161f","B":"#141926","b":"#232c42","Y":"#e0ae5c","y":"#a87634","C":"#f6dfa4","M":"#524e4b","m":"#736c63","P":"#151720","p":"#282c3a","K":"#1e212b","k":"#3d4354"};
const HEAD: string[] = [".......OOOOOO.........",".....OOHHhhHHOO.......","....OHHHhhHHHHHOO.....","...OHHhhHHHHhhHHHO....","..OHHHhHHHHHHhHHHHO...","..OHHHOOHHHOOHHHHHO...","..OHHOlSSSSlOOHHHHO...","..OHHOSlSSlSSOHHHHO...","..OHHOOOSSOOOHHHHHO...","..OHOsGGGGSSGGGGsHO...",".OsOGgEEGGGGgEEGGsO...",".OsOGWSGGSSGGWSGGsO...","..OsGGGGSsdSGGGGsO....","..OHsSSlSSSSlSSsHO....","..OHOsSSddddSSsOHO....","...OOOsSSSSSSsOOO.....","......OsSSSSsO........",".......OssssO.........",".......OSSSSO.........","......ObSSSSbO........"];
const TORSO: string[] = [".....ObbSSSSbbO.......","....OBbBbSSbBbBO......","...OBBYBBbbBBYBBO.....","..OBBCYBBbBBBYCBBO....","..OBByCBBbBBBCyBBO....","..OBBYyBBbBBByYBBO....","..OBBBYBBbBBBYBBBO....","..OBByyBBbBBByyBBO....","..OBBByYBbBBYyBBBO....","..OBBCYBBbBBBYCBBO....","..OBByCBBbBBBCyBBO....","..OBBYYBBbBBBYyBBO....","..OBBYyBBbBBBCYBBO....","..OBBCYBBbBBByCBBO....","..OBBMyBBbBBByMBBO....","..OBMMYBBbBBBYMMBO....","..OBmMMyBbBByMMmBO....","..OBMMCYBbBBYCMMBO....","..OBBmMMBbBBMMmBBO....","..OBBMMBBbBBBMMBBO....","..OBByBBBBBBBBByBO....","..OBBBYBBbBBBYBBBO....","...OOOOOOOOOOOOOO....."];

export function drawSprite(ctx: CanvasRenderingContext2D, opts: DrawOpts) {
    ctx.clearRect(0, 0, 36, 56);
    function px(cx: number, cy: number, k: string) {
      const col = PAL[k]; if (!col) return;
      const rx = Math.round(cx), ry = Math.round(cy);
      if (rx < 0 || rx >= 36 || ry < 0 || ry >= 56) return;
      ctx.fillStyle = col;
      ctx.fillRect(opts.flip ? 35 - rx : rx, ry, 1, 1);
    }
    function rect(cx: number, cy: number, w: number, h: number, k: string) {
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) px(cx + dx, cy + dy, k);
    }
    function stamp(map: string[], ox: number, oy: number) {
      for (let r = 0; r < map.length; r++) {
        for (let c = 0; c < map[r].length; c++) {
          if (map[r][c] !== '.') px(ox + c, oy + r, map[r][c]);
        }
      }
    }

    const p = opts.pose, st = opts.walkStep;
    const bob = (p === 'idle' && opts.breathe) ? 1 : (p === 'walk' && (st === 1 || st === 3) ? -1 : 0);

    if (p === 'jump') {
      rect(10,42,16,3,'P'); rect(10,42,1,3,'O'); rect(25,42,1,3,'O');
      rect(10,45,6,4,'P'); rect(9,45,1,4,'O'); rect(16,45,1,4,'O'); rect(9,49,7,2,'K'); rect(9,51,7,1,'k');
      rect(20,45,6,4,'P'); rect(19,45,1,4,'O'); rect(26,45,1,4,'O'); rect(20,49,7,2,'K'); rect(20,51,7,1,'k');
    } else if (p === 'walk') {
      rect(11,42+bob,14,3,'P');
      if (st === 0) {
        rect(9,45,6,6,'P'); rect(8,45,1,6,'O'); rect(15,45,1,6,'O'); rect(7,51,8,2,'K'); rect(7,53,8,1,'k');
        rect(21,45,6,6,'P'); rect(20,45,1,6,'O'); rect(27,45,1,6,'O'); rect(21,51,8,2,'K'); rect(21,53,8,1,'k');
      } else if (st === 2) {
        rect(11,45,6,6,'P'); rect(10,45,1,6,'O'); rect(17,45,1,6,'O'); rect(10,51,7,2,'K'); rect(10,53,7,1,'k');
        rect(19,45,6,6,'P'); rect(18,45,1,6,'O'); rect(25,45,1,6,'O'); rect(19,51,8,2,'K'); rect(19,53,8,1,'k');
      } else {
        rect(12,44,5,8,'P'); rect(11,44,1,8,'O'); rect(17,44,1,8,'O'); rect(11,52,6,2,'K'); rect(11,54,6,1,'k');
        rect(19,44,5,8,'P'); rect(18,44,1,8,'O'); rect(24,44,1,8,'O'); rect(19,52,6,2,'K'); rect(19,54,6,1,'k');
      }
      const sw = st === 0 ? 1 : st === 2 ? -1 : 0;
      const rx = 25 + (sw > 0 ? 1 : 0);
      rect(rx,22+bob,4,9,'B'); rect(rx+4,22+bob,1,9,'O'); rect(rx,29+bob,4,2,'M');
      rect(rx+1,31+bob,3,7,'S'); rect(rx+4,31+bob,1,7,'O');
    } else {
      rect(10,42,16,3,'P'); rect(9,42,1,3,'O'); rect(26,42,1,3,'O');
      rect(10,45,6,7,'P'); rect(11,45,1,7,'p'); rect(9,45,1,7,'O'); rect(16,45,1,7,'O'); rect(9,52,7,2,'K'); rect(9,54,7,1,'k');
      rect(20,45,6,7,'P'); rect(24,45,1,7,'p'); rect(19,45,1,7,'O'); rect(26,45,1,7,'O'); rect(20,52,7,2,'K'); rect(20,54,7,1,'k');
    }

    stamp(TORSO, 7, 20 + bob);

    if (p === 'idle') {
      rect(6,22+bob,4,9,'B'); rect(5,23+bob,1,8,'O'); px(7,24+bob,'Y'); px(8,25+bob,'C');
      rect(5,30+bob,5,2,'M'); px(5,30+bob,'O'); px(5,31+bob,'O');
      rect(6,32+bob,3,6,'S'); rect(5,32+bob,1,6,'O'); rect(7,38+bob,3,3,'S'); rect(6,38+bob,1,3,'O'); rect(8,41+bob,3,2,'s');

      rect(26,22+bob,4,9,'B'); rect(30,23+bob,1,8,'O'); px(28,24+bob,'Y'); px(27,25+bob,'C');
      rect(26,30+bob,5,2,'M'); px(30,30+bob,'O'); px(30,31+bob,'O');
      rect(27,32+bob,3,6,'S'); rect(30,32+bob,1,6,'O'); rect(26,38+bob,3,3,'S'); rect(29,38+bob,1,3,'O'); rect(25,41+bob,3,2,'s');
    } else if (p === 'wave') {
      rect(6,22+bob,4,9,'B'); rect(5,23+bob,1,8,'O'); rect(5,30+bob,5,2,'M');
      rect(6,32+bob,3,6,'S'); rect(5,32+bob,1,6,'O'); rect(7,38+bob,3,3,'S'); rect(8,41+bob,3,2,'s');
      rect(26,21+bob,5,4,'B'); rect(26,20+bob,5,1,'O'); rect(29,21+bob,2,4,'M');
      const wx = opts.wf === 0 ? 30 : 28;
      rect(wx,14+bob,3,8,'S'); rect(wx-1,14+bob,1,7,'O'); rect(wx+3,14+bob,1,8,'O');
      rect(wx-1,11+bob,5,3,'S'); rect(wx,10+bob,3,1,'l');
    } else if (p === 'jump') {
      rect(4,21,5,6,'B'); rect(3,21,1,6,'O'); rect(4,26,4,2,'M'); rect(3,28,3,6,'S'); rect(2,28,1,6,'O');
      rect(27,21,5,6,'B'); rect(32,21,1,6,'O'); rect(28,26,4,2,'M'); rect(30,28,3,6,'S'); rect(33,28,1,6,'O');
    } else if (p === 'walk') {
      const lx = 6 + (st === 0 ? -1 : st === 2 ? 1 : 0);
      rect(lx,22+bob,4,9,'B'); rect(lx-1,22+bob,1,9,'O'); rect(lx,29+bob,4,2,'M');
      rect(lx,31+bob,3,8,'S'); rect(lx-1,31+bob,1,8,'O'); rect(lx+3,31+bob,1,8,'O');
    }

    const h = HEAD.slice();
    if (opts.blink) {
      h[10] = '.OsOGGGSGGGGGGSGGsO...';
      h[11] = '.OsOGddGGSSGGddGGsO...';
    }
    if (p === 'wave' || p === 'jump') {
      h[14] = '..OHOsSdWWWWdSsOHO....';
    }
    stamp(h, 7, 1 + bob);
}
