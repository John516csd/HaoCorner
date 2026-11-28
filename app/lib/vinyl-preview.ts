import { musicArtists } from "../components/vinyl-room/artists";

export type ArtistChipSummary = {
  id: string;
  name: string;
  english: string;
  cover: string;
  albumCount: number;
};

export type RecordDrawItem = {
  artistId: string;
  artistName: string;
  artistEnglish: string;
  albumTitle: string;
  year: number;
  cover: string;
  songCount: number;
  trackId: number;
  trackName: string;
  color: string;
};

export type VinylRoomPreviewData = {
  totalArtists: number;
  totalAlbums: number;
  totalTracks: number;
  artists: ArtistChipSummary[];
  drawDeck: RecordDrawItem[];
};

const SAMPLES_PER_ARTIST = 6;

export function getVinylRoomPreviewData(): VinylRoomPreviewData {
  const totalArtists = musicArtists.length;
  let totalAlbums = 0;
  let totalTracks = 0;

  const artists: ArtistChipSummary[] = [];
  const perArtistSamples: RecordDrawItem[][] = [];

  for (const artist of musicArtists) {
    totalAlbums += artist.albums.length;

    let artistTrackCount = 0;
    const eligibleAlbums = artist.albums.filter((album) => {
      artistTrackCount += album.tracks.length;
      return album.tracks.length > 0;
    });
    totalTracks += artistTrackCount;

    artists.push({
      id: artist.id,
      name: artist.name,
      english: artist.english,
      cover: artist.cover,
      albumCount: artist.albums.length,
    });

    const sampled: RecordDrawItem[] = [];
    if (eligibleAlbums.length > 0) {
      const count = Math.min(SAMPLES_PER_ARTIST, eligibleAlbums.length);
      const pickedIndices = new Set<number>();

      for (let i = 0; i < count; i++) {
        const idx =
          count === 1
            ? 0
            : Math.round((i * (eligibleAlbums.length - 1)) / (count - 1));
        if (pickedIndices.has(idx)) continue;
        pickedIndices.add(idx);

        const album = eligibleAlbums[idx];
        const firstTrack = album.tracks[0];
        sampled.push({
          artistId: artist.id,
          artistName: artist.name,
          artistEnglish: artist.english,
          albumTitle: album.title,
          year: album.year,
          cover: album.thumbnail || album.artwork,
          songCount: album.songCount || album.tracks.length,
          trackId: firstTrack.trackId,
          trackName: firstTrack.trackName,
          color: album.color || "#d97706",
        });
      }
    }

    perArtistSamples.push(sampled);
  }

  // Interleave round-robin across artists so successive draws span different voices
  const drawDeck: RecordDrawItem[] = [];
  for (let round = 0; round < SAMPLES_PER_ARTIST; round++) {
    for (const group of perArtistSamples) {
      if (group[round]) {
        drawDeck.push(group[round]);
      }
    }
  }

  return {
    totalArtists,
    totalAlbums,
    totalTracks,
    artists,
    drawDeck,
  };
}
