"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cn } from "@/utils/cn"

// Interface for our enhanced avatar component
interface EnhancedAvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  name?: string
  variant?:
    | "adventurer"
    | "avataaars"
    | "bottts"
    | "funEmoji"
    | "lorelei"
    | "micah"
    | "miniavs"
    | "openPeeps"
    | "personas"
    | "pixelArt"
  fallbackSeed?: string
}

// Function to generate DiceBear avatar URL
function getDiceBearUrl(name: string, variant = "avataaars") {
  // Create a consistent seed from the name
  const seed = name.replace(/\s+/g, "-").toLowerCase()
  return `https://api.dicebear.com/7.x/${variant}/svg?seed=${encodeURIComponent(seed)}`
}

// Enhanced Avatar component with DiceBear integration
const Avatar = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Root>, EnhancedAvatarProps>(
  ({ className, name, variant = "avataaars", fallbackSeed, ...props }, ref) => (
    <AvatarPrimitive.Root
      ref={ref}
      className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    />
  ),
)
Avatar.displayName = "Avatar"

// Standard AvatarImage component
const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image ref={ref} className={cn("aspect-square h-full w-full", className)} {...props} />
))
AvatarImage.displayName = "AvatarImage"

// Enhanced AvatarFallback that uses DiceBear
interface EnhancedAvatarFallbackProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback> {
  name?: string
  variant?:
    | "adventurer"
    | "avataaars"
    | "bottts"
    | "funEmoji"
    | "lorelei"
    | "micah"
    | "miniavs"
    | "openPeeps"
    | "personas"
    | "pixelArt"
  seed?: string
}

const AvatarFallback = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Fallback>, EnhancedAvatarFallbackProps>(
  ({ className, name, variant = "bottts", seed, children, ...props }, ref) => {
    // If name is provided, use it to generate a DiceBear avatar
    const avatarSeed = seed || name || "default"
    const diceBearUrl = getDiceBearUrl(avatarSeed, variant)

    return (
      <AvatarPrimitive.Fallback
        ref={ref}
        className={cn("flex h-full w-full items-center justify-center rounded-full bg-muted", className)}
        {...props}
      >
        {name ? (
          <img
            src={diceBearUrl || "/placeholder.svg"}
            alt={`Avatar for ${name}`}
            className="h-full w-full object-cover"
          />
        ) : (
          children
        )}
      </AvatarPrimitive.Fallback>
    )
  },
)
AvatarFallback.displayName = "AvatarFallback"

export { Avatar, AvatarImage, AvatarFallback }

