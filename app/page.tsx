import homeData from "@/data/home.json";
import CclInteractiveShell from "@/components/CclInteractiveShell";

export default function HomePage() {
  const { en, hi } = homeData as {
    en: { headerHtml: string; mainHtml: string; footerHtml: string };
    hi: { headerHtml: string; mainHtml: string; footerHtml: string };
  };

  return (
    <CclInteractiveShell
      headerEn={en.headerHtml}
      headerHi={hi.headerHtml}
      mainEn={en.mainHtml}
      mainHi={hi.mainHtml}
      footerEn={en.footerHtml}
      footerHi={hi.footerHtml}
      initialLang="en"
    />
  );
}
