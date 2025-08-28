"use client"

import { useState } from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { Button } from "@/components/core/common/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/core/common/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/core/common/popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/core/common/dialog"
import { Input } from "@/components/core/common/input"
import { useCreateCategoryMutation, useGetCategoriesQuery } from "@/store/queries/problem/sql/categoriesApi"
import { cn } from "@/utils/cn"

interface CategorySelectorProps {
  selectedCategories: string[]
  onChange: (categories: string[]) => void
}

export default function CategorySelector({ selectedCategories, onChange }: CategorySelectorProps) {
  const [open, setOpen] = useState(false)
  const [newCategoryOpen, setNewCategoryOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")

  // RTK Query hooks
  const { data: categories = [], isLoading } = useGetCategoriesQuery()
  const [createCategory] = useCreateCategoryMutation()

  const handleSelect = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      onChange(selectedCategories.filter((id) => id !== categoryId))
    } else {
      onChange([...selectedCategories, categoryId])
    }
  }

  const handleCreateCategory = async () => {
    if (newCategoryName.trim()) {
      try {
        const newCategory = await createCategory({ name: newCategoryName.trim() }).unwrap()
        onChange([...selectedCategories, newCategory.id])
        setNewCategoryName("")
        setNewCategoryOpen(false)
      } catch (error) {
        console.error("Failed to create category:", error)
      }
    }
  }

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between">
            {selectedCategories.length > 0 ? `${selectedCategories.length} selected` : "Select categories..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0">
          <Command>
            <CommandInput placeholder="Search categories..." />
            <CommandList>
              <CommandEmpty>No categories found.</CommandEmpty>
              <CommandGroup>
                {isLoading ? (
                  <CommandItem disabled>Loading categories...</CommandItem>
                ) : (
                  categories.map((category) => (
                    <CommandItem key={category.id} value={category.id} onSelect={() => handleSelect(category.id)}>
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedCategories.includes(category.id) ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {category.name}
                    </CommandItem>
                  ))
                )}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <Dialog open={newCategoryOpen} onOpenChange={setNewCategoryOpen}>
                  <DialogTrigger asChild>
                    <CommandItem onSelect={() => setNewCategoryOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create new category
                    </CommandItem>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create new category</DialogTitle>
                      <DialogDescription>Add a new category for SQL problems</DialogDescription>
                    </DialogHeader>
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Category name"
                      className="mt-4"
                    />
                    <DialogFooter className="mt-4">
                      <Button variant="outline" onClick={() => setNewCategoryOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateCategory}>Create</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

