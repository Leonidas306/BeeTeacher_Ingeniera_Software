"use client";

import { CheckCircle2, GraduationCap, Heart, Mail, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { TutorService } from "@/backend/services/tutor.service";
import type { TutorProfile } from "@/backend/types";

interface TutorCardProps {
  tutor: TutorProfile;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSelectTag?: (tag: string) => void;
  onClick: () => void;
  delay?: number;
}

function getFallbackCandidates(url?: string): string[] {
  if (!url) return [];
  const match = url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (!match?.[1]) return [url];
  const id = match[1];
  return [
    url,
    `${url}&retry=1`,
    `https://lh3.googleusercontent.com/d/${id}=w800`,
    `https://drive.google.com/thumbnail?id=${id}&sz=w800`,
  ];
}

export default function TutorCard({
  tutor,
  isFavorite,
  onToggleFavorite,
  onSelectTag,
  onClick,
}: TutorCardProps) {
  const avatarCandidates = getFallbackCandidates(tutor.avatarUrl);
  const coverCandidates = getFallbackCandidates(tutor.coverUrl);

  const [avatarAttempt, setAvatarAttempt] = useState(0);
  const [coverAttempt, setCoverAttempt] = useState(0);

  useEffect(() => {
    setAvatarAttempt(0);
    setCoverAttempt(0);
  }, [tutor.avatarUrl, tutor.coverUrl]);

  const rating = TutorService.getAverageRating(tutor);
  const initials = tutor.fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const gradient =
    tutor.coverGradient ||
    (tutor.isExternal
      ? "from-amber-600 via-orange-600 to-rose-700"
      : "from-indigo-600 via-emerald-600 to-teal-700");

  const activeCoverUrl = coverCandidates[coverAttempt];
  const activeAvatarUrl = avatarCandidates[avatarAttempt];

  const showCoverImage = Boolean(activeCoverUrl);
  const showAvatarImage = Boolean(activeAvatarUrl);

  return (
    <div
      onClick={onClick}
      className="group relative rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 hover:border-amber-500/50 dark:hover:border-amber-400/40 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col overflow-hidden h-full"
    >
      <div
        className={`relative h-28 w-full bg-gradient-to-r ${gradient} p-3 flex items-start justify-between overflow-hidden`}
      >
        {showCoverImage && (
          <img
            src={activeCoverUrl}
            alt={`Portada de ${tutor.fullName}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => {
              setTimeout(() => {
                setCoverAttempt((prev) => prev + 1);
              }, 250);
            }}
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25 pointer-events-none" />

        <div className="flex flex-wrap gap-1.5 z-10 pr-2">
          {tutor.isExternal ? (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-slate-950 shadow-sm">
              #Externo
            </span>
          ) : (
            <span
              className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm ${
                tutor.communityTag === "DEM"
                  ? "bg-cyan-600"
                  : tutor.communityTag === "DCEA"
                    ? "bg-purple-600"
                    : "bg-indigo-600"
              }`}
            >
              #{tutor.communityTag}
            </span>
          )}

          {tutor.isTutorPar && (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500 text-white shadow-sm flex items-center gap-1">
              ★ #TutorPar
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className={`z-10 p-2 rounded-full backdrop-blur-md transition-all ${
            isFavorite
              ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30 scale-110"
              : "bg-black/30 text-white/80 hover:bg-black/50 hover:text-white"
          }`}
          title={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? "fill-white" : ""}`} />
        </button>
      </div>

      <div className="p-4 pt-0 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-end justify-between -mt-9 mb-3 relative z-10">
            {showAvatarImage ? (
              <img
                src={activeAvatarUrl}
                alt={tutor.fullName}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => {
                  setTimeout(() => {
                    setAvatarAttempt((prev) => prev + 1);
                  }, 250);
                }}
                className="w-16 h-16 rounded-2xl object-cover object-center border-4 border-white dark:border-[#0D1322] shadow-md bg-white"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-extrabold text-xl flex items-center justify-center border-4 border-white dark:border-[#0D1322] shadow-md">
                {initials}
              </div>
            )}

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-300">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>
                {rating.count > 0 ? (
                  <>
                    {rating.average} <span className="text-slate-400 font-normal">({rating.count})</span>
                  </>
                ) : (
                  <span className="text-amber-500 dark:text-amber-400 font-semibold">Nuevo (0)</span>
                )}
              </span>
            </div>
          </div>

          <h3 className="font-extrabold text-slate-900 dark:text-white text-base group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
            {tutor.fullName}
            {tutor.isTutorPar && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 inline" />}
          </h3>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1 font-medium">
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>
              {tutor.career}
              {tutor.semester ? ` · ${tutor.semester} Semestre` : ""} · ID/NUA: {tutor.id}
            </span>
          </p>

          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1">
            <Mail className="w-3 h-3 shrink-0" />
            <span className="truncate">{tutor.email}</span>
          </p>

          {tutor.bio && (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 italic font-normal">
              "{tutor.bio}"
            </p>
          )}

          <div className="flex flex-wrap gap-1.5 mt-3">
            {tutor.subjectTags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTag?.(tag);
                }}
                className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
              >
                #{tag}
              </button>
            ))}
            {tutor.subjectTags.length > 4 && (
              <span className="px-1.5 py-0.5 text-[10px] text-slate-400 font-bold">
                +{tutor.subjectTags.length - 4} más
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs">
          <div>
            {tutor.isTutorPar ? (
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block">
                  Beca Gratis + Tarifa Extra
                </span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  ${tutor.price30} <span className="text-[10px] text-slate-400 font-normal">/ 30m</span> · ${tutor.price60}{" "}
                  <span className="text-[10px] text-slate-400 font-normal">/ 1h</span>
                </span>
              </div>
            ) : (
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Tarifa Base</span>
                <span className="font-extrabold text-slate-900 dark:text-white">
                  ${tutor.price30} <span className="text-[10px] text-slate-400 font-normal">/ 30m</span> · ${tutor.price60}{" "}
                  <span className="text-[10px] text-slate-400 font-normal">/ 1h</span>
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-1">
            {tutor.modalities.map((m) => (
              <span
                key={m}
                className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
              >
                #{m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}