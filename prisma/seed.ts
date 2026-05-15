import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const placeholder = (slug: string) =>
  `https://picsum.photos/seed/${slug}/640/360`;

const seedVideos = [
  {
    youtubeId: "seed-daniel-desiree-obsesion",
    title: "Obsesión — Bachata Sensual Choreography",
    channelTitle: "Daniel y Desiree",
    thumbnailUrl: placeholder("daniel-desiree-obsesion"),
    upvotes: 312,
    downvotes: 8,
  },
  {
    youtubeId: "seed-cornel-rithika-propuesta",
    title: "Propuesta Indecente — Bachata Performance",
    channelTitle: "Cornel & Rithika",
    thumbnailUrl: placeholder("cornel-rithika-propuesta"),
    upvotes: 271,
    downvotes: 14,
  },
  {
    youtubeId: "seed-marco-sara-darte-beso",
    title: "Darte un Beso — Bachata Fusion",
    channelTitle: "Marco & Sara",
    thumbnailUrl: placeholder("marco-sara-darte-beso"),
    upvotes: 245,
    downvotes: 11,
  },
  {
    youtubeId: "seed-romeo-eres-mia",
    title: "Eres Mía",
    channelTitle: "Romeo Santos",
    thumbnailUrl: placeholder("romeo-eres-mia"),
    upvotes: 198,
    downvotes: 22,
  },
  {
    youtubeId: "seed-korke-judith-stand-by-me",
    title: "Stand By Me — Bachata Show",
    channelTitle: "Korke & Judith",
    thumbnailUrl: placeholder("korke-judith-stand-by-me"),
    upvotes: 187,
    downvotes: 9,
  },
  {
    youtubeId: "seed-prince-royce-bubalu",
    title: "Bubalú",
    channelTitle: "Prince Royce",
    thumbnailUrl: placeholder("prince-royce-bubalu"),
    upvotes: 142,
    downvotes: 30,
  },
  {
    youtubeId: "seed-jorge-nicole-bachatea",
    title: "Bachatea Festival — Show Final",
    channelTitle: "Jorge & Nicole Burgos",
    thumbnailUrl: placeholder("jorge-nicole-bachatea"),
    upvotes: 124,
    downvotes: 7,
  },
  {
    youtubeId: "seed-juan-luis-guerra-bachata-rosa",
    title: "Bachata Rosa",
    channelTitle: "Juan Luis Guerra",
    thumbnailUrl: placeholder("juan-luis-guerra-bachata-rosa"),
    upvotes: 98,
    downvotes: 4,
  },
];

async function main() {
  for (const video of seedVideos) {
    await prisma.video.upsert({
      where: { youtubeId: video.youtubeId },
      update: {},
      create: video,
    });
  }
  console.log(`Seeded ${seedVideos.length} videos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
