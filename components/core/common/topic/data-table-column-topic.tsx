import { ArrowUpDown, SortAscIcon, SortDescIcon, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../button";
import { DataTableColumnHeaderProps } from "../data-table/data-table-column-header-props";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Separator } from "../separator";

const DataTableColumnHeaderTopic = <TData, TValue>({
  column,
  title,
  disableSorting = false,
}: DataTableColumnHeaderProps<TData, TValue>) => {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Check if column has filter or sorting
  const isSorted = column.getIsSorted();

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex items-center space-x-2">
      <span className="font-medium">{title}</span>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 data-[state=open]:bg-accent"
          >
            {isSorted ? (
              <ArrowUpDown className="h-4 w-4 text-primary" />
            ) : (
              <ArrowUpDown className="h-4 w-4" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[220px] p-0"
          align="start"
          ref={popoverRef}
        >
          <div className="grid gap-2 p-4">
            {!disableSorting && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Sort</span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 ${isSorted === "asc" ? "bg-accent" : ""}`}
                      onClick={() => {
                        column.toggleSorting(false);
                        setIsOpen(false);
                      }}
                    >
                      <SortAscIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 ${isSorted === "desc" ? "bg-accent" : ""}`}
                      onClick={() => {
                        column.toggleSorting(true);
                        setIsOpen(false);
                      }}
                    >
                      <SortDescIcon className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        column.clearSorting();
                        setIsOpen(false);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Separator />
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DataTableColumnHeaderTopic;
