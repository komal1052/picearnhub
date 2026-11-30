"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { LanguageProvider } from "./LanguageProvider";
import SocialBar from "./SocialBar";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <LanguageProvider>
        <SocialBar />
        {children}
      </LanguageProvider>
    </SessionProvider>
  );
}
