import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { StoneJourney } from "@/components/organisms/StoneJourney/StoneJourney";
import { ADMIN_IMAGES_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type AdminChapterType } from "@/models/events/AdminChapterType";
import { type PublicEvent } from "@/models/events/PublicEvent";
import layout from "@/styles/layout.module.css";
import { classNames } from "@/utils/view/classNames";

import styles from "./AdminStone.module.css";
import { ChapterActions } from "./ChapterActions";
import { ChapterForm } from "./ChapterForm";

type AdminJourneyProps = { stoneId: number; events: ApiPage<PublicEvent> };

export const AdminJourney = ({ stoneId, events }: AdminJourneyProps) => {
  const [adding, setAdding] = useState<AdminChapterType | null>(null);

  return (
    <StoneJourney
      eventsPath={`${ADMIN_STONES_PATH}/${stoneId}/events`}
      firstPage={events}
      imageBasePath={ADMIN_IMAGES_PATH}
      renderActions={(chapter) => <ChapterActions stoneId={stoneId} chapter={chapter} />}
    >
      {adding ? (
        <ChapterForm stoneId={stoneId} type={adding} onDone={() => setAdding(null)} />
      ) : (
        <div className={classNames(layout.actions, styles.addChapter)}>
          <Button onClick={() => setAdding("released")}>Add a release</Button>
          <Button onClick={() => setAdding("note")}>Add a note</Button>
        </div>
      )}
    </StoneJourney>
  );
};
