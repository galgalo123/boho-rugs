// Small line drawings for the shortcuts on long pages, on a 60 by 60 square. The first match on the title wins.
const DRAWINGS: [RegExp, string][] = [
  [/week|daily|every/i, "M7 12H53V54H7ZM7 25H53M20 5V17M40 5V17M21 39L28 46L41 33"],
  [/spill/i, "M30 5C41 20 48 28 48 38a18 18 0 0 1 -36 0C12 28 19 20 30 5ZM21 39a9 9 0 0 0 9 9"],
  [/mark|stain/i, "M20 14C27 4 37 8 39 15C49 12 56 22 49 30C56 40 46 50 37 45C32 56 18 54 18 44C6 45 3 32 12 27C7 19 12 12 20 14ZM27 27a4 4 0 1 0 .1 0"],
  [/soak|wet/i, "M5 18C13 9 21 9 29 18S47 27 55 18M5 32C13 23 21 23 29 32S47 41 55 32M5 46C13 37 21 37 29 46S47 55 55 46"],
  [/don[’']t hear|remind|late/i, "M30 6a24 24 0 1 0 .1 0M30 17V31L40 38"],
  [/can[’']t finish|refund|money back/i, "M18 8L7 20L18 32M7 20H37a15 15 0 0 1 0 30H18"],
  [/don[’']t|never/i, "M30 6a24 24 0 1 0 .1 0M21 21L39 39M39 21L21 39"],
  [/cancel/i, "M12 6H48V54H12ZM22 23L38 39M38 23L22 39"],
  [/good|new/i, "M27 8C28 25 32 29 49 30C32 31 28 35 27 52C26 35 22 31 5 30C22 29 26 25 27 8ZM48 5V17M42 11H54"],
  [/clean/i, "M20 26H38V54H20ZM24 26V15H36V26M24 15H14M36 10V20M46 8L52 5M47 15H54M46 22L52 25"],
  [/price|deposit/i, "M6 8H31L54 31L32 53L6 29ZM18 16a4 4 0 1 0 .1 0"],
  [/balance|pay/i, "M23 9a15 15 0 1 0 .1 0M41 21a15 15 0 1 1 -16 22M23 18V30"],
  [/deliver|courier/i, "M4 14H36V44H4ZM36 24H47L56 34V44H36M15 40a6 6 0 1 0 .1 0M45 40a6 6 0 1 0 .1 0"],
  [/shop/i, "M12 20H48L53 54H7ZM21 26V16a9 9 0 0 1 18 0V26"],
  [/wrong|problem/i, "M6 8H54V43H32L20 54V43H6ZM30 16V27M30 34V35"],
  [/privacy|private/i, "M11 27H49V54H11ZM19 27V18a11 11 0 0 1 22 0V27M30 37V44"],
];
const YARN_BALL = "M30 6a24 24 0 1 0 .1 0M10 20C24 14 40 18 51 30M7 32C22 26 36 30 45 46M21 9C14 24 18 42 28 53M40 9C32 20 32 36 39 51";

export const drawingFor = (title: string) => DRAWINGS.find(([words]) => words.test(title))?.[1] ?? YARN_BALL;
