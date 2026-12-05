(function (global) {
  'use strict';

  const T = 36; // Base checkered tile size in pixels

  // Grid helpers: convert tile units to pixels cleanly
  const rect = (col, row, wCols, hRows, kind = 'checker') => ({
    x: col * T,
    y: row * T,
    w: wCols * T,
    h: hRows * T,
    kind,
  });

  const mPlat = (col, row, wCols, hRows, dxCols, dyRows, speed = 1.4, phase = 0) => ({
    x: col * T,
    y: row * T,
    w: wCols * T,
    h: hRows * T,
    dx: dxCols * T,
    dy: dyRows * T,
    speed,
    phase,
  });

  // Floor spike sitting on top of row `row` (extends upward 30px from row*T)
  const spikeFloor = (col, row, count = 2) => ({
    x: col * T,
    y: row * T - 32,
    count,
    dir: 'up',
  });

  // Ceiling spike hanging below row `row`
  const spikeCeil = (col, row, count = 2) => ({
    x: col * T,
    y: row * T,
    count,
    dir: 'down',
  });

  const ring = (col, row) => ({
    x: col * T + T * 0.5,
    y: row * T + T * 0.5,
  });

  const spring = (col, row, power = 1) => ({
    x: col * T + 4,
    y: row * T - 14,
    w: T * 1.5 - 8,
    h: 14,
    power,
  });

  const water = (col, row, wCols, hRows) => ({
    x: col * T,
    y: row * T,
    w: wCols * T,
    h: hRows * T,
  });

  const checkpoint = (col, row) => ({
    x: col * T + T * 0.5,
    y: row * T,
  });

  const formPad = (col, row, form) => ({
    x: col * T + T * 0.5,
    y: row * T,
    form,
  });

  const patrol = (col, row, dxCols, dyRows, speed = 1.8, r = 16, phase = 0) => ({
    x: col * T + T * 0.5,
    y: row * T + T * 0.5,
    dx: dxCols * T,
    dy: dyRows * T,
    speed,
    r,
    phase,
  });

  const portalOn = (col, floorRow) => ({
    x: col * T,
    y: floorRow * T - 136,
    w: 68,
    h: 136,
  });

  const BOUNCE_LEVELS = [
    // =========================================================================
    // STAGE 01: Sunny Plains (EASY, 6 rings)
    // =========================================================================
    {
      id: 1,
      code: 'STAGE 01',
      sector: 'MAP SECTOR 01',
      name: 'Sunny Plains',
      difficulty: 'EASY',
      description: 'Clear the checkered meadow gaps, collect all six golden rings, and unlock the exit tower.',
      worldWidth: 50 * T,
      worldHeight: 15 * T,
      spawn: { x: 2.5 * T, y: 11.5 * T, form: 'rubber' },
      parTime: 45,
      platforms: [
        rect(0, 13, 14, 2),
        rect(17, 13, 13, 2),
        rect(33, 13, 17, 2),
        // Elevated stepping platforms
        rect(5, 9.5, 4, 1),
        rect(12, 7.5, 5, 1),
        rect(20, 9.5, 4, 1),
        rect(27, 7.5, 5, 1),
        rect(37, 9.5, 4, 1),
      ],
      movingPlatforms: [],
      spikes: [
        spikeFloor(21, 13, 3),
        spikeFloor(39, 13, 3),
      ],
      patrols: [],
      water: [],
      springs: [],
      formPads: [],
      checkpoints: [checkpoint(26, 13)],
      rings: [
        ring(6.5, 8),
        ring(14, 6),
        ring(15, 11.5),
        ring(21.5, 8),
        ring(29, 6),
        ring(38.5, 8),
      ],
      portal: portalOn(46.5, 13),
    },

    // =========================================================================
    // STAGE 02: Spike Canyon (EASY, 8 rings)
    // =========================================================================
    {
      id: 2,
      code: 'STAGE 02',
      sector: 'MAP SECTOR 02',
      name: 'Spike Canyon',
      difficulty: 'EASY',
      description: 'Time your bounces over metallic canyon spikes and ride elevated bridges to all eight rings.',
      worldWidth: 58 * T,
      worldHeight: 15 * T,
      spawn: { x: 2.5 * T, y: 11.5 * T, form: 'rubber' },
      parTime: 55,
      platforms: [
        rect(0, 13, 10, 2),
        rect(12, 11, 5, 4),
        rect(19, 13, 12, 2),
        rect(33, 11, 6, 4),
        rect(41, 13, 17, 2),
        // High platforms
        rect(7, 8, 4, 1),
        rect(15, 6.5, 5, 1),
        rect(24, 8.5, 5, 1),
        rect(34, 7.5, 5, 1),
        rect(44, 9, 4, 1),
      ],
      movingPlatforms: [],
      spikes: [
        spikeFloor(6, 13, 2),
        spikeFloor(20, 13, 3),
        spikeFloor(27, 13, 3),
        spikeFloor(35, 11, 2),
        spikeFloor(45, 13, 4),
      ],
      patrols: [],
      water: [],
      springs: [spring(42, 13, 1.0)],
      formPads: [],
      checkpoints: [checkpoint(24.5, 13), checkpoint(41.5, 13)],
      rings: [
        ring(8.5, 6.5),
        ring(13.5, 9.5),
        ring(17, 5),
        ring(21, 10.5),
        ring(26, 7),
        ring(36, 6),
        ring(45.5, 7.5),
        ring(49, 11.5),
      ],
      portal: portalOn(54.5, 13),
    },

    // =========================================================================
    // STAGE 03: Aqueduct Basin (MEDIUM, 8 rings)
    // =========================================================================
    {
      id: 3,
      code: 'STAGE 03',
      sector: 'MAP SECTOR 03',
      name: 'Aqueduct Basin',
      difficulty: 'MEDIUM',
      description: 'Use Beach Ball buoyancy to float across deep aqueduct pools, and Rubber Density to dive for sunken rings.',
      worldWidth: 62 * T,
      worldHeight: 16 * T,
      spawn: { x: 2.5 * T, y: 9.5 * T, form: 'rubber' },
      parTime: 65,
      platforms: [
        rect(0, 11, 9, 5),
        // Pool 1 floor
        rect(9, 14.5, 13, 1.5),
        // Mid island
        rect(22, 11, 8, 5),
        // Pool 2 floor
        rect(30, 14.5, 15, 1.5),
        // End plateau
        rect(45, 11, 17, 5),
        // Overhead arches & platforms
        rect(12, 7.5, 5, 1),
        rect(34, 7.5, 6, 1),
        rect(49, 8, 5, 1),
      ],
      movingPlatforms: [],
      spikes: [
        spikeFloor(25, 11, 2),
        spikeFloor(48, 11, 2),
      ],
      patrols: [],
      water: [
        water(9, 11.2, 13, 3.3),
        water(30, 11.2, 15, 3.3),
      ],
      springs: [],
      formPads: [
        formPad(7.5, 11, 'beach'),
        formPad(23.5, 11, 'rubber'),
        formPad(28.5, 11, 'beach'),
        formPad(46, 11, 'rubber'),
      ],
      checkpoints: [checkpoint(22.8, 11), checkpoint(45.5, 11)],
      rings: [
        ring(11, 13),
        ring(14, 6),
        ring(18, 10),
        ring(26, 9),
        ring(33, 13),
        ring(36.5, 6),
        ring(41, 13),
        ring(51, 6.5),
      ],
      portal: portalOn(58, 11),
    },

    // =========================================================================
    // STAGE 04: Piston Foundry (MEDIUM, 8 rings)
    // =========================================================================
    {
      id: 4,
      code: 'STAGE 04',
      sector: 'MAP SECTOR 04',
      name: 'Piston Foundry',
      difficulty: 'MEDIUM',
      description: 'Ride oscillating foundry pistons and spring pads across molten-hot spike pits.',
      worldWidth: 64 * T,
      worldHeight: 16 * T,
      spawn: { x: 2.5 * T, y: 11.5 * T, form: 'rubber' },
      parTime: 65,
      platforms: [
        rect(0, 13, 8, 3),
        rect(17, 13, 6, 3),
        rect(33, 12, 7, 4),
        rect(51, 13, 13, 3),
        // Upper foundry catwalks
        rect(10, 8, 5, 1),
        rect(25, 7, 5, 1),
        rect(42, 7.5, 6, 1),
      ],
      movingPlatforms: [
        mPlat(9, 12, 4, 1, 3, 0, 1.5, 0),
        mPlat(24, 12, 4, 1, 0, -3.5, 1.7, 0.8),
        mPlat(41, 12, 4, 1, 4.5, 0, 1.8, 1.6),
      ],
      spikes: [
        spikeFloor(19, 13, 2),
        spikeFloor(35, 12, 3),
        spikeFloor(54, 13, 3),
      ],
      patrols: [
        patrol(27, 5.5, 0, 0, 0, 15, 0),
      ],
      water: [],
      springs: [
        spring(6.5, 13, 1.05),
        spring(21.5, 13, 1.05),
        spring(38.5, 12, 1.05),
      ],
      formPads: [],
      checkpoints: [checkpoint(18, 13), checkpoint(34, 12)],
      rings: [
        ring(11, 10.5),
        ring(12, 6.5),
        ring(20, 10.5),
        ring(27, 5.5),
        ring(27, 9),
        ring(44.5, 6),
        ring(44.5, 10.5),
        ring(55.5, 10.5),
      ],
      portal: portalOn(60, 13),
    },

    // =========================================================================
    // STAGE 05: Bumper Towers (MEDIUM, 8 rings)
    // =========================================================================
    {
      id: 5,
      code: 'STAGE 05',
      sector: 'MAP SECTOR 05',
      name: 'Bumper Towers',
      difficulty: 'MEDIUM',
      description: 'Scale twin vertical bounce towers using high-tension spring pads and alternating ledges.',
      worldWidth: 44 * T,
      worldHeight: 24 * T,
      spawn: { x: 3 * T, y: 20.5 * T, form: 'rubber' },
      parTime: 70,
      platforms: [
        // Ground base
        rect(0, 22, 44, 2),
        // Tower 1 walls & ledges
        rect(0, 4, 2, 18),
        rect(14, 8, 2, 14),
        rect(2, 17.5, 6, 1),
        rect(8, 13.5, 6, 1),
        rect(2, 9.5, 6, 1),
        // Sky bridge connecting Tower 1 -> Tower 2
        rect(14, 7.5, 14, 1),
        // Tower 2 walls & descending/ascending ledges
        rect(28, 7.5, 2, 10),
        rect(42, 4, 2, 18),
        rect(30, 17, 6, 1),
        rect(36, 13, 6, 1),
        rect(30, 9, 6, 1),
        rect(18, 17.5, 8, 1),
      ],
      movingPlatforms: [
        mPlat(17, 12.5, 4, 1, 5, 0, 1.5, 0),
      ],
      spikes: [
        spikeFloor(18, 22, 6),
        spikeFloor(20, 7.5, 3),
        spikeFloor(32, 22, 4),
      ],
      patrols: [],
      water: [],
      springs: [
        spring(11, 22, 1.15),
        spring(4, 17.5, 1.1),
        spring(10.5, 13.5, 1.15),
        spring(38, 22, 1.2),
        spring(32, 17, 1.1),
        spring(38, 13, 1.1),
      ],
      formPads: [],
      checkpoints: [checkpoint(16, 7.5), checkpoint(30, 22)],
      rings: [
        ring(5, 16),
        ring(11, 12),
        ring(5, 8),
        ring(21, 5.5),
        ring(21, 11),
        ring(33, 15.5),
        ring(39, 11.5),
        ring(33, 7.5),
      ],
      portal: portalOn(38.5, 22),
    },

    // =========================================================================
    // STAGE 06: Cloudline Vault (MEDIUM, 8 rings)
    // =========================================================================
    {
      id: 6,
      code: 'STAGE 06',
      sector: 'MAP SECTOR 06',
      name: 'Cloudline Vault',
      difficulty: 'MEDIUM',
      description: 'Leap across sky-high floating platforms and inflated air drifts above the open clouds.',
      worldWidth: 66 * T,
      worldHeight: 16 * T,
      spawn: { x: 2.5 * T, y: 10.5 * T, form: 'beach' },
      parTime: 65,
      platforms: [
        rect(0, 12, 8, 2),
        rect(11, 10, 5, 1),
        rect(25, 9, 6, 1),
        rect(40, 10.5, 6, 1),
        rect(54, 11, 12, 3),
        // High bonus shelves
        rect(18, 5.5, 4, 1),
        rect(33, 5.5, 4, 1),
        rect(48, 6.5, 4, 1),
      ],
      movingPlatforms: [
        mPlat(17, 10.5, 4, 1, 4, -1.5, 1.5, 0),
        mPlat(32, 9.5, 4, 1, 4, 1.5, 1.6, 1.1),
        mPlat(47, 11, 4, 1, 3.5, 0, 1.8, 0.5),
      ],
      spikes: [
        spikeFloor(27, 9, 2),
        spikeFloor(42, 10.5, 2),
        spikeFloor(57, 11, 2),
      ],
      patrols: [
        patrol(20, 7.5, 3, 0, 1.6, 14, 0),
        patrol(49, 8.5, 0, 2, 1.7, 14, 1),
      ],
      water: [],
      springs: [
        spring(14, 10, 1.05),
        spring(29, 9, 1.05),
      ],
      formPads: [
        formPad(6.5, 12, 'beach'),
        formPad(55, 11, 'rubber'),
      ],
      checkpoints: [checkpoint(25.5, 9), checkpoint(40.5, 10.5)],
      rings: [
        ring(13, 8.5),
        ring(19.5, 4),
        ring(20, 9),
        ring(27.5, 7),
        ring(34.5, 4),
        ring(42.5, 8.5),
        ring(49.5, 5),
        ring(58, 9),
      ],
      portal: portalOn(62, 11),
    },

    // =========================================================================
    // STAGE 07: Crimson Shafts (HARD, 8 rings)
    // =========================================================================
    {
      id: 7,
      code: 'STAGE 07',
      sector: 'MAP SECTOR 07',
      name: 'Crimson Shafts',
      difficulty: 'HARD',
      description: 'Thread precision spike corridors, ceiling hazards, and patrolling sentinel spheres.',
      worldWidth: 66 * T,
      worldHeight: 16 * T,
      spawn: { x: 2.5 * T, y: 11.5 * T, form: 'rubber' },
      parTime: 75,
      platforms: [
        rect(0, 13, 12, 3),
        rect(14, 11, 7, 5),
        rect(23, 13, 12, 3),
        rect(37, 10, 8, 6),
        rect(47, 13, 19, 3),
        // Corridor ceilings
        rect(4, 5, 16, 2),
        rect(25, 4, 18, 2),
        rect(49, 5, 10, 2),
        // Mid platforms
        rect(27, 9, 5, 1),
        rect(51, 9.5, 5, 1),
      ],
      movingPlatforms: [],
      spikes: [
        spikeFloor(7, 13, 3),
        spikeCeil(10, 7, 3),
        spikeFloor(16, 11, 2),
        spikeFloor(26, 13, 3),
        spikeFloor(31, 13, 3),
        spikeCeil(33, 6, 3),
        spikeFloor(40, 10, 2),
        spikeFloor(51, 13, 4),
      ],
      patrols: [
        patrol(17, 8.5, 4, 0, 2.1, 15, 0),
        patrol(29, 7, 0, 3, 2.0, 15, 1.2),
        patrol(53, 7.5, 4, 0, 2.2, 15, 0.6),
      ],
      water: [],
      springs: [
        spring(24, 13, 1.0),
        spring(48, 13, 1.05),
      ],
      formPads: [],
      checkpoints: [checkpoint(23.5, 13), checkpoint(47.5, 13)],
      rings: [
        ring(8.5, 10.5),
        ring(17, 9.5),
        ring(29.5, 7.5),
        ring(29.5, 11),
        ring(41, 8),
        ring(53.5, 8),
        ring(53.5, 11.5),
        ring(60, 11.5),
      ],
      portal: portalOn(62.5, 13),
    },

    // =========================================================================
    // STAGE 08: Tidal Locks (HARD, 8 rings)
    // =========================================================================
    {
      id: 8,
      code: 'STAGE 08',
      sector: 'MAP SECTOR 08',
      name: 'Tidal Locks',
      difficulty: 'HARD',
      description: 'Alternate between Rubber Density and Beach Ball buoyancy across flooded lock chambers.',
      worldWidth: 68 * T,
      worldHeight: 17 * T,
      spawn: { x: 2.5 * T, y: 8.5 * T, form: 'rubber' },
      parTime: 80,
      platforms: [
        rect(0, 10, 8, 7),
        // Flooded lock 1
        rect(8, 15.5, 16, 1.5),
        // Dividing wall with narrow 1.8-tile underwater pass & top pass
        rect(14, 7, 3, 5.5),
        // Mid dock
        rect(24, 10, 8, 7),
        // Flooded lock 2
        rect(32, 15.5, 18, 1.5),
        rect(40, 8.5, 3, 4.5),
        // Final dock
        rect(50, 10, 18, 7),
        // Upper walkways
        rect(18, 6.5, 4, 1),
        rect(34, 6, 5, 1),
        rect(54, 6.5, 5, 1),
      ],
      movingPlatforms: [
        mPlat(44, 10, 4, 1, 0, -3, 1.8, 0),
      ],
      spikes: [
        spikeFloor(11, 15.5, 2),
        spikeFloor(27, 10, 2),
        spikeFloor(36, 15.5, 3),
        spikeFloor(54, 10, 3),
      ],
      patrols: [
        patrol(42, 6, 3, 0, 1.8, 14, 0),
      ],
      water: [
        water(8, 10.5, 16, 5),
        water(32, 10.5, 18, 5),
      ],
      springs: [
        spring(52, 10, 1.05),
      ],
      formPads: [
        formPad(6.5, 10, 'rubber'),
        formPad(25, 10, 'beach'),
        formPad(30.5, 10, 'rubber'),
        formPad(51, 10, 'beach'),
      ],
      checkpoints: [checkpoint(24.5, 10), checkpoint(50.5, 10)],
      rings: [
        ring(15.5, 14),
        ring(20, 5),
        ring(20.5, 12),
        ring(36.5, 4.5),
        ring(41.5, 14),
        ring(46, 8),
        ring(56.5, 5),
        ring(60, 8.5),
      ],
      portal: portalOn(64, 10),
    },

    // =========================================================================
    // STAGE 09: Magnet Ridge (HARD, 8 rings)
    // =========================================================================
    {
      id: 9,
      code: 'STAGE 09',
      sector: 'MAP SECTOR 09',
      name: 'Magnet Ridge',
      difficulty: 'HARD',
      description: 'Chain spring launches and high-speed ridge crossings while dodging sweeping patrols.',
      worldWidth: 70 * T,
      worldHeight: 18 * T,
      spawn: { x: 2.5 * T, y: 13.5 * T, form: 'rubber' },
      parTime: 80,
      platforms: [
        rect(0, 15, 9, 3),
        rect(12, 12, 6, 1.5),
        rect(21, 9, 6, 1.5),
        rect(30, 14, 8, 4),
        rect(41, 11, 6, 1.5),
        rect(50, 8, 6, 1.5),
        rect(59, 13, 11, 5),
        // Lower safety/challenge ledges
        rect(18, 15, 7, 3),
        rect(45, 15, 8, 3),
      ],
      movingPlatforms: [
        mPlat(24, 12.5, 4, 1, 3.5, 0, 2.0, 0),
        mPlat(54, 11.5, 4, 1, 0, -3.5, 2.0, 1.0),
      ],
      spikes: [
        spikeFloor(14, 12, 2),
        spikeFloor(20, 15, 3),
        spikeFloor(33, 14, 3),
        spikeFloor(47, 15, 4),
        spikeFloor(62, 13, 3),
      ],
      patrols: [
        patrol(15, 9.5, 4, 0, 2.2, 15, 0),
        patrol(34, 10, 0, 3, 2.2, 15, 0.5),
        patrol(44, 8.5, 4, 0, 2.3, 15, 1.2),
        patrol(53, 5.5, 3, 0, 2.1, 15, 0),
      ],
      water: [],
      springs: [
        spring(7.5, 15, 1.1),
        spring(16.5, 12, 1.05),
        spring(36.5, 14, 1.1),
        spring(45.5, 11, 1.1),
      ],
      formPads: [],
      checkpoints: [checkpoint(31, 14), checkpoint(59.5, 13)],
      rings: [
        ring(15, 10.5),
        ring(24, 7.5),
        ring(21.5, 13),
        ring(34.5, 12),
        ring(44, 9.5),
        ring(49, 13),
        ring(53, 6.5),
        ring(63.5, 11),
      ],
      portal: portalOn(66.5, 13),
    },

    // =========================================================================
    // STAGE 10: Iron Citadel (EXPERT, 10 rings)
    // =========================================================================
    {
      id: 10,
      code: 'STAGE 10',
      sector: 'MAP SECTOR 10',
      name: 'Iron Citadel',
      difficulty: 'EXPERT',
      description: 'Infiltrate the multi-tier fortress with tight patrol timings, flooded moats, and ten citadel rings.',
      worldWidth: 74 * T,
      worldHeight: 18 * T,
      spawn: { x: 2.5 * T, y: 12.5 * T, form: 'rubber' },
      parTime: 95,
      platforms: [
        rect(0, 14, 9, 4),
        rect(9, 16.5, 12, 1.5), // moat 1 floor
        rect(21, 12, 8, 6),
        rect(31, 9, 7, 1.5),
        rect(40, 13, 8, 5),
        rect(48, 16.5, 11, 1.5), // moat 2 floor
        rect(59, 12, 15, 6),
        // Upper battlements
        rect(12, 7.5, 6, 1),
        rect(23, 6.5, 5, 1),
        rect(51, 7.5, 6, 1),
      ],
      movingPlatforms: [
        mPlat(15, 11, 4, 1, 4, 0, 2.0, 0),
        mPlat(38, 10.5, 4, 1, 0, -3.5, 2.1, 0.9),
      ],
      spikes: [
        spikeFloor(6, 14, 2),
        spikeFloor(24, 12, 3),
        spikeFloor(33, 9, 3),
        spikeFloor(43, 13, 3),
        spikeFloor(62, 12, 3),
      ],
      patrols: [
        patrol(15, 5.5, 4, 0, 2.4, 15, 0),
        patrol(34.5, 6.5, 3.5, 0, 2.4, 15, 1.0),
        patrol(54, 5.5, 4, 0, 2.5, 15, 0.4),
        patrol(64, 9, 3, 0, 2.3, 15, 1.5),
      ],
      water: [
        water(9, 12.5, 12, 4),
        water(48, 12.5, 11, 4),
      ],
      springs: [
        spring(27.5, 12, 1.1),
        spring(46.5, 13, 1.1),
      ],
      formPads: [
        formPad(4.5, 14, 'beach'),
        formPad(22, 12, 'rubber'),
        formPad(41, 13, 'beach'),
        formPad(60, 12, 'rubber'),
      ],
      checkpoints: [checkpoint(21.5, 12), checkpoint(40.5, 13), checkpoint(59.5, 12)],
      rings: [
        ring(12, 14.5),
        ring(15, 6),
        ring(18, 14.5),
        ring(25.5, 5),
        ring(25.5, 10),
        ring(34.5, 7.5),
        ring(44.5, 11),
        ring(54, 6),
        ring(54, 14.5),
        ring(64, 10),
      ],
      portal: portalOn(70, 12),
    },

    // =========================================================================
    // STAGE 11: Legend Spire (MASTER, 12 rings)
    // =========================================================================
    {
      id: 11,
      code: 'STAGE 11 • FINALE',
      sector: 'MAP SECTOR 11',
      name: 'Legend Spire',
      difficulty: 'MASTER',
      description: 'The Nokia Legend Hall finale: master water locks, vertical spring shafts, moving pistons, and twelve golden rings.',
      worldWidth: 68 * T,
      worldHeight: 24 * T,
      spawn: { x: 2.5 * T, y: 19.5 * T, form: 'rubber' },
      parTime: 115,
      platforms: [
        // Lower basin
        rect(0, 21, 10, 3),
        rect(10, 22.5, 14, 1.5), // water floor
        rect(24, 19, 8, 5),
        // Spire vertical climb
        rect(34, 16, 6, 1.5),
        rect(24, 12.5, 7, 1.5),
        rect(34, 9, 8, 1.5),
        // High sky run to finale
        rect(45, 9, 7, 1.5),
        rect(55, 11, 13, 13),
        // Lower bonus bridge
        rect(13, 15, 6, 1),
        rect(47, 5, 5, 1),
      ],
      movingPlatforms: [
        mPlat(16, 18.5, 4, 1, 4, 0, 2.0, 0),
        mPlat(41, 11.5, 4, 1, 0, -4, 2.1, 0.6),
        mPlat(51, 10, 4, 1, 3, 0, 2.2, 1.2),
      ],
      spikes: [
        spikeFloor(6, 21, 2),
        spikeFloor(27, 19, 3),
        spikeFloor(36, 16, 2),
        spikeFloor(26, 12.5, 2),
        spikeFloor(37, 9, 3),
        spikeFloor(48, 9, 2),
        spikeFloor(58, 11, 3),
      ],
      patrols: [
        patrol(16, 13.5, 3, 0, 2.3, 15, 0),
        patrol(28, 10.5, 3, 0, 2.4, 15, 0.7),
        patrol(38, 6.5, 4, 0, 2.5, 15, 1.4),
        patrol(49.5, 3.5, 3, 0, 2.5, 15, 0.2),
        patrol(60, 8.5, 3, 0, 2.4, 15, 1.0),
      ],
      water: [
        water(10, 19, 14, 3.5),
      ],
      springs: [
        spring(25, 19, 1.15),
        spring(38.5, 16, 1.15),
        spring(25, 12.5, 1.15),
        spring(46, 9, 1.1),
      ],
      formPads: [
        formPad(8.5, 21, 'beach'),
        formPad(24.5, 19, 'rubber'),
      ],
      checkpoints: [
        checkpoint(24.8, 19),
        checkpoint(34.8, 9),
        checkpoint(56, 11),
      ],
      rings: [
        ring(13, 20.5),
        ring(16, 13.5),
        ring(20, 20.5),
        ring(28.5, 17),
        ring(37, 14.5),
        ring(27.5, 11),
        ring(38.5, 7.5),
        ring(43, 7.5),
        ring(49.5, 3.5),
        ring(48.5, 7.5),
        ring(59.5, 9),
        ring(62, 9),
      ],
      portal: portalOn(64.5, 11),
    },
  ];

  global.BOUNCE_TILE_SIZE = T;
  global.BOUNCE_LEVELS = BOUNCE_LEVELS;
})(window);
