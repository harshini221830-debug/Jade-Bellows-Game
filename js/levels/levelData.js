
window.JadeBellows = window.JadeBellows || {};

window.JadeBellows.LEVELS = [
    {
        id: 1,
        name: "Courtyard of First Breath",
        description: "Learn to control the sacred hearths.",
        cols: 12,
        rows: 8,
                grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,0,0,4,5,5,5,5,4,0,0,1],
            [1,0,0,2,5,5,5,5,2,0,0,1],
            [1,0,0,2,5,5,5,5,2,0,0,1],
            [1,0,0,4,5,5,5,5,4,0,0,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 5.5 },
        bladders: [
            { id: "bladder-a", col: 1, row: 3, targets: ["bellows-a"] },
            { id: "bladder-b", col: 10, row: 3, targets: ["bellows-b"] }
        ],
        bellows: [
            { id: "bellows-a", col: 5, row: 4, targets: ["hearth-1"] },
            { id: "bellows-b", col: 6, row: 4, targets: ["hearth-2"] }
        ],
        hearths: [
            { id: "hearth-1", col: 4, row: 1, links: ["hearth-2"] },
            { id: "hearth-2", col: 7, row: 1, links: ["hearth-1"] }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 2.5
    },

    {
        id: 2,
        name: "Terrace of Moving Air",
        description: "Manage three air sources and three sacred hearths.",
        cols: 12,
        rows: 8,
                grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", col: 5, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", col: 10, row: 5, targets: ["bellows-c"] }
        ],
        bellows: [
            { id: "bellows-a", col: 3, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", col: 6, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", col: 9, row: 3, targets: ["hearth-3"] }
        ],
        hearths: [
            { id: "hearth-1", col: 2, row: 1, links: ["hearth-2"] },
            { id: "hearth-2", col: 6, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", col: 10, row: 1, links: ["hearth-2"] }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 3
    },


    // ==========================================
    // LEVEL 3: LOTUS CONDUIT LOOP
    // ==========================================
    {
        id: 3,
        name: "Lotus Conduit Loop",
        description: "Balance three hearths connected in a circular heat network.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 5, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 10, row: 5, targets: ["bellows-c"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 3, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 6, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 8, row: 5, targets: ["hearth-3"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2", "hearth-3"] },
            { id: "hearth-2", label: "H2", col: 6, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", label: "H3", col: 10, row: 1, links: ["hearth-1", "hearth-2"] }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 3.5
    },

    // ==========================================
    // LEVEL 4: SPLIT CANAL BRIDGES
    // ==========================================
    {
        id: 4,
        name: "Split Canal Bridges",
        description: "Navigate the divided garden and balance three cooling hearths.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,2,4,0,0,4,2,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,2,4,0,0,4,2,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 5, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 10, row: 5, targets: ["bellows-c"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 3, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 6, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 9, row: 3, targets: ["hearth-3"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2"], coolingRate: 2.5 },
            { id: "hearth-2", label: "H2", col: 6, row: 1, links: ["hearth-1", "hearth-3"], coolingRate: 2.8 },
            { id: "hearth-3", label: "H3", col: 10, row: 1, links: ["hearth-2"], coolingRate: 2.5 }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 4
    },

    // ==========================================
    // LEVEL 5: TWIN LANTERN CROSSfire
    // ==========================================
    {
        id: 5,
        name: "Twin Lantern Crossfire",
        description: "Manage four air sources while avoiding two rotating lantern beams.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,0,0,0,3,0,0,3,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 4, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 8, row: 6, targets: ["bellows-c"] },
            { id: "bladder-d", label: "Air D", col: 10, row: 5, targets: ["bellows-c"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 3, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 5, row: 4, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 9, row: 3, targets: ["hearth-3"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2"] },
            { id: "hearth-2", label: "H2", col: 6, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", label: "H3", col: 10, row: 1, links: ["hearth-2"] }
        ],
        spotlights: [
            { id: "light-a", col: 4, row: 3, radius: 150, speed: 0.8 },
            { id: "light-b", col: 8, row: 3, radius: 150, speed: -0.9 }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 4
    },

    // ==========================================
    // LEVEL 6: BRITTLE QUARRY STEPS
    // ==========================================
    {
        id: 6,
        name: "Brittle Quarry Steps",
        description: "Control four hearths and use fragile stone weights carefully.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,2,0,0,0,0,2,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 4, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 8, row: 6, targets: ["bellows-c"] },
            { id: "bladder-d", label: "Air D", col: 10, row: 5, targets: ["bellows-d"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 2, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 5, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 7, row: 3, targets: ["hearth-3"] },
            { id: "bellows-d", label: "Node D", col: 9, row: 3, targets: ["hearth-4"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2"] },
            { id: "hearth-2", label: "H2", col: 4, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", label: "H3", col: 7, row: 1, links: ["hearth-2", "hearth-4"] },
            { id: "hearth-4", label: "H4", col: 10, row: 1, links: ["hearth-3"] }
        ],
        counterweights: [
            { id: "weight-a", col: 4, row: 4, durability: 2 },
            { id: "weight-b", col: 8, row: 4, durability: 2 },
            { id: "weight-c", col: 6, row: 5, durability: 2 }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 4.5
    },

    // ==========================================
    // LEVEL 7: ECLIPSE SANCTUARY
    // ==========================================
    {
        id: 7,
        name: "Eclipse Sanctuary",
        description: "Balance four cross-linked hearths under dangerous moving lights.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,3,0,0,0,0,3,0,0,1],
            [1,0,0,0,0,2,2,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 4, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 8, row: 6, targets: ["bellows-c"] },
            { id: "bladder-d", label: "Air D", col: 10, row: 5, targets: ["bellows-d"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 2, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 5, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 7, row: 3, targets: ["hearth-3"] },
            { id: "bellows-d", label: "Node D", col: 9, row: 3, targets: ["hearth-4"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2", "hearth-4"] },
            { id: "hearth-2", label: "H2", col: 4, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", label: "H3", col: 7, row: 1, links: ["hearth-2", "hearth-4"] },
            { id: "hearth-4", label: "H4", col: 10, row: 1, links: ["hearth-1", "hearth-3"] }
        ],
        spotlights: [
            { id: "light-a", col: 3, row: 3, radius: 170, speed: 1.1 },
            { id: "light-b", col: 8, row: 3, radius: 170, speed: -1.2 }
        ],
        counterweights: [
            { id: "weight-a", col: 4, row: 5, durability: 2 },
            { id: "weight-b", col: 8, row: 5, durability: 2 }
        ],
        targetMin: 65,
        targetMax: 85,
        stabilizeSeconds: 5
    },

    // ==========================================
    // LEVEL 8: IMPERIAL SUMMIT FORGE
    // ==========================================
    {
        id: 8,
        name: "Imperial Summit Forge",
        description: "The final test: master four hearths and the complete air network.",
        cols: 12,
        rows: 8,
        grid: [
            [1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,3,0,0,0,0,3,0,0,1],
            [1,0,2,0,0,0,0,0,0,2,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        spawn: { col: 6, row: 6 },
        bladders: [
            { id: "bladder-a", label: "Air A", col: 1, row: 5, targets: ["bellows-a"] },
            { id: "bladder-b", label: "Air B", col: 4, row: 6, targets: ["bellows-b"] },
            { id: "bladder-c", label: "Air C", col: 8, row: 6, targets: ["bellows-c"] },
            { id: "bladder-d", label: "Air D", col: 10, row: 5, targets: ["bellows-d"] }
        ],
        bellows: [
            { id: "bellows-a", label: "Node A", col: 2, row: 3, targets: ["hearth-1"] },
            { id: "bellows-b", label: "Node B", col: 5, row: 3, targets: ["hearth-2"] },
            { id: "bellows-c", label: "Node C", col: 7, row: 3, targets: ["hearth-3"] },
            { id: "bellows-d", label: "Node D", col: 9, row: 3, targets: ["hearth-4"] }
        ],
        hearths: [
            { id: "hearth-1", label: "H1", col: 2, row: 1, links: ["hearth-2", "hearth-4"] },
            { id: "hearth-2", label: "H2", col: 4, row: 1, links: ["hearth-1", "hearth-3"] },
            { id: "hearth-3", label: "H3", col: 7, row: 1, links: ["hearth-2", "hearth-4"] },
            { id: "hearth-4", label: "H4", col: 10, row: 1, links: ["hearth-1", "hearth-3"] }
        ],
        spotlights: [
            { id: "light-a", col: 3, row: 3, radius: 190, speed: 1.3 },
            { id: "light-b", col: 8, row: 3, radius: 190, speed: -1.4 }
        ],
        counterweights: [
            { id: "weight-a", col: 3, row: 5, durability: 2 },
            { id: "weight-b", col: 6, row: 5, durability: 2 },
            { id: "weight-c", col: 9, row: 5, durability: 2 }
        ],
        targetMin: 70,
        targetMax: 85,
        stabilizeSeconds: 5.5
    }
];
