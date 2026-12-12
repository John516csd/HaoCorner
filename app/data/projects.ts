import type { VinylRoomPreviewData } from "../lib/vinyl-preview";

export type Project = {
  title: string;
  kind: string;
  href: string;
  description: string;
  cover: string;
  preview: string;
  wallpaper?: string;
  sticker?: string;
};

export const notchKit = {
  title: "NotchKit",
  kind: "macOS app",
  href: "https://notchkit-black.vercel.app/",
  description:
    "I built a little shelf at the top of my Mac to hold files while I switch windows.",
  cover: "/images/projects/notchkit-launcher.webp",
  preview: "/images/projects/notchkit-shelf.webp",
  wallpaper: "/images/projects/notchkit-dunes.webp",
  sticker: "/images/projects/notchkit-cat.png",
} satisfies Project;

export function getProjects({
  totalAlbums,
  totalArtists,
}: VinylRoomPreviewData): Project[] {
  return [
    notchKit,
    {
      title: "3D Vinyl Room",
      kind: "Web · 3D",
      href: "/music",
      description: `I packed ${totalAlbums} records into ${totalArtists} virtual crates. Open one and flip through the albums.`,
      cover: "/images/projects/vinyl-boxes.jpg",
      preview: "/images/projects/vinyl-records.jpg",
      sticker: "/images/projects/vinyl-disc.svg",
    },
  ];
}
