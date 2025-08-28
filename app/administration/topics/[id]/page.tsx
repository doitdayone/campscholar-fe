"use client";
import dynamic from "next/dynamic";
import { useState } from "react";

const TopicDetailsPage = dynamic(() => import("@/components/modules/ManageProblemTopicModule"), {
  ssr: false,
});
export default function Page() {

  return <TopicDetailsPage/>;
}
