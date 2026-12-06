"use client";

import { Mic } from "lucide-react";
import { Shell } from "@/components/shell";
import { ProfessorWorkspace } from "@/components/professor-workspace";

export default function LivePage() {
  return (
    <Shell wide>
      <div className="ax-live-page">
        <div className="ax-board-bar">
          <span className="ax-agent ax-tone-live"><Mic size={15} /> Live</span>
          <p className="ax-live-sub">
            Talk it through on a shared whiteboard. The professor sees your board, draws, reads your PDFs and runs code.
          </p>
          <span className="ax-live-hint">Voice uses OpenAI Realtime · the Course button works without it</span>
        </div>
        <div className="ax-live-stage">
          <ProfessorWorkspace />
        </div>
      </div>
    </Shell>
  );
}
