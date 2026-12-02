// Atrapa Frutas (px 3): canasta de mimbre, 4 frutas, bomba con mecha, bonus, árbol y nube de fondo.
module.exports = {
  sprites: {
    canasta: `
      .00000000000000000000.
      0NkNkNkNkNkNkNkNkNkNk0
      0nNnNnNnNnNnNnNnNnNnn0
      .0kNkNkNkNkNkNkNkNkN0.
      .0NnNnNnNnNnNnNnNnNn0.
      ..0kNkNkNkNkNkNkNkN0..
      ..0nNnNnNnNnNnNnNnn0..
      ...0kNkNkNkNkNkNkN0...
      ...0nnnnnnnnnnnnnn0...
      ....00000000000000....`,
    fruta: [`
      ....0GG...
      ...0n0G...
      .000n000..
      0RR5RRRR0.
      0R5RRRRr0.
      0RRRRRRr0.
      0RRRRRrr0.
      .0RRRrr0..
      ..0rrr0...
      ...000....`, `
      ....0G....
      ...0nGG...
      ..000000..
      .0OOOOOo0.
      0OO5OOOoo0
      0O5OOOOOo0
      0OOOOOOoo0
      .0OOOooo0.
      ..0oooo0..
      ...0000...`, `
      ....0G....
      ..000n00..
      .0P0PP0P0.
      0PMP0PMP0.
      .0P0PP0P0.
      0PMP0PPp0.
      .0P0Pp0p0.
      ..0Pp0p0..
      ...0p00...
      ....00....`, `
      ....0GG...
      ...0n0G...
      .000n000..
      0YY5YYYY0.
      0Y55YYYy0.
      0YYYYYYy0.
      0YYYYYyy0.
      .0YYYyy0..
      ..0yyy0...
      ...000....`],
    bomba: [`
      .......Y..
      ......0O..
      .....0n...
      ...0000...
      ..011110..
      .01411110.
      .01411110.
      .01111110.
      .01111120.
      ..011120..
      ...0000...`, `
      ......O...
      ......0Y..
      .....0n...
      ...0000...
      ..011110..
      .01411110.
      .01411110.
      .01111110.
      .01111120.
      ..011120..
      ...0000...`],
    bonus: `
      ..000000..
      .05555550.
      0555555540
      0555555540
      0555555540
      0555555440
      0555554440
      .04444440.
      ..000000..`,
    arbol: `
      .....0000000......
      ...00GGGGGGG00....
      ..0GLLGGGGGGGG0...
      .0GLGGGGGGGgGGG0..
      0GGGGGGgGGGGGGGG0.
      0GGGgGGGGGGGGgGG0.
      0GGGGGGGGgGGGGGg0.
      .0gGGGGGGGGGGgg0..
      ..00ggGGGGggg00...
      ....000nnn000.....
      .......nNn........
      .......nNn........
      .......nNn........
      ......nnNnn.......`,
  },
};
