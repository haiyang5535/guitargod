// PLACEHOLDER — the AI Tutor team OVERWRITES this file.
import { useT } from "../../shared/i18n";
import { Panel } from "../../shared/ui";

export default function TutorPage() {
  const { t } = useT();
  return (
    <Panel className="flex h-full flex-col items-center justify-center gap-2 p-12 text-center">
      <h1 className="text-2xl font-semibold">{t("tutor.title")}</h1>
      <p className="text-muted">{t("tutor.subtitle")}</p>
      <p className="mt-4 text-sm text-muted">{t("common.comingTogether")}</p>
    </Panel>
  );
}
