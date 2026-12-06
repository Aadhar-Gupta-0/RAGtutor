"use client";

import { Shell } from "@/components/shell";
import { ProfessorWorkspace } from "@/components/professor-workspace";

export default function LivePage() {
  return (
    <Shell wide startClosed>
      <div className="ax-live-page">
        <div className="ax-live-stage">
          <ProfessorWorkspace />
        </div>
      </div>
    </Shell>
  );
}
