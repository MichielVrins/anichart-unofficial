import { SiteHeader } from "~/app/_components/SiteHeader";
import { ReleaseList } from "~/app/_components/ReleaseList";

export const metadata = { title: "Up next | AniChart-Unofficial" };

export default function WatchingPage() {
  return (
    <>
      <SiteHeader view="watching">
        <span className="text-sm font-semibold">Watching</span>
      </SiteHeader>
      <ReleaseList />
    </>
  );
}
