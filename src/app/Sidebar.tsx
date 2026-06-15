// Left navigation rail. Foundation owns this file.
import { clsx } from "clsx";
import { useStore } from "../shared/store";
import { useT, changeLanguage } from "../shared/i18n";
import type { Lang } from "../shared/types";
import { Segmented } from "../shared/ui";
import { NAV } from "./nav";
import { GuitarMark } from "./icons";

export function Sidebar() {
  const { t } = useT();
  const route = useStore((s) => s.route);
  const setRoute = useStore((s) => s.setRoute);
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);

  function onLang(next: Lang) {
    setLang(next);
    changeLanguage(next);
  }

  return (
    <nav className="flex h-full w-[220px] shrink-0 flex-col border-r border-border bg-panel">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="text-accent">
          <GuitarMark />
        </span>
        <span className="text-lg font-semibold tracking-tight">
          {t("common.appName")}
        </span>
      </div>

      <div className="flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = route === item.route;
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setRoute(item.route)}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-panel-2 text-accent"
                  : "text-muted hover:bg-panel-2 hover:text-text",
              )}
            >
              <Icon
                className={active ? "text-accent" : "text-muted"}
                aria-hidden
              />
              <span>{t(item.labelKey)}</span>
            </button>
          );
        })}
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-2 px-1 text-xs uppercase tracking-wide text-muted">
          {t("common.language")}
        </div>
        <Segmented<Lang>
          ariaLabel={t("common.language")}
          value={lang}
          onChange={onLang}
          className="w-full"
          options={[
            { value: "en", label: "EN" },
            { value: "zh", label: "中文" },
          ]}
        />
      </div>
    </nav>
  );
}

export default Sidebar;
