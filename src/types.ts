export interface Voxel {
  id: string;
  position: [number, number, number];
  color: string;
}

export function generateVoxelHand(): Voxel[] {
  // Keeping fallback
  return generateLeftReachingHand();
}

export function generateLeftReachingHand(): Voxel[] {
  const voxels: Voxel[] = [];
  let idCounter = 0;
  
  const PURPLE = "#7A288A";
  const PINK = "#FF69B4";
  const GRAY = "#808080";
  const WHITE = "#FFFFFF";

  // Wrist: X goes from -8 to -5, Y goes from 0 to 2
  for (let x = -8; x <= -5; x++) {
    for (let y = 0; y <= 2; y++) {
      for (let z = -1; z <= 1; z++) {
        let color = GRAY;
        if ((x + y + z) % 3 === 0) color = WHITE;
        else if ((x + y) % 2 === 0) color = PURPLE;
        
        voxels.push({
          id: `l-wrist-${idCounter++}`,
          position: [x, y, z],
          color
        });
      }
    }
  }

  // Palm: X goes from -4 to 0, Y goes from -2 to 3
  for (let x = -4; x <= 0; x++) {
    for (let y = -2; y <= 3; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === -4 && (y === -2 || y === 3)) continue;
        if (x === 0 && (y === -2 || y === 3)) continue;

        let color = PURPLE;
        if (Math.abs(y) <= 1 && x >= -3 && x <= -1) {
          color = PINK;
        } else if ((x + y + z) % 4 === 0) {
          color = WHITE;
        } else if (y === -2) {
          color = GRAY;
        }

        voxels.push({
          id: `l-palm-${idCounter++}`,
          position: [x, y, z],
          color
        });
      }
    }
  }

  // Thumb: X = -3 to -1, Y = 2 to 3, Z = 1 to 2
  for (let x = -3; x <= -1; x++) {
    for (let y = 2; y <= 3; y++) {
      for (let z = 1; z <= 2; z++) {
        voxels.push({
          id: `l-thumb-${idCounter++}`,
          position: [x, y, z],
          color: PINK
        });
      }
    }
  }

  // Index Finger: Points strongly to the right (X = 1 to 4) drooping slightly at the tip (Y = 1 to 2)
  // Tip is exactly at [4, 1, 0]
  const indexPoints = [
    { pos: [1, 2, 0], color: PURPLE },
    { pos: [1, 2, -1], color: PURPLE },
    { pos: [2, 2, 0], color: WHITE },
    { pos: [2, 1, 0], color: PURPLE },
    { pos: [3, 1, 0], color: PINK },
    { pos: [4, 1, 0], color: WHITE }, 
  ];
  indexPoints.forEach(p => {
    voxels.push({ id: `l-index-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Middle Finger: slightly drooping downwards (X = 1 to 3, Y = -1 to 1)
  const middlePoints = [
    { pos: [1, 1, 0], color: PURPLE },
    { pos: [2, 0, 0], color: PINK },
    { pos: [3, -1, 0], color: PINK },
  ];
  middlePoints.forEach(p => {
    voxels.push({ id: `l-middle-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Ring Finger: curled further (X = 1 to 2, Y = -2 to 0)
  const ringPoints = [
    { pos: [1, 0, 0], color: GRAY },
    { pos: [2, -1, 0], color: PURPLE },
    { pos: [2, -2, 0], color: PINK },
  ];
  ringPoints.forEach(p => {
    voxels.push({ id: `l-ring-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Pinky: fully curled down (X = 0 to 1, Y = -3 to -1)
  const pinkyPoints = [
    { pos: [0, -1, 0], color: PURPLE },
    { pos: [1, -2, 0], color: GRAY },
    { pos: [1, -3, 0], color: PURPLE },
  ];
  pinkyPoints.forEach(p => {
    voxels.push({ id: `l-pinky-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  return voxels;
}

export function generateRightPointingHand(): Voxel[] {
  const voxels: Voxel[] = [];
  let idCounter = 0;

  const PURPLE = "#7A288A";
  const PINK = "#FF69B4";
  const GRAY = "#808080";
  const WHITE = "#FFFFFF";

  // Wrist: X goes from 5 to 8, Y goes from 0 to 2
  for (let x = 5; x <= 8; x++) {
    for (let y = 0; y <= 2; y++) {
      for (let z = -1; z <= 1; z++) {
        let color = GRAY;
        if ((x + y + z) % 3 === 0) color = WHITE;
        else if ((x + y) % 2 === 0) color = PURPLE;

        voxels.push({
          id: `r-wrist-${idCounter++}`,
          position: [x, y, z],
          color
        });
      }
    }
  }

  // Palm: X goes from 1 to 4, Y goes from -2 to 3
  for (let x = 1; x <= 4; x++) {
    for (let y = -2; y <= 3; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 1 && (y === -2 || y === 3)) continue;
        if (x === 4 && (y === -2 || y === 3)) continue;

        let color = PURPLE;
        if (Math.abs(y) <= 1 && x >= 2 && x <= 4) {
          color = PINK;
        } else if ((x + y + z) % 4 === 0) {
          color = WHITE;
        } else if (y === -2) {
          color = GRAY;
        }

        voxels.push({
          id: `r-palm-${idCounter++}`,
          position: [x, y, z],
          color
        });
      }
    }
  }

  // Thumb: X = 2 to 4, Y = 3 to 4, Z = 1 to 2
  for (let x = 2; x <= 4; x++) {
    for (let y = 3; y <= 4; y++) {
      for (let z = 1; z <= 2; z++) {
        voxels.push({
          id: `r-thumb-${idCounter++}`,
          position: [x, y, z],
          color: PINK
        });
      }
    }
  }

  // God's Index Finger: Points forcefully and straight to the left (X = 0 to -4), Y is constant at 1
  // Tip is exactly at [-4, 1, 0]
  const indexPoints = [
    { pos: [0, 1, 0], color: PURPLE },
    { pos: [0, 1, -1], color: PURPLE },
    { pos: [-1, 1, 0], color: WHITE },
    { pos: [-2, 1, 0], color: PURPLE },
    { pos: [-3, 1, 0], color: PINK },
    { pos: [-4, 1, 0], color: WHITE }, 
  ];
  indexPoints.forEach(p => {
    voxels.push({ id: `r-index-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Middle Finger: slightly curled (X = 0 to 2, Y = -2 to 0)
  const middlePoints = [
    { pos: [0, 0, 0], color: PURPLE },
    { pos: [1, -1, 0], color: PINK },
    { pos: [2, -2, 0], color: PINK },
  ];
  middlePoints.forEach(p => {
    voxels.push({ id: `r-middle-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Ring Finger: curled further (X = 1 to 2, Y = -2 to -1)
  const ringPoints = [
    { pos: [1, -1, 0], color: GRAY },
    { pos: [2, -2, 0], color: PURPLE },
  ];
  ringPoints.forEach(p => {
    voxels.push({ id: `r-ring-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  // Pinky: curled in (X = 2 to 3, Y = -3 to -2)
  const pinkyPoints = [
    { pos: [2, -2, 0], color: PURPLE },
    { pos: [3, -3, 0], color: PURPLE },
  ];
  pinkyPoints.forEach(p => {
    voxels.push({ id: `r-pinky-${idCounter++}`, position: p.pos as [number, number, number], color: p.color });
  });

  return voxels;
}
