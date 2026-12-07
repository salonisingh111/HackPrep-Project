"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { computeHackathonStats } from "@/lib/profile/stats";
import type {
  HackathonAchievement,
  HackathonParticipation,
  HackathonPreparation,
  HackathonRecordType,
  PreparationStatus,
} from "@/lib/profile/types";
import { Button } from "@/components/ui/button";
import { HackathonAchievementsSection } from "./HackathonAchievementsSection";
import { HackathonParticipatedSection } from "./HackathonParticipatedSection";
import { HackathonPreparingSection } from "./HackathonPreparingSection";
import { HackathonRecordModal, type HackathonModalInitial } from "./HackathonRecordModal";
import { HackathonStatsStrip } from "./HackathonStatsStrip";

interface HackathonJourneyTabProps {
  participations: HackathonParticipation[];
  achievements: HackathonAchievement[];
  preparations: HackathonPreparation[];
}

export function HackathonJourneyTab({
  participations,
  achievements,
  preparations,
}: HackathonJourneyTabProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalInitial, setModalInitial] = React.useState<HackathonModalInitial | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const stats = computeHackathonStats(participations, achievements, preparations);

  const openNewModal = () => {
    setModalInitial({
      recordType: "participation",
      hackathonName: "",
      organizer: "",
      year: new Date().getFullYear(),
      mode: "Online",
      domain: "",
      teamName: "",
      participationStatus: "Completed",
      projectName: "",
      achievement: "Participated without an award",
      position: "1st Place",
      description: "",
      proofUrl: "",
      eventDate: "",
      preparationStatus: "Researching",
      teamStatus: "Looking for teammates",
      projectIdeaStatus: "Exploring ideas",
      officialUrl: "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, recordType: HackathonRecordType) => {
    setErrorMessage(null);
    const res = await fetch(`/api/profile/hackathons/${encodeURIComponent(id)}?type=${recordType}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setErrorMessage("Unable to delete hackathon record.");
      return;
    }
    router.refresh();
  };

  const handlePrepStatusChange = async (item: HackathonPreparation, nextStatus: PreparationStatus) => {
    setErrorMessage(null);
    const res = await fetch(`/api/profile/hackathons/${encodeURIComponent(item.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, recordType: "preparation", preparationStatus: nextStatus }),
    });
    if (!res.ok) {
      setErrorMessage("Unable to update preparation status.");
      return;
    }
    router.refresh();
  };

  return (
    <section className="space-y-6 rounded-2xl border border-[#9BEBC7]/15 bg-[#101B16]/88 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F4F5F2]">My Hackathon Journey</h2>
          <p className="text-xs text-[#A5B0AA]">Track confirmed participations, awards, and active preparations.</p>
        </div>
        <Button type="button" onClick={openNewModal}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add Hackathon
        </Button>
      </div>

      <HackathonStatsStrip stats={stats} />

      {errorMessage && <p role="alert" className="rounded-lg border border-rose-400/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">{errorMessage}</p>}

      <HackathonParticipatedSection
        items={participations}
        onEdit={(p) => {
          setModalInitial({ recordType: "participation", id: p.id, hackathonName: p.hackathonName, organizer: p.organizer, year: p.year, mode: p.mode, domain: p.domain, teamName: p.teamName, participationStatus: p.participationStatus, projectName: p.projectName, achievement: p.achievement, position: "1st Place", description: "", proofUrl: "", eventDate: "", preparationStatus: "Researching", teamStatus: "", projectIdeaStatus: "", officialUrl: "" });
          setIsModalOpen(true);
        }}
        onDelete={(id) => handleDelete(id, "participation")}
      />

      <HackathonAchievementsSection
        items={achievements}
        onEdit={(a) => {
          setModalInitial({ recordType: "achievement", id: a.id, hackathonName: a.hackathonName, organizer: "", year: a.year, mode: "Online", domain: "", teamName: "", participationStatus: "Completed", projectName: a.projectName, achievement: a.position, position: a.position, description: a.description, proofUrl: a.proofUrl, eventDate: "", preparationStatus: "Researching", teamStatus: "", projectIdeaStatus: "", officialUrl: "" });
          setIsModalOpen(true);
        }}
        onDelete={(id) => handleDelete(id, "achievement")}
      />

      <HackathonPreparingSection
        items={preparations}
        onEdit={(pr) => {
          setModalInitial({ recordType: "preparation", id: pr.id, hackathonName: pr.hackathonName, organizer: pr.organizer, year: new Date().getFullYear(), mode: "Online", domain: pr.domain, teamName: "", participationStatus: "", projectName: "", achievement: "", position: "1st Place", description: "", proofUrl: "", eventDate: pr.eventDate, preparationStatus: pr.preparationStatus, teamStatus: pr.teamStatus, projectIdeaStatus: pr.projectIdeaStatus, officialUrl: pr.officialUrl });
          setIsModalOpen(true);
        }}
        onStatusChange={handlePrepStatusChange}
        onDelete={(id) => handleDelete(id, "preparation")}
      />

      <HackathonRecordModal
        isOpen={isModalOpen}
        initial={modalInitial}
        onOpenChange={setIsModalOpen}
        onSaved={() => router.refresh()}
      />
    </section>
  );
}
