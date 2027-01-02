import React from "react";
import { BrandLogo } from "./BrandLogo";

interface BrandLoadingScreenProps {
  message?: string;
  fullHeight?: boolean;
}

export const BrandLoadingScreen: React.FC<BrandLoadingScreenProps> = ({
  message = "Menyiapkan pengalaman CoffeeVerse Elite...",
  fullHeight = true,
}) => {
  return (
    <div
      className={`${
        fullHeight ? "min-h-screen" : "min-h-[60vh]"
      } w-full flex flex-col items-center justify-center bg-[#FAF9F6] dark:bg-[#21140F] px-6 py-12 transition-colors`}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex flex-col items-center gap-5 text-center">
        <div className="relative flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border border-[#C89B5C]/35 animate-spin [animation-duration:6s] flex items-center justify-center">
            <span className="absolute -top-1 w-2 h-2 rounded-full bg-[#C89B5C]" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <BrandLogo variant="symbol" tone="light" size="md" showBadgeFrame />
          </div>
        </div>

        <div className="space-y-1">
          <p className="font-display text-lg font-semibold tracking-tight text-[#21140F] dark:text-[#F5EBDD]">
            Coffee<span className="text-[#6F452C] dark:text-[#E5C99B]">Verse</span>{" "}
            <span className="italic font-medium text-[#C89B5C]">Elite</span>
          </p>
          <p className="text-xs font-medium text-[#6F452C] dark:text-[#E5C99B]/80">{message}</p>
        </div>
      </div>
    </div>
  );
};
