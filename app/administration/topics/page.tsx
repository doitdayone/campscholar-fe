"use client";
import dynamic from "next/dynamic";
import { useState } from "react";

const TopicModule = dynamic(() => import("@/components/modules/TopicModule"), {
  ssr: false,
});
export default function Page() {
  return <TopicModule/>;
}
