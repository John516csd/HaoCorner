"use client";

import React, { useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import "./desk-theme.css";
import { NavBar } from "../../components/figma-ui/NavBar";
import { PhotoModal } from "../../components/figma-ui/PhotoModal";
import { TimelinePhotoLightbox } from "../../components/figma-ui/TimelinePhotoLightbox";
import { DeskProvider, useDeskTheme } from "../../components/scrapbook/DeskContext";
import { DeskLampPull } from "../../components/scrapbook/DeskLampPull";
import { DeskLampSpotlight } from "../../components/scrapbook/DeskLampSpotlight";
import { DeskToolbox } from "../../components/scrapbook/DeskToolbox";
import { StampLayer } from "../../components/scrapbook/StampLayer";
import { TicketStubsWall } from "../../components/scrapbook/TicketStubsWall";
import {
  heroPhotoUrl,
  timelineData,
  type PhotoAlbum,
} from "../../data/home";
import type { VinylRoomPreviewData } from "../../lib/vinyl-preview";
import { useIsMobile } from "../../hooks/use-mobile";
import { HeroSection } from "./sections/HeroSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import {
  JourneySection,
  getTimelineCaption,
  getTimelinePhotoAspectClassName,
} from "./sections/JourneySection";
import { NowAndDeskSection } from "./sections/NowAndDeskSection";
import { MusicSection } from "./sections/MusicSection";
import { MomentsSection } from "./sections/MomentsSection";
import { ContactSection } from "./sections/ContactSection";

function HomeDeskSurface({
  vinylPreview,
}: {
  vinylPreview: VinylRoomPreviewData;
}) {
  const { theme } = useDeskTheme();
  const deskRootRef = useRef<HTMLDivElement>(null);
  const [activeSongIndex, setActiveSongIndex] = useState(0);
  const [currentDate, setCurrentDate] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<PhotoAlbum | null>(null);
  const [selectedTimelinePhotoId, setSelectedTimelinePhotoId] = useState<
    string | null
  >(null);
  const [isHeroPhotoOpen, setIsHeroPhotoOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        month: "short",
        day: "numeric",
        year: "numeric",
        weekday: "short",
      };
      // "Sun, Mar 28, 2026"
      const dateString = now.toLocaleDateString("en-US", options);
      const parts = dateString.split(", ");
      if (parts.length === 3) {
        const weekday = parts[0];
        const monthDay = parts[1];
        const year = parts[2];
        setCurrentDate(`${monthDay}, ${year}   ${weekday}`);
      } else {
        setCurrentDate(dateString);
      }
    };
    updateDate();
    const intervalId = setInterval(updateDate, 60000);
    return () => clearInterval(intervalId);
  }, []);

  const selectedTimelineItem =
    timelineData.find((item) => item.id === selectedTimelinePhotoId) || null;

  const selectedTimelinePhoto = selectedTimelineItem
    ? {
        id: selectedTimelineItem.id,
        imageUrl: selectedTimelineItem.imageUrl,
        title: selectedTimelineItem.title,
        caption: getTimelineCaption(selectedTimelineItem),
        rotation: selectedTimelineItem.polaroidRotation,
        imageAspectClassName:
          getTimelinePhotoAspectClassName(selectedTimelineItem),
      }
    : null;

  const heroLightboxPhoto = isHeroPhotoOpen
    ? {
        id: "hero",
        imageUrl: heroPhotoUrl,
        title: "Kangding, Sichuan, China",
        caption: "KANGDING, SICHUAN, CHINA",
        rotation: -4,
        imageAspectClassName: "aspect-[3/4]",
      }
    : null;

  const selectedLightboxPhoto = heroLightboxPhoto || selectedTimelinePhoto;

  const closePhotoLightbox = () => {
    setIsHeroPhotoOpen(false);
    setSelectedTimelinePhotoId(null);
  };

  return (
    <div
      ref={deskRootRef}
      data-desk-theme={theme}
      className="min-h-screen relative overflow-x-hidden font-sans text-gray-800 transition-colors duration-500"
      style={{ backgroundColor: "var(--desk-root-bg)" }}
    >
      {/* Notebook Paper Background Grid with subtle dotted lines */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-colors duration-500"
        style={{
          backgroundColor: "var(--desk-paper-bg)",
          backgroundImage: `
            linear-gradient(90deg, transparent 95%, var(--desk-grid-line) 95%),
            linear-gradient(0deg, transparent 95%, var(--desk-grid-line) 95%)
          `,
          backgroundSize: "24px 24px, 24px 24px",
          backgroundPosition: "0 0, 0 0",
        }}
      />
      {/* Secondary overlay to create the dashed/dotted line effect on the grid */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(90deg, var(--desk-paper-bg) 50%, transparent 50%),
            linear-gradient(0deg, var(--desk-paper-bg) 50%, transparent 50%)
          `,
          backgroundSize: "4px 4px, 4px 4px",
          backgroundPosition: "0 0, 0 0",
          opacity: 0.9,
        }}
      />

      {/* Notebook ring binder holes */}
      <div className="hidden md:flex fixed top-0 bottom-0 left-0 w-8 z-0 flex-col justify-evenly py-20 pointer-events-none">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="desk-binder-hole w-5 h-5 rounded-full bg-[#111] shadow-inner -ml-2 border-2 border-gray-300 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.8)] transition-colors duration-300"
          />
        ))}
      </div>

      {/* Vertical texts on the left margin */}
      <div className="desk-margin-label hidden md:flex fixed top-1/2 -left-14 transform -translate-y-1/2 -rotate-90 pointer-events-none z-0 items-center gap-12 font-['Noto_Sans'] text-gray-400 text-xs tracking-widest font-semibold uppercase opacity-60 transition-colors duration-300">
        <span>[SNL] Paper</span>
        <span className="desk-margin-label-strong text-gray-500 font-bold">
          Crena
        </span>
        <span>The Paper MS-69</span>
      </div>

      {/* Handwritten Date and Weather - Vertical on the left */}
      <div className="desk-vertical-date hidden md:flex fixed top-1/2 left-8 md:left-12 transform -translate-y-1/2 z-10 flex-col items-center gap-8 pointer-events-none mix-blend-multiply opacity-70">
        <div
          className="desk-vertical-date-text font-['Kalam'] text-xl md:text-2xl font-bold text-gray-800 tracking-wider whitespace-nowrap transition-colors duration-300"
          style={{
            writingMode: "vertical-rl",
            textOrientation: "mixed",
            transform: "rotate(180deg)",
          }}
        >
          {currentDate}
        </div>
      </div>

      {/* Notebook red margin line - replaced with a subtle indent line to match the grid */}
      <div className="desk-margin-line hidden md:block fixed top-0 bottom-0 left-12 md:left-16 w-[1px] bg-gray-300/50 z-0 transition-colors duration-300" />

      <DeskLampSpotlight />
      <StampLayer containerRef={deskRootRef} />
      <DeskLampPull />
      <DeskToolbox />
      <NavBar />

      <HeroSection onOpenHeroPhoto={() => setIsHeroPhotoOpen(true)} />
      <ProjectsSection vinylPreview={vinylPreview} />
      <JourneySection onSelectTimelinePhoto={setSelectedTimelinePhotoId} />
      <NowAndDeskSection />
      <MusicSection
        activeSongIndex={activeSongIndex}
        onSelectSong={setActiveSongIndex}
        isMobile={isMobile}
        vinylPreview={vinylPreview}
      />
      <MomentsSection onSelectFolder={setSelectedFolder} />
      <TicketStubsWall />

      <PhotoModal
        album={selectedFolder}
        onClose={() => setSelectedFolder(null)}
      />

      <TimelinePhotoLightbox
        photo={selectedLightboxPhoto}
        onClose={closePhotoLightbox}
      />

      <ContactSection isMobile={isMobile} />
    </div>
  );
}

export default function HomePageClient({
  vinylPreview,
}: {
  vinylPreview: VinylRoomPreviewData;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <DeskProvider>
        <HomeDeskSurface vinylPreview={vinylPreview} />
      </DeskProvider>
    </MotionConfig>
  );
}
