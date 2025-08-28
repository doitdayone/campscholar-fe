"use client";
import React from "react";
import ListContest from "@/components/modules/ContestListForInstructorModule";
import { Provider } from "react-redux";
import { store } from "@/store";

export default function ContestsPage() {
  return (
    <div>
      <Provider store={store}>
        <ListContest></ListContest>
      </Provider>
    </div>
  );
}
