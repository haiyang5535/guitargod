// PLACEHOLDER — the Tab Player team OVERWRITES this file.
import { useT } from "../../shared/i18n";
import { Panel } from "../../shared/ui";

export default function PlayerPage() {
  const { t } = useT();
  return (
    <Panel className="flex h-full flex-col items-center justify-center gap-2 p-12 text-center">
      <h1 className="text-2xl font-semibold">{t("player.title")}</h1>
      <p className="text-muted">{t("player.subtitle")}</p>
      <p className="mt-4 text-sm text-muted">{t("common.comingTogether")}</p>
    </Panel>
  );
}
