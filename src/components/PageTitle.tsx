import { useEffect } from "react";
import { SystemViews, ViewRoute } from "SystemViews";

interface PageTitleProps {
  view?: SystemViews;
}

export function PageTitle({ view }: PageTitleProps) {
  useEffect(() => {
    const viewInfo = view ? ViewRoute[view] : null;
    document.title = viewInfo?.pageName ? `${viewInfo.pageName} - Sensus` : "Sensus";
  }, [view]);

  return null;
}
