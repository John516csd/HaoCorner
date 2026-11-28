"use client";

import React from "react";
import { Camera } from "lucide-react";
import { Sticker } from "../../../components/figma-ui/Sticker";
import { Tape } from "../../../components/figma-ui/Tape";
import { Doodle } from "../../../components/figma-ui/Doodle";
import { PhotoFolder } from "../../../components/figma-ui/PhotoFolder";
import { FootprintMap } from "../../../components/scrapbook/FootprintMap";
import {
  photoAlbums,
  type AlbumStickerPreset,
  type PhotoAlbum,
} from "../../../data/home";

function renderAlbumStickers(preset: AlbumStickerPreset) {
  if (preset === "jeju") {
    return (
      <>
        <div className="absolute top-4 left-4 text-3xl transform -rotate-12 emoji-sticker-outline-text">
          🇰🇷
        </div>
        <div className="absolute bottom-3 right-3 text-[3.4rem] transform rotate-[14deg] emoji-sticker-outline origin-bottom-right">
          🏖️
        </div>
      </>
    );
  }

  if (preset === "xinjiang") {
    return (
      <>
        <div className="absolute top-4 left-5 text-3xl transform -rotate-12 emoji-sticker-outline-text">
          🐑
        </div>
        <div className="absolute top-5 right-6 text-3xl transform rotate-8 emoji-sticker-outline-text">
          🏔️
        </div>
        <div className="absolute bottom-3 right-4 text-3xl transform rotate-[12deg] emoji-sticker-outline-text">
          🌿
        </div>
      </>
    );
  }

  if (preset === "sichuan") {
    return (
      <>
        <div className="absolute top-4 left-5 text-3xl transform -rotate-12 emoji-sticker-outline-text">
          🐼
        </div>
        <div className="absolute top-5 right-6 text-3xl transform rotate-[10deg] emoji-sticker-outline-text">
          🏔️
        </div>
      </>
    );
  }

  return (
    <>
      <div className="absolute top-1/2 left-1/2 -translate-x-[60%] -translate-y-[60%] transform rotate-[-8deg] z-40 emoji-sticker-outline-text">
        <span className="text-3xl">📷</span>
      </div>
      <div className="absolute bottom-4 right-4 transform rotate-[12deg] z-40 emoji-sticker-outline-text">
        <span className="text-2xl" style={{ filter: "grayscale(0.2)" }}>
          🎞️
        </span>
      </div>
    </>
  );
}

interface MomentsSectionProps {
  onSelectFolder: (album: PhotoAlbum) => void;
}

export function MomentsSection({ onSelectFolder }: MomentsSectionProps) {
  return (
    <section
      id="photography"
      className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-12 sm:pb-20 z-10"
    >
      <svg className="hidden">
        <filter id="solid-outline">
          <feMorphology
            in="SourceAlpha"
            result="DILATED"
            operator="dilate"
            radius="2"
          ></feMorphology>
          <feFlood
            floodColor="white"
            floodOpacity="1"
            result="WHITE"
          ></feFlood>
          <feComposite
            in="WHITE"
            in2="DILATED"
            operator="in"
            result="OUTLINE"
          ></feComposite>
          <feMerge>
            <feMergeNode in="OUTLINE" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>

      <div className="flex flex-col items-center mb-10 sm:mb-14 relative">
        <Tape color="white" className="top-0 w-32" rotation={-2} />

        <div className="relative mt-4">
          <h2 className="desk-section-badge text-3xl sm:text-4xl md:text-5xl font-['Kalam'] font-bold text-gray-800 bg-[#fdfbf7] px-6 sm:px-8 py-2 rounded-[255px_15px_225px_15px/15px_225px_15px_255px] shadow-[2px_4px_10px_rgba(0,0,0,0.1)] relative z-10 transition-colors duration-300">
            Moments
          </h2>
          <Doodle
            path="M 0,20 Q 50,0 100,20"
            className="w-[120%] h-full text-pink-300 absolute -top-4 -left-4 -z-10 opacity-60 stroke-[12px]"
            fill="none"
            viewBox="0 0 100 40"
            delay={0.6}
          />
        </div>

        <Sticker
          rotation={12}
          className="hidden sm:inline-flex absolute right-4 md:right-1/4 top-10 bg-white p-2"
        >
          <Camera className="text-gray-800" size={28} />
        </Sticker>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 justify-items-center">
        {photoAlbums.map((folder, idx) => (
          <PhotoFolder
            key={folder.id}
            title={folder.title}
            date={folder.date}
            photoCount={folder.photos.length}
            coverPhotos={folder.photos.slice(0, 3).map((photo) => photo.src)}
            stickers={renderAlbumStickers(folder.stickerPreset)}
            delay={idx * 0.15}
            onClick={() => onSelectFolder(folder)}
          />
        ))}
      </div>

      {/* Vintage Folded-Paper Travel Footprint Atlas */}
      <div className="mt-12 sm:mt-18">
        <p className="desk-muted font-['Caveat'] text-xl sm:text-2xl text-gray-600 text-center mb-6 transition-colors duration-300">
          Where these frames were taken — click any pin on the map
        </p>
        <FootprintMap onSelectFolder={onSelectFolder} />
      </div>
    </section>
  );
}
