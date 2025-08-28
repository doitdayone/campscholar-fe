"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Button } from "../button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/core/common/dropdown-menu";
import { BUCKET_TYPE } from "@/settings/bucketType";
import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";

const getInitials = (name: string | undefined) => {
  if (!name) return "U";
  const nameParts = name.split(" ");
  return nameParts
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};
export default function UserAvatar() {
  // Get user data from Redux
  const userData = useSelector((state: any) => state.user);

  const userName = userData.name || "Guest";
  const userId = userData.userId || null;
  const rawAvatarFileName = userData.avatarUrl || null;
  const cleanFileName = rawAvatarFileName?.split("?")[0];

  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);
  const {
    data: fileBlob,
    isSuccess,
    refetch,
  } = useDownloadFileQuery(
    cleanFileName
      ? { bucketName: BUCKET_TYPE.AVATARS, objectName: cleanFileName }
      : skipToken,
  );
  useEffect(() => {
    setAvatarSrc(null);
    if (cleanFileName) {
      refetch();
    }
  }, [rawAvatarFileName]);

  useEffect(() => {
    if (isSuccess && fileBlob) {
      const blobUrl = URL.createObjectURL(fileBlob);
      setAvatarSrc(blobUrl);
    }
  }, [fileBlob, isSuccess]);

  const userInitials = getInitials(userData.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="overflow-hidden rounded-full"
          size="icon"
          variant="outline"
        >
          <Avatar key={userId} className="border-2 border-background">
            <AvatarImage key={rawAvatarFileName} src={avatarSrc || ""} />
            <AvatarFallback name={userName}></AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{userName}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Link href="/profile">
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <Link href="/logout">
          <DropdownMenuItem>Logout</DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
