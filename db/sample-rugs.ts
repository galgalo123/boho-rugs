import type { Shape } from "@/lib/size";

// Stand-ins for the design preview. Names, prices and photos are all placeholders
// and are replaced by the owner's real rugs before launch.
export type SampleRug = {
  slug: string;
  name: string;
  description: string;
  priceKes: number | null;
  lengthCm: number;
  widthCm: number;
  shape: Shape;
  status: "for_sale" | "reserved" | "past_work";
};

const ft = (n: number) => n * 30.48;

export const sampleRugs: SampleRug[] = [
  { slug: "melted-checker", name: "Melted Checker", description: "A checkerboard that lost its straight lines. Deep green on cream, big enough to sit under a coffee table and still show off its edges.", priceKes: 24000, lengthCm: ft(5), widthCm: ft(8), shape: "rectangle", status: "for_sale" },
  { slug: "eight-ball", name: "Eight Ball", description: "Glossy black with a clean white eight. Small enough for a desk, a doorway or a wall.", priceKes: 8500, lengthCm: ft(3), widthCm: ft(3), shape: "round", status: "for_sale" },
  { slug: "low-sun", name: "Low Sun", description: "An orange sun going down behind four layers of hills. Our largest sample, made for the middle of a living room.", priceKes: 32000, lengthCm: ft(6), widthCm: ft(9), shape: "rectangle", status: "for_sale" },
  { slug: "brick-phone", name: "Brick Phone", description: "The one that never ran out of battery. Thick black outlines, cut to shape.", priceKes: 14500, lengthCm: ft(2.6), widthCm: ft(5.6), shape: "irregular", status: "for_sale" },
  { slug: "loud-label", name: "Loud Label", description: "Our name in big block letters with a black drop shadow. Hang it on a wall or put it by the door.", priceKes: 13500, lengthCm: ft(4), widthCm: ft(6), shape: "rectangle", status: "for_sale" },
  { slug: "big-grin", name: "Big Grin", description: "Three eyes, too many teeth, very friendly. Cut to shape, horns and all.", priceKes: 16000, lengthCm: ft(4), widthCm: ft(5), shape: "irregular", status: "for_sale" },
  { slug: "deep-end", name: "Deep End", description: "Four rolling waves, from pale turquoise to deep navy, under a small orange sun.", priceKes: 21000, lengthCm: ft(5), widthCm: ft(7), shape: "rectangle", status: "for_sale" },
  { slug: "big-daisy", name: "Big Daisy", description: "One oversized flower, cut to shape. It works beside a bed or in a corner that needs cheering up.", priceKes: 9500, lengthCm: ft(4), widthCm: ft(4), shape: "round", status: "for_sale" },
  { slug: "puddle", name: "Puddle", description: "Rings of blue inside an uneven outline, like the last of the rain on a pavement.", priceKes: 15500, lengthCm: ft(4), widthCm: ft(6), shape: "irregular", status: "reserved" },
  { slug: "slow-river", name: "Slow River", description: "Five bands of colour running the length of a hallway.", priceKes: 14000, lengthCm: ft(2.5), widthCm: ft(8), shape: "runner", status: "for_sale" },
  { slug: "toadstool", name: "Toadstool", description: "A red mushroom, spots and all, cut to its own outline.", priceKes: 11000, lengthCm: ft(4), widthCm: ft(4.5), shape: "irregular", status: "for_sale" },
  { slug: "night-garden", name: "Night Garden", description: "Bright flowers on midnight blue.", priceKes: null, lengthCm: ft(5), widthCm: ft(7), shape: "rectangle", status: "past_work" },
  { slug: "good-day", name: "Good Day", description: "A round yellow smile.", priceKes: null, lengthCm: ft(3), widthCm: ft(3), shape: "round", status: "past_work" },
];

export const shopRugs = sampleRugs.filter((r) => r.status !== "past_work");
export const pastWork = sampleRugs.filter((r) => r.status === "past_work");
export const photo = (slug: string, n: 1 | 2 | 3) => `/samples/${slug}-${n}.webp`;
