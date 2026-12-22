import { useState } from "react";
import { Link, useLoaderData, useNavigate } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { RuneNumberSelect } from "@/components/molecules/RuneNumberSelect/RuneNumberSelect";
import { StoneCard } from "@/components/molecules/StoneCard/StoneCard";
import { StoneGrid } from "@/components/molecules/StoneGrid/StoneGrid";
import { ADMIN_IMAGES_PATH, ADMIN_PAGE_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import { VISIBILITY_LABELS } from "@/constants/stones";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useLoadMore } from "@/hooks/useLoadMore";
import layout from "@/styles/layout.module.css";
import targets from "@/styles/targets.module.css";
import { getAdminStoneTitle } from "@/utils/view/stones";

import { type adminStonesLoader } from "./adminStonesLoader";

export const AdminStones = () => {
  const { firstPage, freeNumbers } = useLoaderData<Awaited<ReturnType<typeof adminStonesLoader>>>();
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, ADMIN_STONES_PATH);
  const { run, busy, error } = useAdminAction();
  const navigate = useNavigate();
  const [number, setNumber] = useState<number | null>(null);

  const createRune = async () => {
    const response = await run(
      ADMIN_STONES_PATH,
      { method: "POST", body: { number } },
      { refresh: false }
    );

    if (!response) return;

    const created: { id: number } = await response.json();

    navigate(`${ADMIN_PAGE_PATH}/${created.id}`);
  };

  return (
    <>
      <h1>Runes</h1>
      <div className={layout.stack}>
        <RuneNumberSelect
          numbers={freeNumbers}
          value={number}
          onChange={setNumber}
          disabled={busy}
        />
        <p>
          <Button onClick={createRune} disabled={busy}>
            New rune
          </Button>
        </p>
      </div>
      {error && <p role="alert">{error}</p>}
      <StoneGrid>
        {items.map((stone) => (
          <li key={stone.id}>
            <StoneCard
              stone={stone}
              runeNumber={stone.number}
              title={getAdminStoneTitle(stone)}
              href={`${ADMIN_PAGE_PATH}/${stone.id}`}
              imageBasePath={ADMIN_IMAGES_PATH}
              footer={
                <>
                  <p>
                    {VISIBILITY_LABELS[stone.visibility]}
                    {stone.featured && " · Featured"}
                  </p>
                  {stone.number !== null && stone.visibility !== "draft" && (
                    <Link className={targets.tapTarget} to={`/${stone.number}`}>
                      View public page
                    </Link>
                  )}
                </>
              }
            />
          </li>
        ))}
      </StoneGrid>
      <LoadMore label="Show more" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </>
  );
};
